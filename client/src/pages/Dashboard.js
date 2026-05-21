import React from 'react';
import { useAuth } from '../context/AuthContext';

const Dashboard = () => {
  const { user } = useAuth();

  const stats = [
    { label: 'API Calls Today', value: '47', icon: '📊', trend: '+12%' },
    { label: 'Active Projects', value: '3', icon: '📁', trend: '+1' },
    { label: 'Team Members', value: '5', icon: '👥', trend: '' },
    { label: 'Uptime', value: '99.9%', icon: '⚡', trend: '' },
  ];

  const recentActivity = [
    { action: 'New API key generated', time: '2 minutes ago', icon: '🔑' },
    { action: 'Project "my-app" deployed', time: '1 hour ago', icon: '🚀' },
    { action: 'Team member added', time: '3 hours ago', icon: '👤' },
    { action: 'Subscription upgraded to Pro', time: '1 day ago', icon: '⭐' },
  ];

  return (
    <div className="dashboard">
      <div className="page-header">
        <div>
          <h1>Welcome back, {user?.name?.split(' ')[0]} 👋</h1>
          <p className="text-muted">Here's what's happening with your account today.</p>
        </div>
        <div className="page-actions">
          <span className={`badge badge-${user?.subscription?.plan === 'pro' ? 'success' : 'info'}`}>
            {user?.subscription?.plan?.toUpperCase() || 'FREE'} Plan
          </span>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="stats-grid">
        {stats.map((stat, i) => (
          <div key={i} className="stat-card">
            <div className="stat-icon">{stat.icon}</div>
            <div className="stat-content">
              <span className="stat-value">{stat.value}</span>
              <span className="stat-label">{stat.label}</span>
            </div>
            {stat.trend && <span className="stat-trend">{stat.trend}</span>}
          </div>
        ))}
      </div>

      {/* Main Content Grid */}
      <div className="content-grid">
        {/* Recent Activity */}
        <div className="card">
          <div className="card-header">
            <h3>Recent Activity</h3>
          </div>
          <div className="card-body">
            <div className="activity-list">
              {recentActivity.map((item, i) => (
                <div key={i} className="activity-item">
                  <span className="activity-icon">{item.icon}</span>
                  <div className="activity-content">
                    <p className="activity-text">{item.action}</p>
                    <span className="activity-time">{item.time}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="card">
          <div className="card-header">
            <h3>Quick Actions</h3>
          </div>
          <div className="card-body">
            <div className="quick-actions">
              <button className="btn btn-outline btn-full">🔑 Generate API Key</button>
              <button className="btn btn-outline btn-full">📁 Create Project</button>
              <button className="btn btn-outline btn-full">👥 Invite Team Member</button>
              <button className="btn btn-outline btn-full">📄 View Documentation</button>
            </div>
          </div>
        </div>

        {/* Account Summary */}
        <div className="card full-width">
          <div className="card-header">
            <h3>Account Summary</h3>
          </div>
          <div className="card-body">
            <div className="account-details">
              <div className="detail-row">
                <span className="detail-label">Email</span>
                <span className="detail-value">{user?.email}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Plan</span>
                <span className="detail-value">{user?.subscription?.plan || 'Free'}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Email Verified</span>
                <span className={`badge badge-${user?.isEmailVerified ? 'success' : 'warning'}`}>
                  {user?.isEmailVerified ? 'Verified' : 'Pending'}
                </span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Member Since</span>
                <span className="detail-value">
                  {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : '-'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
