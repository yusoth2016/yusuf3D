import { useState } from 'react';
import { X, CreditCard, DollarSign, Trash2, User as UserIcon, Crown } from 'lucide-react';

interface SavedPaymentMethod {
  type: 'credit_card' | 'paypal';
  lastFour?: string;
  email?: string;
}

interface UserAccount {
  email: string;
  name: string;
  points: number;
  loginCount: number;
  profilePicture?: string;
  savedPaymentMethods?: SavedPaymentMethod[];
  isOwner?: boolean;
}

interface ProfileDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  user: UserAccount;
  onUpdateProfile: (updates: Partial<UserAccount>) => void;
}

export function ProfileDialog({ open, onOpenChange, user, onUpdateProfile }: ProfileDialogProps) {
  const [editMode, setEditMode] = useState(false);
  const [name, setName] = useState(user.name);
  const [profilePictureUrl, setProfilePictureUrl] = useState(user.profilePicture || '');

  if (!open) return null;

  const handleSave = () => {
    onUpdateProfile({
      name,
      profilePicture: profilePictureUrl
    });
    setEditMode(false);
  };

  const handleRemovePaymentMethod = (methodType: 'credit_card' | 'paypal') => {
    const updatedMethods = (user.savedPaymentMethods || []).filter(m => m.type !== methodType);
    onUpdateProfile({
      savedPaymentMethods: updatedMethods
    });
  };

  const getTierLevel = (points: number) => {
    if (points >= 1000) return { name: 'Platinum', color: 'text-purple-600', bgColor: 'bg-purple-50' };
    if (points >= 500) return { name: 'Gold', color: 'text-yellow-600', bgColor: 'bg-yellow-50' };
    if (points >= 100) return { name: 'Silver', color: 'text-gray-600', bgColor: 'bg-gray-50' };
    return { name: 'Bronze', color: 'text-amber-700', bgColor: 'bg-amber-50' };
  };

  const tier = getTierLevel(user.points);

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        <div className="flex items-center justify-between p-6 border-b">
          <h3>My Profile</h3>
          <button
            onClick={() => onOpenChange(false)}
            className="p-1 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Profile Picture and Basic Info */}
          <div className="flex items-start gap-6">
            <div className="relative flex-shrink-0">
              {user.profilePicture ? (
                <img
                  src={user.profilePicture}
                  alt="Profile"
                  className="w-24 h-24 rounded-full object-cover border-4 border-gray-200"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                    const parent = e.currentTarget.parentElement;
                    if (parent) {
                      const placeholder = document.createElement('div');
                      placeholder.className = 'w-24 h-24 rounded-full bg-gray-200 flex items-center justify-center border-4 border-gray-200';
                      placeholder.innerHTML = '<svg class="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path></svg>';
                      parent.appendChild(placeholder);
                    }
                  }}
                />
              ) : (
                <div className="w-24 h-24 rounded-full bg-gray-200 flex items-center justify-center border-4 border-gray-200">
                  <UserIcon className="w-12 h-12 text-gray-400" />
                </div>
              )}
            </div>

            <div className="flex-1">
              {editMode ? (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm text-gray-700 mb-2">Name</label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-700 mb-2">Profile Picture URL</label>
                    <input
                      type="url"
                      value={profilePictureUrl}
                      onChange={(e) => setProfilePictureUrl(e.target.value)}
                      placeholder="https://example.com/your-photo.jpg"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex items-center gap-2 mb-2">
                    <h4>{user.name}</h4>
                    {user.isOwner && (
                      <div className="flex items-center gap-1 px-2 py-1 bg-yellow-50 border border-yellow-200 rounded-full">
                        <Crown className="w-3 h-3 text-yellow-600 fill-yellow-600" />
                        <span className="text-xs font-medium text-yellow-700">Owner</span>
                      </div>
                    )}
                  </div>
                  <p className="text-gray-600 text-sm mb-3">{user.email}</p>
                  <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full ${tier.bgColor}`}>
                    <span className={`text-sm font-medium ${tier.color}`}>{tier.name} Member</span>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Points and Login Stats */}
          {!editMode && (
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 bg-blue-50 rounded-lg">
                <p className="text-sm text-gray-600 mb-1">Total Points</p>
                <p className="text-blue-600">{user.points}</p>
              </div>
              <div className="p-4 bg-green-50 rounded-lg">
                <p className="text-sm text-gray-600 mb-1">Total Logins</p>
                <p className="text-green-600">{user.loginCount}</p>
              </div>
            </div>
          )}

          {/* Saved Payment Methods */}
          <div>
            <h4 className="mb-4">Saved Payment Methods</h4>
            {user.savedPaymentMethods && user.savedPaymentMethods.length > 0 ? (
              <div className="space-y-3">
                {user.savedPaymentMethods.map((method, index) => (
                  <div key={index} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div className="flex items-center gap-3">
                      {method.type === 'credit_card' ? (
                        <>
                          <CreditCard className="w-5 h-5 text-gray-600" />
                          <div>
                            <p className="text-sm font-medium text-gray-900">Credit Card</p>
                            <p className="text-xs text-gray-600">•••• {method.lastFour}</p>
                          </div>
                        </>
                      ) : (
                        <>
                          <DollarSign className="w-5 h-5 text-gray-600" />
                          <div>
                            <p className="text-sm font-medium text-gray-900">PayPal</p>
                            <p className="text-xs text-gray-600">{method.email}</p>
                          </div>
                        </>
                      )}
                    </div>
                    <button
                      onClick={() => handleRemovePaymentMethod(method.type)}
                      className="text-red-600 hover:bg-red-50 p-2 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-sm">No saved payment methods</p>
            )}
          </div>
        </div>

        <div className="border-t p-6 flex gap-3">
          {editMode ? (
            <>
              <button
                onClick={() => {
                  setName(user.name);
                  setProfilePictureUrl(user.profilePicture || '');
                  setEditMode(false);
                }}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
              >
                Save Changes
              </button>
            </>
          ) : (
            <button
              onClick={() => setEditMode(true)}
              className="w-full bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
            >
              Edit Profile
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
