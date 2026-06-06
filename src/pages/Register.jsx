import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { Lock, Mail, User, ArrowRight, Eye, EyeOff } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { useUiStore } from '../store/uiStore';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';

export const Register = () => {
  const navigate = useNavigate();
  const { signup, loginWithGoogle, error: authError } = useAuthStore();
  const { addToast } = useUiStore();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [formErrors, setFormErrors] = useState({});

  const validate = () => {
    const errs = {};
    if (!name.trim()) errs.name = 'Full name is required';
    if (!email.trim()) {
      errs.email = 'Email address is required';
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      errs.email = 'Please enter a valid email address';
    }
    if (!password) {
      errs.password = 'Password is required';
    } else if (password.length < 6) {
      errs.password = 'Password must be at least 6 characters';
    }
    if (password !== confirmPassword) {
      errs.confirmPassword = 'Passwords do not match';
    }
    setFormErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      await signup(email, password, name);
      addToast("Account created successfully!", "success");
      navigate('/account');
    } catch (err) {
      addToast(err.message || "Registration failed. Try again.", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setGoogleLoading(true);
    try {
      await loginWithGoogle();
      addToast("Logged in with Google!", "success");
      navigate('/account');
    } catch (err) {
      addToast("Google Sign-In failed", "error");
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <>
      <Helmet>
        <title>Customer Register — CozyKnots</title>
      </Helmet>

      <div className="w-full bg-cream dark:bg-darkBg transition-colors duration-300 py-16 px-4">
        <div className="max-w-md mx-auto bg-ivory dark:bg-darkSurface border border-beige/45 dark:border-beige/10 p-8 sm:p-10 rounded-[28px] shadow-sm flex flex-col gap-6">
          
          {/* Logo Header */}
          <div className="text-center">
            <span className="font-serif text-3xl font-bold tracking-tight text-brown dark:text-ivory">
              Cozy<span className="text-blush-deep dark:text-blush">Knots</span>
            </span>
            <h1 className="font-serif text-xl font-semibold text-brown dark:text-ivory mt-3">
              Join the Cozy Family
            </h1>
            <p className="font-sans text-xs text-brown-soft dark:text-darkText/60 mt-1">
              Create an account to track shipments, design custom items, and access drops
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            
            <Input
              label="Full Name"
              required
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (formErrors.name) setFormErrors(prev => ({ ...prev, name: '' }));
              }}
              error={formErrors.name}
              placeholder="e.g. Abigail Vance"
            />

            <Input
              label="Email Address"
              type="email"
              required
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (formErrors.email) setFormErrors(prev => ({ ...prev, email: '' }));
              }}
              error={formErrors.email}
              placeholder="e.g. abigail@example.com"
            />

            <div className="relative">
              <Input
                label="Password"
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (formErrors.password) setFormErrors(prev => ({ ...prev, password: '' }));
                }}
                error={formErrors.password}
                placeholder="Password (min 6 characters)"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-[38px] p-1 text-brown-soft hover:text-brown dark:text-darkText/60 dark:hover:text-cream cursor-pointer border-none bg-transparent"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            <Input
              label="Confirm Password"
              type={showPassword ? "text" : "password"}
              required
              value={confirmPassword}
              onChange={(e) => {
                setConfirmPassword(e.target.value);
                if (formErrors.confirmPassword) setFormErrors(prev => ({ ...prev, confirmPassword: '' }));
              }}
              error={formErrors.confirmPassword}
              placeholder="Re-enter password"
            />

            {authError && (
              <div className="text-[10px] font-sans font-bold text-red-500 mt-1 text-center bg-red-500/10 px-3 py-2 rounded-xl">
                {authError}
              </div>
            )}

            <Button
              type="submit"
              isLoading={loading}
              variant="primary"
              className="w-full py-3 mt-2 flex items-center justify-center gap-1.5 text-xs font-bold shadow-sm"
            >
              Sign Up <ArrowRight className="w-4 h-4" />
            </Button>

          </form>

          {/* Divider */}
          <div className="flex items-center gap-3 w-full">
            <div className="flex-grow h-px bg-beige/65 dark:bg-beige/10" />
            <span className="text-[10px] font-sans font-bold text-brown-soft/60 dark:text-darkText/40 uppercase tracking-widest">OR</span>
            <div className="flex-grow h-px bg-beige/65 dark:bg-beige/10" />
          </div>

          {/* Google OAuth */}
          <button
            onClick={handleGoogleLogin}
            disabled={googleLoading}
            className="w-full py-3 rounded-2xl border border-beige hover:bg-cream dark:border-beige/15 dark:hover:bg-darkBg text-brown dark:text-darkText flex items-center justify-center gap-2 text-xs font-bold font-sans transition-all shadow-sm cursor-pointer bg-transparent disabled:opacity-50"
          >
            <svg className="w-4 h-4 flex-shrink-0" viewBox="0 0 24 24">
              <path
                fill="currentColor"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="currentColor"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="currentColor"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
              />
              <path
                fill="currentColor"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
              />
            </svg>
            Sign up with Google
          </button>

          <div className="text-xs font-sans text-center text-brown-soft dark:text-darkText/60 mt-2">
            Already have an account?{' '}
            <Link to="/auth/login" className="font-bold text-blush-deep dark:text-blush hover:underline">
              Sign In
            </Link>
          </div>

        </div>
      </div>
    </>
  );
};

export default Register;
