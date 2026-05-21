import React from 'react';
import { useAuth } from '../context/AuthContext';
import { subscriptionAPI } from '../services/api';

const Billing = () => {
  const { user } = useAuth();

  const handleManageBilling = async () => {
    try {
      const { data } = await subscriptionAPI.getPortalUrl();
      window.location.href = data.data.url;
    } catch (err) {
      alert('Failed to open billing portal. Please try again.');
    }
  };

  return (
    <div className="billing-page">
      <div className="page-header">
        <h1>Billing & Subscription</h1>
        <p className="text-muted">Manage your subscription and payment methods</p>
      </div>

      <div className="card">
        <div className="card-header">
          <h3>Current Plan</h3>
        </div>
        <div className="card-body">
          <div className="billing-plan-info">
            <div>
              <h4>{user?.subscription?.plan?.toUpperCase() || 'FREE'} Plan</h4>
              <p className="text-muted">
                Status: <span className={`badge badge-${user?.subscription?.status === 'active' ? 'success' : 'warning'}`}>
                  {user?.subscription?.status || 'Active'}
                </span>
              </p>
              {user?.subscription?.currentPeriodEnd && (
                <p className="text-muted">
                  Renews: {new Date(user.subscription.currentPeriodEnd).toLocaleDateString()}
                </p>
              )}
            </div>
            <div className="billing-actions">
              <button onClick={handleManageBilling} className="btn btn-primary">
                Manage Billing
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Billing;
