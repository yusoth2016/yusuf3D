import { X, Shield, AlertTriangle, Activity, Lock, Eye, TrendingUp, Users, Clock } from 'lucide-react';
import { useState, useEffect } from 'react';

interface SecurityDashboardProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

interface SecurityEvent {
  type: 'login_success' | 'login_failed' | '2fa_enabled' | '2fa_disabled' | 'password_changed' | 'suspicious_activity' | 'account_locked';
  userEmail: string;
  timestamp: string;
  details: string;
  severity: 'low' | 'medium' | 'high';
}

interface AccountLockout {
  email: string;
  lockedUntil: string;
  failedAttempts: number;
}

export function SecurityDashboard({ open, onOpenChange }: SecurityDashboardProps) {
  const [securityEvents, setSecurityEvents] = useState<SecurityEvent[]>([]);
  const [lockedAccounts, setLockedAccounts] = useState<AccountLockout[]>([]);
  const [activeTab, setActiveTab] = useState<'overview' | 'events' | 'threats'>('overview');

  useEffect(() => {
    if (open) {
      loadSecurityData();
    }
  }, [open]);

  const loadSecurityData = () => {
    const events = JSON.parse(localStorage.getItem('security_events') || '[]');
    setSecurityEvents(events.slice(-50).reverse()); // Last 50 events

    const locked = JSON.parse(localStorage.getItem('locked_accounts') || '[]');
    setLockedAccounts(locked.filter((lock: AccountLockout) =>
      new Date(lock.lockedUntil) > new Date()
    ));
  };

  const getEventIcon = (type: string) => {
    switch (type) {
      case 'login_success':
        return <Shield className="w-5 h-5 text-green-600" />;
      case 'login_failed':
        return <AlertTriangle className="w-5 h-5 text-red-600" />;
      case '2fa_enabled':
        return <Lock className="w-5 h-5 text-blue-600" />;
      case '2fa_disabled':
        return <Lock className="w-5 h-5 text-yellow-600" />;
      case 'password_changed':
        return <Lock className="w-5 h-5 text-green-600" />;
      case 'suspicious_activity':
        return <AlertTriangle className="w-5 h-5 text-orange-600" />;
      case 'account_locked':
        return <AlertTriangle className="w-5 h-5 text-red-600" />;
      default:
        return <Activity className="w-5 h-5 text-gray-600" />;
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'high':
        return 'bg-red-100 text-red-700 border-red-200';
      case 'medium':
        return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      case 'low':
        return 'bg-green-100 text-green-700 border-green-200';
      default:
        return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  const getTotalByType = (type: string) => {
    return securityEvents.filter(e => e.type === type).length;
  };

  const getRecentThreats = () => {
    return securityEvents.filter(e =>
      e.severity === 'high' || e.type === 'login_failed' || e.type === 'suspicious_activity'
    ).slice(0, 10);
  };

  const handleUnlockAccount = (email: string) => {
    const locked = JSON.parse(localStorage.getItem('locked_accounts') || '[]');
    const updated = locked.filter((lock: AccountLockout) => lock.email !== email);
    localStorage.setItem('locked_accounts', JSON.stringify(updated));
    setLockedAccounts(updated);
  };

  if (!open) return null;

  const stats = {
    totalEvents: securityEvents.length,
    failedLogins: getTotalByType('login_failed'),
    successfulLogins: getTotalByType('login_success'),
    twoFactorEnabled: getTotalByType('2fa_enabled'),
    passwordChanges: getTotalByType('password_changed'),
    suspiciousActivity: getTotalByType('suspicious_activity'),
    accountsLocked: lockedAccounts.length
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[60] p-4">
      <div className="bg-white rounded-xl max-w-6xl w-full h-[90vh] flex flex-col">
        <div className="flex items-center justify-between p-6 border-b">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-red-100 rounded-lg">
              <Shield className="w-6 h-6 text-red-600" />
            </div>
            <div>
              <h3>Security Dashboard</h3>
              <p className="text-sm text-gray-500">Monitor platform security and threats</p>
            </div>
          </div>
          <button
            onClick={() => onOpenChange(false)}
            className="p-1 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="border-b px-6">
          <div className="flex gap-4">
            <button
              onClick={() => setActiveTab('overview')}
              className={`px-4 py-2 border-b-2 transition-colors ${
                activeTab === 'overview'
                  ? 'border-red-600 text-red-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              Overview
            </button>
            <button
              onClick={() => setActiveTab('events')}
              className={`px-4 py-2 border-b-2 transition-colors ${
                activeTab === 'events'
                  ? 'border-red-600 text-red-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              Security Events
            </button>
            <button
              onClick={() => setActiveTab('threats')}
              className={`px-4 py-2 border-b-2 transition-colors relative ${
                activeTab === 'threats'
                  ? 'border-red-600 text-red-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              Threats
              {getRecentThreats().length > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  {getRecentThreats().length}
                </span>
              )}
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {/* Overview Tab */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* Stats Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <Activity className="w-5 h-5 text-blue-600" />
                    <TrendingUp className="w-4 h-4 text-blue-400" />
                  </div>
                  <div className="text-2xl font-bold text-blue-900">{stats.totalEvents}</div>
                  <div className="text-sm text-blue-700">Total Events</div>
                </div>

                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <Shield className="w-5 h-5 text-green-600" />
                    <TrendingUp className="w-4 h-4 text-green-400" />
                  </div>
                  <div className="text-2xl font-bold text-green-900">{stats.successfulLogins}</div>
                  <div className="text-sm text-green-700">Successful Logins</div>
                </div>

                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <AlertTriangle className="w-5 h-5 text-red-600" />
                    <TrendingUp className="w-4 h-4 text-red-400" />
                  </div>
                  <div className="text-2xl font-bold text-red-900">{stats.failedLogins}</div>
                  <div className="text-sm text-red-700">Failed Logins</div>
                </div>

                <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <Lock className="w-5 h-5 text-purple-600" />
                    <TrendingUp className="w-4 h-4 text-purple-400" />
                  </div>
                  <div className="text-2xl font-bold text-purple-900">{stats.twoFactorEnabled}</div>
                  <div className="text-sm text-purple-700">2FA Enabled</div>
                </div>
              </div>

              {/* Additional Stats */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center gap-3">
                    <Lock className="w-5 h-5 text-gray-600" />
                    <div>
                      <div className="text-lg font-bold text-gray-900">{stats.passwordChanges}</div>
                      <div className="text-sm text-gray-600">Password Changes</div>
                    </div>
                  </div>
                </div>

                <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
                  <div className="flex items-center gap-3">
                    <Eye className="w-5 h-5 text-orange-600" />
                    <div>
                      <div className="text-lg font-bold text-orange-900">{stats.suspiciousActivity}</div>
                      <div className="text-sm text-orange-700">Suspicious Activities</div>
                    </div>
                  </div>
                </div>

                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                  <div className="flex items-center gap-3">
                    <AlertTriangle className="w-5 h-5 text-red-600" />
                    <div>
                      <div className="text-lg font-bold text-red-900">{stats.accountsLocked}</div>
                      <div className="text-sm text-red-700">Locked Accounts</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Locked Accounts */}
              {lockedAccounts.length > 0 && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-6">
                  <h4 className="font-medium text-red-900 mb-4 flex items-center gap-2">
                    <AlertTriangle className="w-5 h-5" />
                    Locked Accounts
                  </h4>
                  <div className="space-y-3">
                    {lockedAccounts.map((lock, index) => (
                      <div key={index} className="bg-white border border-red-300 rounded-lg p-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <div className="font-medium text-gray-900">{lock.email}</div>
                            <div className="text-sm text-gray-600">
                              {lock.failedAttempts} failed attempts
                            </div>
                            <div className="text-xs text-gray-500">
                              Locked until: {new Date(lock.lockedUntil).toLocaleString()}
                            </div>
                          </div>
                          <button
                            onClick={() => handleUnlockAccount(lock.email)}
                            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
                          >
                            Unlock
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Security Events Tab */}
          {activeTab === 'events' && (
            <div className="space-y-3">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex items-center gap-2">
                  <Activity className="w-5 h-5 text-blue-600" />
                  <span className="text-sm font-medium text-blue-900">
                    All Security Events (Last 50)
                  </span>
                </div>
              </div>

              {securityEvents.length > 0 ? (
                securityEvents.map((event, index) => (
                  <div
                    key={index}
                    className={`border rounded-lg p-4 ${getSeverityColor(event.severity)}`}
                  >
                    <div className="flex items-start gap-3">
                      {getEventIcon(event.type)}
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-medium">
                            {event.type.split('_').map(word =>
                              word.charAt(0).toUpperCase() + word.slice(1)
                            ).join(' ')}
                          </span>
                          <span className="text-xs">
                            {new Date(event.timestamp).toLocaleString()}
                          </span>
                        </div>
                        <div className="text-sm mb-1">{event.userEmail}</div>
                        <div className="text-sm opacity-90">{event.details}</div>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-12">
                  <Activity className="w-16 h-16 text-gray-400 mx-auto mb-3" />
                  <p className="text-gray-500">No security events recorded yet</p>
                </div>
              )}
            </div>
          )}

          {/* Threats Tab */}
          {activeTab === 'threats' && (
            <div className="space-y-4">
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-red-600" />
                  <span className="text-sm font-medium text-red-900">
                    Active Threats & Suspicious Activity
                  </span>
                </div>
              </div>

              {getRecentThreats().length > 0 ? (
                <div className="space-y-3">
                  {getRecentThreats().map((event, index) => (
                    <div
                      key={index}
                      className="bg-red-50 border border-red-300 rounded-lg p-4"
                    >
                      <div className="flex items-start gap-3">
                        <AlertTriangle className="w-5 h-5 text-red-600" />
                        <div className="flex-1">
                          <div className="flex items-center justify-between mb-2">
                            <span className="font-medium text-red-900">
                              {event.type.split('_').map(word =>
                                word.charAt(0).toUpperCase() + word.slice(1)
                              ).join(' ')}
                            </span>
                            <span className={`px-2 py-1 rounded text-xs ${
                              event.severity === 'high'
                                ? 'bg-red-200 text-red-800'
                                : 'bg-yellow-200 text-yellow-800'
                            }`}>
                              {event.severity.toUpperCase()}
                            </span>
                          </div>
                          <div className="text-sm text-red-800 mb-1">{event.userEmail}</div>
                          <div className="text-sm text-red-700">{event.details}</div>
                          <div className="text-xs text-red-600 mt-2 flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {new Date(event.timestamp).toLocaleString()}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <Shield className="w-16 h-16 text-green-400 mx-auto mb-3" />
                  <p className="text-green-600 font-medium">All Clear!</p>
                  <p className="text-gray-500 text-sm mt-1">No active threats detected</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
