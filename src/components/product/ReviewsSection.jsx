import React, { useState, useEffect } from 'react';
import { Star, MessageSquare } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuthStore } from '../../store/authStore';
import { useUiStore } from '../../store/uiStore';
import Button from '../ui/Button';
import Input from '../ui/Input';

const isMockSupabase = !import.meta.env.VITE_SUPABASE_URL || import.meta.env.VITE_SUPABASE_URL.includes('mock');

export const ReviewsSection = ({ productId }) => {
  const { user } = useAuthStore();
  const { addToast } = useUiStore();
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState('');
  const [name, setName] = useState('');

  const fetchReviews = async () => {
    setLoading(true);
    if (isMockSupabase) {
      const localReviews = localStorage.getItem(`cozyknots_reviews_${productId}`);
      if (localReviews) {
        setReviews(JSON.parse(localReviews));
      } else {
        const dummy = [
          { id: '1', name: 'Diana K.', rating: 5, comment: 'Absolutely stunning work! Stitches are so even.', created_at: new Date(Date.now() - 86400000 * 2).toISOString() },
          { id: '2', name: 'Robert P.', rating: 4, comment: 'Very warm and comfortable. Highly recommended!', created_at: new Date(Date.now() - 86400000 * 5).toISOString() }
        ];
        localStorage.setItem(`cozyknots_reviews_${productId}`, JSON.stringify(dummy));
        setReviews(dummy);
      }
      setLoading(false);
      return;
    }

    try {
      const { data, error } = await supabase
        .from('reviews')
        .select('*')
        .eq('product_id', productId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setReviews(data || []);
    } catch (err) {
      console.warn("Failed to fetch database reviews:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, [productId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim() || !comment.trim()) return;

    setSubmitting(true);
    const newReview = {
      product_id: productId,
      user_id: user?.id || null,
      name,
      rating,
      comment,
      created_at: new Date().toISOString()
    };

    if (isMockSupabase) {
      setTimeout(() => {
        const updated = [newReview, ...reviews];
        localStorage.setItem(`cozyknots_reviews_${productId}`, JSON.stringify(updated));
        setReviews(updated);
        addToast("Review submitted successfully!", "success");
        setComment('');
        setName('');
        setRating(5);
        setSubmitting(false);
      }, 600);
      return;
    }

    try {
      const { error } = await supabase
        .from('reviews')
        .insert([newReview]);

      if (error) throw error;

      addToast("Review submitted successfully!", "success");
      setComment('');
      setName('');
      setRating(5);
      fetchReviews();
    } catch (err) {
      console.error(err);
      addToast("Failed to submit review", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const totalReviews = reviews.length;
  const averageRating = totalReviews > 0
    ? (reviews.reduce((acc, r) => acc + r.rating, 0) / totalReviews).toFixed(1)
    : '0.0';

  const distribution = [5, 4, 3, 2, 1].map((stars) => {
    const count = reviews.filter((r) => Math.round(r.rating) === stars).length;
    const percentage = totalReviews > 0 ? (count / totalReviews) * 100 : 0;
    return { stars, count, percentage };
  });

  return (
    <div className="w-full flex flex-col gap-10 mt-16 pt-16 border-t border-beige/65 dark:border-beige/10">
      
      {/* Overview & Distribution Graph */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center bg-ivory/50 dark:bg-darkSurface/30 p-6 sm:p-8 rounded-[24px] border border-beige/35 dark:border-beige/10">
        
        {/* Left: Score */}
        <div className="md:col-span-4 flex flex-col items-center gap-2 text-center md:border-r border-beige/60 dark:border-beige/10 md:pr-8">
          <span className="font-serif text-5xl font-bold text-brown dark:text-ivory">
            {averageRating}
          </span>
          <div className="flex gap-1 text-yellow-500">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star 
                key={i} 
                className={`w-5 h-5 ${i < Math.round(Number(averageRating)) ? 'fill-current' : 'text-beige dark:text-beige/20'}`} 
              />
            ))}
          </div>
          <span className="text-xs font-sans text-brown-soft dark:text-darkText mt-1">
            Based on {totalReviews} {totalReviews === 1 ? 'review' : 'reviews'}
          </span>
        </div>

        {/* Right: Distribution Bars */}
        <div className="md:col-span-8 flex flex-col gap-2.5">
          {distribution.map(({ stars, count, percentage }) => (
            <div key={stars} className="flex items-center gap-3 w-full">
              <span className="text-xs font-sans font-bold text-brown dark:text-ivory w-3">
                {stars}
              </span>
              <Star className="w-3.5 h-3.5 text-yellow-500 fill-current" />
              
              {/* Progress bar */}
              <div className="flex-grow h-2.5 bg-cream dark:bg-darkBg rounded-full overflow-hidden border border-beige/40 dark:border-beige/5">
                <div 
                  className="bg-sage h-full rounded-full transition-all duration-500" 
                  style={{ width: `${percentage}%` }}
                />
              </div>

              <span className="text-xs font-sans text-brown-soft dark:text-darkText/80 w-8 text-right">
                {count}
              </span>
            </div>
          ))}
        </div>

      </div>

      {/* Grid: Form & List */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        
        {/* Form Column */}
        <form onSubmit={handleSubmit} className="lg:col-span-5 bg-ivory dark:bg-darkSurface border border-beige/40 dark:border-beige/10 p-6 sm:p-8 rounded-[24px] shadow-sm flex flex-col gap-4">
          <h3 className="font-serif text-lg font-semibold text-brown dark:text-ivory mb-2">
            Share Your Experience
          </h3>

          <Input
            label="Nickname"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Abigail M."
          />

          {/* Stars Select Widget */}
          <div className="flex flex-col gap-1.5">
            <span className="text-sm font-sans font-medium text-brown dark:text-darkText">
              Your Rating
            </span>
            <div className="flex gap-1 text-yellow-500">
              {[1, 2, 3, 4, 5].map((index) => (
                <button
                  key={index}
                  type="button"
                  onClick={() => setRating(index)}
                  onMouseEnter={() => setHoverRating(index)}
                  onMouseLeave={() => setHoverRating(0)}
                  className="p-1 rounded-full hover:bg-cream dark:hover:bg-darkBg transition-colors cursor-pointer min-w-[36px] min-h-[36px] flex items-center justify-center border-none bg-transparent"
                  aria-label={`Rate ${index} stars`}
                >
                  <Star 
                    className={`w-6 h-6 ${
                      index <= (hoverRating || rating) ? 'fill-current' : 'text-beige dark:text-beige/25'
                    }`} 
                  />
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-sans font-medium text-brown dark:text-darkText">
              Comment
            </label>
            <textarea
              required
              rows={4}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Tell us what you liked about this crochet piece..."
              className="w-full px-4 py-3 bg-cream dark:bg-darkBg border border-beige dark:border-beige/20 rounded-2xl font-sans text-sm text-charcoal dark:text-cream focus:outline-none focus:ring-2 focus:ring-blush focus:border-transparent transition-all duration-300 min-h-[100px]"
            />
          </div>

          <Button
            type="submit"
            isLoading={submitting}
            variant="primary"
            className="w-full flex items-center justify-center gap-2 mt-2"
          >
            Submit Review
          </Button>
        </form>

        {/* List Column */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          <h3 className="font-serif text-lg font-semibold text-brown dark:text-ivory">
            Recent Reviews ({reviews.length})
          </h3>

          {loading ? (
            <div className="flex flex-col gap-4">
              {Array.from({ length: 2 }).map((_, i) => (
                <div key={i} className="flex flex-col gap-2 p-5 bg-ivory dark:bg-darkSurface/50 rounded-2xl animate-pulse">
                  <div className="w-24 h-4 bg-beige dark:bg-darkBg rounded-full" />
                  <div className="w-full h-8 bg-beige dark:bg-darkBg rounded-2xl" />
                </div>
              ))}
            </div>
          ) : reviews.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-8 bg-ivory/30 dark:bg-darkSurface/10 border border-dashed border-beige dark:border-beige/10 rounded-2xl text-center">
              <MessageSquare className="w-8 h-8 text-brown-soft/40 mb-2" />
              <p className="font-sans text-sm text-brown-soft dark:text-darkText">
                No reviews yet. Be the first to share your thoughts!
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              {reviews.map((rev) => (
                <div 
                  key={rev.id} 
                  className="p-5 bg-ivory/40 dark:bg-darkSurface/30 border border-beige/40 dark:border-beige/10 rounded-2xl flex flex-col gap-2"
                >
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-2">
                      <span className="font-sans font-bold text-sm text-brown dark:text-ivory">
                        {rev.name}
                      </span>
                      {rev.user_id && (
                        <span className="text-[9px] font-sans font-bold bg-sage/20 text-sage-deep px-1.5 py-0.5 rounded-full dark:bg-sage-deep/20 dark:text-sage">
                          Verified Buyer
                        </span>
                      )}
                    </div>
                    
                    {/* Stars */}
                    <div className="flex text-yellow-500">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star 
                          key={i} 
                          className={`w-3.5 h-3.5 ${i < rev.rating ? 'fill-current' : 'text-beige dark:text-beige/20'}`} 
                        />
                      ))}
                    </div>
                  </div>

                  <p className="font-sans text-sm text-brown-soft dark:text-darkText leading-relaxed">
                    {rev.comment}
                  </p>

                  <span className="text-[10px] font-sans text-brown-soft/60 dark:text-darkText/40 self-end mt-1">
                    {new Date(rev.created_at).toLocaleDateString(undefined, { 
                      year: 'numeric', 
                      month: 'short', 
                      day: 'numeric' 
                    })}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>

    </div>
  );
};

export default ReviewsSection;
