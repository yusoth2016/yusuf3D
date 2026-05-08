import { X, Shield, Lock, Smartphone, Key, Eye, EyeOff, AlertTriangle, CheckCircle2, XCircle } from 'lucide-react';
import { useState, useEffect } from 'react';
import { toast } from 'sonner';

interface SecurityDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  userEmail: string;
}

interface SecuritySettings {
  twoFactorEnabled: boolean;
  twoFactorMethod: 'email' | 'sms';
  twoFactorCode?: string;
  lastPasswordChange?: string;
  loginAlerts: boolean;
  sessionTimeout: number;
}

interface LoginAttempt {
  timestamp: string;
  success: boolean;
  ipAddress: string;
  device: string;
}

export function SecurityDialog({ open, onOpenChange, userEmail }: SecurityDialogProps) {
  const [activeTab, setActiveTab] = useState<'settings' | 'activity' | 'password'>('settings');
  const [securitySettings, setSecuritySettings] = useState<SecuritySettings>({
    twoFactorEnabled: false,
    twoFactorMethod: 'email',
    loginAlerts: true,
    sessionTimeout: 30
  });
  const [showVerificationInput, setShowVerificationInput] = useState(false);
  const [verificationCode, setVerificationCode] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [loginAttempts, setLoginAttempts] = useState<LoginAttempt[]>([]);

  useEffect(() => {
    if (open && userEmail) {
      loadSecuritySettings();
      loadLoginAttempts();
    }
  }, [open, userEmail]);

  const loadSecuritySettings = () => {
    const saved = localStorage.getItem(`security_${userEmail}`);
    if (saved) {
      setSecuritySettings(JSON.parse(saved));
    }
  };

  const loadLoginAttempts = () => {
    const attempts = JSON.parse(localStorage.getItem(`login_attempts_${userEmail}`) || '[]');
    setLoginAttempts(attempts.slice(-10)); // Last 10 attempts
  };

  const saveSecuritySettings = (settings: SecuritySettings) => {
    localStorage.setItem(`security_${userEmail}`, JSON.stringify(settings));
    setSecuritySettings(settings);
  };

  const generateVerificationCode = () => {
    return Math.floor(100000 + Math.random() * 900000).toString();
  };

  const handleEnable2FA = () => {
    const code = generateVerificationCode();
    const updatedSettings = {
      ...securitySettings,
      twoFactorCode: code
    };
    saveSecuritySettings(updatedSettings);
    setShowVerificationInput(true);

    if (securitySettings.twoFactorMethod === 'email') {
      toast.success(`Verification code sent to ${userEmail}: ${code}`);
    } else {
      toast.success(`Verification code sent via SMS: ${code}`);
    }
  };

  const handleVerify2FA = () => {
    if (verificationCode === securitySettings.twoFactorCode) {
      const updatedSettings = {
        ...securitySettings,
        twoFactorEnabled: true
      };
      saveSecuritySettings(updatedSettings);
      setShowVerificationInput(false);
      setVerificationCode('');
      toast.success('Two-Factor Authentication enabled successfully!');
    } else {
      toast.error('Invalid verification code. Please try again.');
    }
  };

  const handleDisable2FA = () => {
    const updatedSettings = {
      ...securitySettings,
      twoFactorEnabled: false,
      twoFactorCode: undefined
    };
    saveSecuritySettings(updatedSettings);
    toast.success('Two-Factor Authentication disabled');
  };

  const handleToggleLoginAlerts = () => {
    const updatedSettings = {
      ...securitySettings,
      loginAlerts: !securitySettings.loginAlerts
    };
    saveSecuritySettings(updatedSettings);
    toast.success(`Login alerts ${updatedSettings.loginAlerts ? 'enabled' : 'disabled'}`);
  };

  const handleChangeSessionTimeout = (timeout: number) => {
    const updatedSettings = {
      ...securitySettings,
      sessionTimeout: timeout
    };
    saveSecuritySettings(updatedSettings);
    toast.success(`Session timeout set to ${timeout} minutes`);
  };

  const getPasswordStrength = (password: string): { strength: number; label: string; color: string } => {
    let strength = 0;
    if (password.length >= 8) strength++;
    if (password.length >= 12) strength++;
    if (/[a-z]/.test(password) && /[A-Z]/.test(password)) strength++;
    if (/\d/.test(password)) strength++;
    if (/[^a-zA-Z0-9]/.test(password)) strength++;

    if (strength <= 2) return { strength, label: 'Weak', color: 'text-red-600' };
    if (strength <= 3) return { strength, label: 'Medium', color: 'text-yellow-600' };
    return { strength, label: 'Strong', color: 'text-green-600' };
  };

  const handleChangePassword = () => {
    const users = JSON.parse(localStorage.getItem('users') || '{}');
    const user = users[userEmail];

    if (!user) {
      toast.error('User not found');
      return;
    }

    if (user.password !== currentPassword) {
      toast.error('Current password is incorrect');
      return;
    }

    if (newPassword.length < 8) {
      toast.error('New password must be at least 8 characters');
      return;
    }

    if (newPassword !== confirmPassword) {
      toast.error('New passwords do not match');
      return;
    }

    const passwordStrength = getPasswordStrength(newPassword);
    if (passwordStrength.strength < 3) {
      toast.error('Password is too weak. Please use a stronger password.');
      return;
    }

    user.password = newPassword;
    users[userEmail] = user;
    localStorage.setItem('users', JSON.stringify(users));

    const updatedSettings = {
      ...securitySettings,
      lastPasswordChange: new Date().toISOString()
    };
    saveSecuritySettings(updatedSettings);

    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    toast.success('Password changed successfully!');
  };

  const handleLogoutAllDevices = () => {
    // Clear all sessions
    const sessions = JSON.parse(localStorage.getItem('activeSessions') || '{}');
    if (sessions[userEmail]) {
      delete sessions[userEmail];
      localStorage.setItem('activeSessions', JSON.stringify(sessions));
    }

    toast.success('Logged out from all devices successfully');
  };

  if (!open) return null;

  const passwordStrength = getPasswordStrength(newPassword);

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl max-w-3xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        <div className="flex items-center justify-between p-6 border-b">
          <div className="flex items-center gap-3">
            <Shield className="w-6 h-6 text-blue-600" />
            <div>
              <h3>Security Settings</h3>
              <p className="text-sm text-gray-500">Manage your account security</p>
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
              onClick={() => setActiveTab('settings')}
              className={`px-4 py-2 border-b-2 transition-colors ${
                activeTab === 'settings'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              Settings
            </button>
            <button
              onClick={() => setActiveTab('password')}
              className={`px-4 py-2 border-b-2 transition-colors ${
                activeTab === 'password'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              Password
            </button>
            <button
              onClick={() => setActiveTab('activity')}
              className={`px-4 py-2 border-b-2 transition-colors ${
                activeTab === 'activity'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              Activity
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {/* Security Settings Tab */}
          {activeTab === 'settings' && (
            <div className="space-y-6">
              {/* Two-Factor Authentication */}
              <div className="bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200 rounded-lg p-6">
                <div className="flex items-start gap-4">
                  <div className="p-3 bg-blue-100 rounded-lg">
                    <Smartphone className="w-6 h-6 text-blue-600" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-medium text-gray-900">Two-Factor Authentication</h4>
                      <div className={`flex items-center gap-2 px-3 py-1 rounded-full text-sm ${
                        securitySettings.twoFactorEnabled
                          ? 'bg-green-100 text-green-700'
                          : 'bg-gray-100 text-gray-700'
                      }`}>
                        {securitySettings.twoFactorEnabled ? (
                          <>
                            <CheckCircle2 className="w-4 h-4" />
                            Enabled
                          </>
                        ) : (
                          <>
                            <XCircle className="w-4 h-4" />
                            Disabled
                          </>
                        )}
                      </div>
                    </div>
                    <p className="text-sm text-gray-600 mb-4">
                      Add an extra layer of security to your account with two-factor authentication
                    </p>

                    {!securitySettings.twoFactorEnabled ? (
                      <>
                        <div className="mb-4">
                          <label className="block text-sm text-gray-700 mb-2">Verification Method</label>
                          <div className="flex gap-3">
                            <button
                              onClick={() => setSecuritySettings({ ...securitySettings, twoFactorMethod: 'email' })}
                              className={`flex-1 px-4 py-2 rounded-lg border transition-colors ${
                                securitySettings.twoFactorMethod === 'email'
                                  ? 'border-blue-600 bg-blue-50 text-blue-700'
                                  : 'border-gray-300 hover:border-gray-400'
                              }`}
                            >
                              Email
                            </button>
                            <button
                              onClick={() => setSecuritySettings({ ...securitySettings, twoFactorMethod: 'sms' })}
                              className={`flex-1 px-4 py-2 rounded-lg border transition-colors ${
                                securitySettings.twoFactorMethod === 'sms'
                                  ? 'border-blue-600 bg-blue-50 text-blue-700'
                                  : 'border-gray-300 hover:border-gray-400'
                              }`}
                            >
                              SMS
                            </button>
                          </div>
                        </div>

                        {showVerificationInput ? (
                          <div className="space-y-3">
                            <input
                              type="text"
                              value={verificationCode}
                              onChange={(e) => setVerificationCode(e.target.value)}
                              placeholder="Enter 6-digit code"
                              maxLength={6}
                              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                            <div className="flex gap-2">
                              <button
                                onClick={handleVerify2FA}
                                className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                              >
                                Verify
                              </button>
                              <button
                                onClick={() => setShowVerificationInput(false)}
                                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-100 transition-colors"
                              >
                                Cancel
                              </button>
                            </div>
                          </div>
                        ) : (
                          <button
                            onClick={handleEnable2FA}
                            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                          >
                            Enable 2FA
                          </button>
                        )}
                      </>
                    ) : (
                      <button
                        onClick={handleDisable2FA}
                        className="bg-red-100 text-red-700 px-6 py-2 rounded-lg hover:bg-red-200 transition-colors"
                      >
                        Disable 2FA
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Login Alerts */}
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-medium text-gray-900 mb-1">Login Alerts</h4>
                    <p className="text-sm text-gray-600">Get notified when someone logs into your account</p>
                  </div>
                  <button
                    onClick={handleToggleLoginAlerts}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                      securitySettings.loginAlerts ? 'bg-blue-600' : 'bg-gray-300'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        securitySettings.loginAlerts ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>
              </div>

              {/* Session Timeout */}
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-6">
                <h4 className="font-medium text-gray-900 mb-3">Session Timeout</h4>
                <p className="text-sm text-gray-600 mb-4">Automatically log out after period of inactivity</p>
                <div className="grid grid-cols-4 gap-2">
                  {[15, 30, 60, 120].map((timeout) => (
                    <button
                      key={timeout}
                      onClick={() => handleChangeSessionTimeout(timeout)}
                      className={`px-4 py-2 rounded-lg border transition-colors ${
                        securitySettings.sessionTimeout === timeout
                          ? 'border-blue-600 bg-blue-50 text-blue-700'
                          : 'border-gray-300 hover:border-gray-400'
                      }`}
                    >
                      {timeout}m
                    </button>
                  ))}
                </div>
              </div>

              {/* Logout All Devices */}
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6">
                <div className="flex items-start gap-4">
                  <AlertTriangle className="w-6 h-6 text-yellow-600" />
                  <div className="flex-1">
                    <h4 className="font-medium text-gray-900 mb-1">Logout All Devices</h4>
                    <p className="text-sm text-gray-600 mb-4">
                      End all active sessions on all devices. You'll need to log in again.
                    </p>
                    <button
                      onClick={handleLogoutAllDevices}
                      className="bg-yellow-100 text-yellow-700 px-6 py-2 rounded-lg hover:bg-yellow-200 transition-colors"
                    >
                      Logout Everywhere
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Change Password Tab */}
          {activeTab === 'password' && (
            <div className="space-y-6">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <Lock className="w-5 h-5 text-blue-600 mt-0.5" />
                  <div>
                    <h4 className="font-medium text-blue-900 mb-1">Password Requirements</h4>
                    <ul className="text-sm text-blue-700 space-y-1">
                      <li>• At least 8 characters long</li>
                      <li>• Mix of uppercase and lowercase letters</li>
                      <li>• At least one number</li>
                      <li>• At least one special character</li>
                    </ul>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm text-gray-700 mb-2">Current Password</label>
                <div className="relative">
                  <input
                    type={showCurrentPassword ? 'text' : 'password'}
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    className="w-full px-4 py-2 pr-10 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter current password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                  >
                    {showCurrentPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm text-gray-700 mb-2">New Password</label>
                <div className="relative">
                  <input
                    type={showNewPassword ? 'text' : 'password'}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full px-4 py-2 pr-10 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter new password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword(!showNewPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                  >
                    {showNewPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
                {newPassword && (
                  <div className="mt-2">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-sm text-gray-600">Password Strength:</span>
                      <span className={`text-sm font-medium ${passwordStrength.color}`}>
                        {passwordStrength.label}
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className={`h-2 rounded-full transition-all ${
                          passwordStrength.strength <= 2
                            ? 'bg-red-500'
                            : passwordStrength.strength <= 3
                            ? 'bg-yellow-500'
                            : 'bg-green-500'
                        }`}
                        style={{ width: `${(passwordStrength.strength / 5) * 100}%` }}
                      />
                    </div>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm text-gray-700 mb-2">Confirm New Password</label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Confirm new password"
                />
              </div>

              {securitySettings.lastPasswordChange && (
                <div className="text-sm text-gray-600">
                  Last changed: {new Date(securitySettings.lastPasswordChange).toLocaleDateString()}
                </div>
              )}

              <button
                onClick={handleChangePassword}
                disabled={!currentPassword || !newPassword || !confirmPassword}
                className="w-full bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
              >
                Change Password
              </button>
            </div>
          )}

          {/* Login Activity Tab */}
          {activeTab === 'activity' && (
            <div className="space-y-4">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex items-center gap-2">
                  <Key className="w-5 h-5 text-blue-600" />
                  <span className="text-sm font-medium text-blue-900">
                    Recent Login Activity
                  </span>
                </div>
              </div>

              {loginAttempts.length > 0 ? (
                <div className="space-y-3">
                  {loginAttempts.map((attempt, index) => (
                    <div
                      key={index}
                      className={`border rounded-lg p-4 ${
                        attempt.success
                          ? 'bg-green-50 border-green-200'
                          : 'bg-red-50 border-red-200'
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            {attempt.success ? (
                              <CheckCircle2 className="w-5 h-5 text-green-600" />
                            ) : (
                              <XCircle className="w-5 h-5 text-red-600" />
                            )}
                            <span className={`font-medium ${
                              attempt.success ? 'text-green-900' : 'text-red-900'
                            }`}>
                              {attempt.success ? 'Successful Login' : 'Failed Login Attempt'}
                            </span>
                          </div>
                          <div className="text-sm text-gray-600 space-y-1 ml-7">
                            <div>Device: {attempt.device}</div>
                            <div>IP Address: {attempt.ipAddress}</div>
                            <div>Time: {new Date(attempt.timestamp).toLocaleString()}</div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <Key className="w-16 h-16 text-gray-400 mx-auto mb-3" />
                  <p className="text-gray-500">No login activity recorded yet</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
