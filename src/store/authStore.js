import { create } from 'zustand';
import { supabase } from '../lib/supabase';

const isMockSupabase = !import.meta.env.VITE_SUPABASE_URL || import.meta.env.VITE_SUPABASE_URL.includes('mock');

export const useAuthStore = create((set, get) => ({
  user: null,
  profile: null,
  isAdmin: false,
  loading: true,
  error: null,

  initialize: () => {
    if (isMockSupabase) {
      const cached = localStorage.getItem('cozyknots_mock_user');
      if (cached) {
        const parsed = JSON.parse(cached);
        set({ 
          user: parsed.user, 
          profile: parsed.profile, 
          isAdmin: parsed.profile.role === 'admin', 
          loading: false 
        });
      } else {
        set({ loading: false });
      }
      return () => {}; 
    }

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      set({ loading: true });
      if (session?.user) {
        const authUser = session.user;
        let profileData = null;
        let isAdmin = false;
        
        try {
          const { data, error } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', authUser.id)
            .single();

          if (data) {
            profileData = data;
            isAdmin = data.role === 'admin';
          } else {
            const newProfile = {
              id: authUser.id,
              name: authUser.user_metadata?.name || 'Cozy Maker',
              email: authUser.email,
              role: 'user',
              avatar_url: authUser.user_metadata?.avatar_url || '',
              addresses: []
            };
            const { data: inserted, error: insertError } = await supabase
              .from('profiles')
              .insert([newProfile])
              .select()
              .single();

            if (inserted) {
              profileData = inserted;
            } else {
              console.warn("Insert profile failed:", insertError);
              profileData = newProfile;
            }
          }
        } catch (err) {
          console.warn("Error resolving user profile in Supabase:", err);
          profileData = {
            id: authUser.id,
            name: authUser.user_metadata?.name || 'Cozy Maker',
            email: authUser.email,
            role: 'user',
            avatar_url: '',
            addresses: []
          };
        }

        set({ user: authUser, profile: profileData, isAdmin, loading: false });
      } else {
        set({ user: null, profile: null, isAdmin: false, loading: false });
      }
    });

    return () => {
      subscription?.unsubscribe();
    };
  },

  login: async (email, password) => {
    set({ loading: true, error: null });
    
    if (isMockSupabase) {
      if (email === 'admin@cozyknots.com' && password === 'admin123') {
        const mockUser = { id: 'mock-admin-uuid', email, user_metadata: { name: 'Cozy Admin' } };
        const mockProfile = {
          id: 'mock-admin-uuid',
          name: 'Cozy Admin',
          email,
          role: 'admin',
          avatar_url: '',
          addresses: [],
          created_at: new Date().toISOString()
        };
        localStorage.setItem('cozyknots_mock_user', JSON.stringify({ user: mockUser, profile: mockProfile }));
        set({ user: mockUser, profile: mockProfile, isAdmin: true, loading: false });
        return mockUser;
      } else {
        const mockUser = { id: 'mock-user-uuid', email, user_metadata: { name: email.split('@')[0] } };
        const mockProfile = {
          id: 'mock-user-uuid',
          name: email.split('@')[0],
          email,
          role: 'user',
          avatar_url: '',
          addresses: [],
          created_at: new Date().toISOString()
        };
        localStorage.setItem('cozyknots_mock_user', JSON.stringify({ user: mockUser, profile: mockProfile }));
        set({ user: mockUser, profile: mockProfile, isAdmin: false, loading: false });
        return mockUser;
      }
    }

    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      set({ error: error.message, loading: false });
      throw error;
    }
    return data.user;
  },

  signup: async (email, password, name) => {
    set({ loading: true, error: null });

    if (isMockSupabase) {
      const mockUser = { id: 'mock-user-uuid', email, user_metadata: { name } };
      const mockProfile = {
        id: 'mock-user-uuid',
        name,
        email,
        role: 'user',
        avatar_url: '',
        addresses: [],
        created_at: new Date().toISOString()
      };
      localStorage.setItem('cozyknots_mock_user', JSON.stringify({ user: mockUser, profile: mockProfile }));
      set({ user: mockUser, profile: mockProfile, isAdmin: false, loading: false });
      return mockUser;
    }

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { name }
      }
    });

    if (error) {
      set({ error: error.message, loading: false });
      throw error;
    }

    if (data.user) {
      const newProfile = {
        id: data.user.id,
        name,
        email,
        role: 'user',
        avatar_url: '',
        addresses: []
      };
      await supabase.from('profiles').insert([newProfile]);
    }

    return data.user;
  },

  loginWithGoogle: async () => {
    set({ loading: true, error: null });

    if (isMockSupabase) {
      const mockUser = { id: 'mock-google-uuid', email: 'googleuser@gmail.com', user_metadata: { name: 'Google Maker' } };
      const mockProfile = {
        id: 'mock-google-uuid',
        name: 'Google Maker',
        email: 'googleuser@gmail.com',
        role: 'user',
        avatar_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200',
        addresses: [],
        created_at: new Date().toISOString()
      };
      localStorage.setItem('cozyknots_mock_user', JSON.stringify({ user: mockUser, profile: mockProfile }));
      set({ user: mockUser, profile: mockProfile, isAdmin: false, loading: false });
      return mockUser;
    }

    const { error } = await supabase.auth.signInWithOAuth({ provider: 'google' });
    if (error) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  logout: async () => {
    set({ loading: true });

    if (isMockSupabase) {
      localStorage.removeItem('cozyknots_mock_user');
      set({ user: null, profile: null, isAdmin: false, loading: false });
      return;
    }

    const { error } = await supabase.auth.signOut();
    if (error) {
      set({ error: error.message, loading: false });
      throw error;
    }
    set({ user: null, profile: null, isAdmin: false, loading: false });
  },

  updateUserProfile: async (updates) => {
    const { user, profile } = get();
    if (!user) return;

    set({ loading: true });

    if (isMockSupabase) {
      const updatedProfile = { ...profile, ...updates };
      const updatedUser = { ...user, user_metadata: { ...user.user_metadata, name: updates.name || user.user_metadata.name } };
      localStorage.setItem('cozyknots_mock_user', JSON.stringify({ user: updatedUser, profile: updatedProfile }));
      set({ user: updatedUser, profile: updatedProfile, loading: false });
      return;
    }

    const supabaseUpdates = {
      name: updates.name !== undefined ? updates.name : profile.name,
      avatar_url: updates.avatar_url !== undefined ? updates.avatar_url : profile.avatar_url,
      addresses: updates.addresses !== undefined ? updates.addresses : profile.addresses,
    };

    const { error } = await supabase
      .from('profiles')
      .update(supabaseUpdates)
      .eq('id', user.id);

    if (error) {
      set({ error: error.message, loading: false });
      throw error;
    }

    set({ profile: { ...profile, ...updates }, loading: false });
  }
}));
