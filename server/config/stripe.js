const Stripe = require('stripe');

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: '2023-10-16',
});

// Subscription price IDs — configure these in your Stripe Dashboard
const PLANS = {
  FREE: {
    name: 'Free',
    priceId: null,
    price: 0,
    features: ['Basic features', '100 API calls/day', 'Community support'],
  },
  PRO: {
    name: 'Pro',
    priceId: process.env.STRIPE_PRO_PRICE_ID || 'price_pro_monthly',
    price: 29,
    features: ['All features', '10,000 API calls/day', 'Priority support', 'Advanced analytics'],
  },
  ENTERPRISE: {
    name: 'Enterprise',
    priceId: process.env.STRIPE_ENTERPRISE_PRICE_ID || 'price_enterprise_monthly',
    price: 99,
    features: ['Unlimited access', 'Custom integrations', 'Dedicated support', 'SLA guarantee'],
  },
};

module.exports = { stripe, PLANS };
