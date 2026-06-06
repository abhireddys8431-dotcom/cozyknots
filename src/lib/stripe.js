import { loadStripe } from '@stripe/stripe-js';

// Load Stripe with environment publishable key or fallback testing key
const stripePromise = loadStripe(
  import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY || 'pk_test_51MockStripeKey1234567890abcdef'
);

export { stripePromise };
