const stripe = require('stripe');
const logger = require('../utils/logger');

/**
 * @desc    Handle Stripe webhook events
 * @route   POST /api/v1/webhooks/stripe
 */
exports.handleWebhook = async (req, res) => {
  const sig = req.headers['stripe-signature'];
  const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET;

  let event;

  try {
    event = stripe.webhooks.constructEvent(req.body, sig, endpointSecret);
  } catch (err) {
    logger.error(`Webhook signature verification failed: ${err.message}`);
    return res.status(400).json({ error: 'Webhook signature verification failed' });
  }

  const User = require('../models/User');

  try {
    switch (event.type) {
      case 'customer.subscription.created':
      case 'customer.subscription.updated': {
        const subscription = event.data.object;
        const user = await User.findOne({
          stripeCustomerId: subscription.customer,
        });

        if (user) {
          user.subscription.status =
            subscription.status === 'active' ? 'active' :
            subscription.status === 'trialing' ? 'trialing' :
            subscription.status === 'past_due' ? 'past_due' : 'canceled';
          user.subscription.currentPeriodEnd = new Date(
            subscription.current_period_end * 1000
          );
          user.subscription.stripeSubscriptionId = subscription.id;
          await user.save({ validateBeforeSave: false });
          logger.info(`Updated subscription for user ${user._id}`);
        }
        break;
      }

      case 'customer.subscription.deleted': {
        const subscription = event.data.object;
        const user = await User.findOne({
          stripeCustomerId: subscription.customer,
        });

        if (user) {
          user.subscription.plan = 'free';
          user.subscription.status = 'none';
          user.subscription.stripeSubscriptionId = undefined;
          user.subscription.currentPeriodEnd = undefined;
          await user.save({ validateBeforeSave: false });
          logger.info(`Subscription canceled for user ${user._id}`);
        }
        break;
      }

      case 'invoice.payment_succeeded': {
        logger.info(`Payment succeeded: ${event.data.object.id}`);
        break;
      }

      case 'invoice.payment_failed': {
        const invoice = event.data.object;
        const user = await User.findOne({
          stripeCustomerId: invoice.customer,
        });

        if (user) {
          user.subscription.status = 'past_due';
          await user.save({ validateBeforeSave: false });
          logger.warn(`Payment failed for user ${user._id}`);
        }
        break;
      }

      default:
        logger.info(`Unhandled event type: ${event.type}`);
    }
  } catch (err) {
    logger.error(`Error processing webhook: ${err.message}`);
  }

  res.status(200).json({ received: true });
};
