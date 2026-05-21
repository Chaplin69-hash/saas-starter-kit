const { stripe, PLANS } = require('../config/stripe');
const User = require('../models/User');
const { AppError } = require('../middleware/error');
const { ApiResponse } = require('../utils/apiFeatures');

/**
 * @desc    Get available subscription plans
 * @route   GET /api/v1/subscriptions/plans
 */
exports.getPlans = async (req, res) => {
  ApiResponse.success(res, { plans: PLANS });
};

/**
 * @desc    Create a subscription
 * @route   POST /api/v1/subscriptions/create
 */
exports.createSubscription = async (req, res, next) => {
  try {
    const { priceId, paymentMethodId } = req.body;
    const user = req.user;

    // Create or retrieve Stripe customer
    let customerId = user.stripeCustomerId;
    if (!customerId) {
      const customer = await stripe.customers.create({
        email: user.email,
        name: user.name,
        metadata: { userId: user._id.toString() },
      });
      customerId = customer.id;
      user.stripeCustomerId = customerId;
      await user.save({ validateBeforeSave: false });
    }

    // Attach payment method
    if (paymentMethodId) {
      await stripe.paymentMethods.attach(paymentMethodId, {
        customer: customerId,
      });
      await stripe.customers.update(customerId, {
        invoice_settings: { default_payment_method: paymentMethodId },
      });
    }

    // Create subscription
    const subscription = await stripe.subscriptions.create({
      customer: customerId,
      items: [{ price: priceId }],
      payment_behavior: 'default_incomplete',
      expand: ['latest_invoice.payment_intent'],
    });

    // Update user subscription info
    const planName = Object.keys(PLANS).find(
      (key) => PLANS[key].priceId === priceId
    );

    user.subscription = {
      plan: planName?.toLowerCase() || 'pro',
      stripeSubscriptionId: subscription.id,
      status: subscription.status === 'active' ? 'active' : 'trialing',
      currentPeriodEnd: new Date(subscription.current_period_end * 1000),
    };
    await user.save({ validateBeforeSave: false });

    ApiResponse.created(res, {
      subscriptionId: subscription.id,
      clientSecret: subscription.latest_invoice?.payment_intent?.client_secret,
      status: subscription.status,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Get current subscription
 * @route   GET /api/v1/subscriptions/current
 */
exports.getCurrentSubscription = async (req, res) => {
  ApiResponse.success(res, { subscription: req.user.subscription });
};

/**
 * @desc    Cancel subscription
 * @route   POST /api/v1/subscriptions/cancel
 */
exports.cancelSubscription = async (req, res, next) => {
  try {
    const user = req.user;

    if (!user.subscription.stripeSubscriptionId) {
      return next(new AppError('No active subscription found', 400));
    }

    const subscription = await stripe.subscriptions.update(
      user.subscription.stripeSubscriptionId,
      { cancel_at_period_end: true }
    );

    user.subscription.status = 'canceled';
    await user.save({ validateBeforeSave: false });

    ApiResponse.success(res, {
      message: 'Subscription will be canceled at the end of the billing period',
      cancelAt: new Date(subscription.cancel_at * 1000),
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Create billing portal session
 * @route   POST /api/v1/subscriptions/portal
 */
exports.createPortalSession = async (req, res, next) => {
  try {
    if (!req.user.stripeCustomerId) {
      return next(new AppError('No billing account found', 400));
    }

    const session = await stripe.billingPortal.sessions.create({
      customer: req.user.stripeCustomerId,
      return_url: `${process.env.CLIENT_URL}/dashboard/billing`,
    });

    ApiResponse.success(res, { url: session.url });
  } catch (err) {
    next(err);
  }
};
