import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Pricing = () => {
  const { isAuthenticated } = useAuth();

  const plans = [
    {
      name: 'Free',
      price: 0,
      description: 'Perfect for getting started',
      features: ['Basic features', '100 API calls/day', 'Community support', '1 project'],
      cta: isAuthenticated ? 'Current Plan' : 'Get Started Free',
      highlighted: false,
    },
    {
      name: 'Pro',
      price: 29,
      description: 'For growing businesses',
      features: ['All Free features', '10,000 API calls/day', 'Priority support', 'Unlimited projects', 'Advanced analytics', 'Team collaboration'],
      cta: 'Start Pro Trial',
      highlighted: true,
      badge: 'Most Popular',
    },
    {
      name: 'Enterprise',
      price: 99,
      description: 'For large-scale operations',
      features: ['All Pro features', 'Unlimited API calls', 'Dedicated support', 'Custom integrations', 'SLA guarantee', 'SSO & SAML', 'Custom contracts'],
      cta: 'Contact Sales',
      highlighted: false,
    },
  ];

  return (
    <div className="pricing-page">
      <div className="pricing-header">
        <h1>Simple, Transparent Pricing</h1>
        <p>Choose the plan that's right for your business</p>
      </div>

      <div className="pricing-grid">
        {plans.map((plan, i) => (
          <div key={i} className={`pricing-card ${plan.highlighted ? 'pricing-card-highlighted' : ''}`}>
            {plan.badge && <div className="pricing-badge">{plan.badge}</div>}
            <h3 className="pricing-plan-name">{plan.name}</h3>
            <p className="pricing-description">{plan.description}</p>
            <div className="pricing-price">
              <span className="pricing-currency">$</span>
              <span className="pricing-amount">{plan.price}</span>
              <span className="pricing-period">/mo</span>
            </div>
            <ul className="pricing-features">
              {plan.features.map((feature, j) => (
                <li key={j}>
                  <span className="check-icon">✓</span> {feature}
                </li>
              ))}
            </ul>
            <Link
              to={isAuthenticated ? '/billing' : '/register'}
              className={`btn ${plan.highlighted ? 'btn-primary' : 'btn-outline'} btn-full`}
            >
              {plan.cta}
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Pricing;
