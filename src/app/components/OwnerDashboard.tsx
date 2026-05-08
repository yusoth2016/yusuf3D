import { X, Briefcase, Star, Users, MessageSquare, UserPlus, Ban, Edit2, Trash2, Eye, RefreshCw } from 'lucide-react';
import { useState } from 'react';

interface WorkerSession {
  email: string;
  name: string;
  loginTime: string;
}

interface Review {
  id: string;
  userName: string;
  userEmail: string;
  rating: number;
  comment: string;
  date: string;
}

interface Product {
  id: string;
  title: string;
  price: number;
  image: string;
  seller: string;
  category: string;
}

interface OwnerDashboardProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  workerSessions: WorkerSession[];
  reviews: Review[];
  allUsers: Array<{ email: string; name: string; isWorker?: boolean; isBanned?: boolean; isOnline?: boolean }>;
  products: Product[];
  onToggleWorkerMode: (email: string) => void;
  onBanUser: (email: string) => void;
  onUnbanUser: (email: string) => void;
  onDeleteProduct: (productId: string) => void;
  onEditProduct: (product: Product) => void;
  onShadowUser: (email: string, name: string) => void;
}

export function OwnerDashboard({
  open,
  onOpenChange,
  workerSessions,
  reviews,
  allUsers,
  products,
  onToggleWorkerMode,
  onBanUser,
  onUnbanUser,
  onDeleteProduct,
  onEditProduct,
  onShadowUser
}: OwnerDashboardProps) {
  const [activeTab, setActiveTab] = useState<'workers' | 'reviews' | 'users' | 'products'>('workers');
  const [refreshKey, setRefreshKey] = useState(0);

  // Log when dashboard opens
  if (open) {
    console.log('🎛️ Owner Dashboard opened');
    console.log('  - Worker sessions:', workerSessions.length);
    console.log('  - Reviews:', reviews.length);
    console.log('  - All users:', allUsers.length);
    console.log('  - Products:', products.length);
    console.log('  - Users data:', allUsers);
  }

  const handleRefresh = () => {
    setRefreshKey(prev => prev + 1);
    // Force parent to re-fetch data
    onOpenChange(false);
    setTimeout(() => onOpenChange(true), 10);
  };

  if (!open) return null;

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString();
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        <div className="flex items-center justify-between p-6 border-b">
          <div className="flex items-center gap-2">
            <Users className="w-6 h-6 text-blue-600" />
            <h3>Owner Dashboard</h3>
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
              onClick={() => setActiveTab('workers')}
              className={`px-4 py-2 border-b-2 transition-colors ${
                activeTab === 'workers'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              Workers
            </button>
            <button
              onClick={() => setActiveTab('reviews')}
              className={`px-4 py-2 border-b-2 transition-colors ${
                activeTab === 'reviews'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              Reviews
            </button>
            <button
              onClick={() => setActiveTab('users')}
              className={`px-4 py-2 border-b-2 transition-colors ${
                activeTab === 'users'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              Users
            </button>
            <button
              onClick={() => setActiveTab('products')}
              className={`px-4 py-2 border-b-2 transition-colors ${
                activeTab === 'products'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              Products
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {/* Worker Sessions Section */}
          {activeTab === 'workers' && (
          <div>
            <div className="flex items-center gap-2 mb-4">
              <Briefcase className="w-5 h-5 text-green-600" />
              <h4 className="text-lg">Active Worker Sessions</h4>
              <span className="bg-green-100 text-green-700 px-2 py-1 rounded-full text-sm">
                {workerSessions.length}
              </span>
            </div>

            {workerSessions.length > 0 ? (
              <div className="space-y-3">
                {workerSessions.map((worker, index) => (
                  <div
                    key={index}
                    className="bg-gray-50 border border-gray-200 rounded-lg p-4"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="text-gray-900 font-medium">{worker.name}</div>
                        <div className="text-sm text-gray-600">{worker.email}</div>
                        <div className="text-xs text-gray-500 mt-1">Logged in: {formatDate(worker.loginTime)}</div>
                      </div>
                      <button
                        onClick={() => onShadowUser(worker.email, worker.name)}
                        className="flex items-center gap-1 px-3 py-1.5 bg-purple-100 text-purple-700 rounded-lg text-sm hover:bg-purple-200 transition-colors"
                        title="Shadow worker - view and control their screen"
                      >
                        <Eye className="w-4 h-4" />
                        Shadow
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-8 text-center">
                <Briefcase className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                <p className="text-gray-500">No active worker sessions</p>
              </div>
            )}
          </div>
          )}

          {/* Reviews Section */}
          {activeTab === 'reviews' && (
          <div>
            <div className="flex items-center gap-2 mb-4">
              <MessageSquare className="w-5 h-5 text-blue-600" />
              <h4 className="text-lg">Customer Reviews</h4>
              <span className="bg-blue-100 text-blue-700 px-2 py-1 rounded-full text-sm">
                {reviews.length}
              </span>
            </div>

            {reviews.length > 0 ? (
              <div className="space-y-3">
                {reviews.map((review) => (
                  <div
                    key={review.id}
                    className="bg-gray-50 border border-gray-200 rounded-lg p-4"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <div className="text-gray-900 font-medium">{review.userName}</div>
                        <div className="text-sm text-gray-600">{review.userEmail}</div>
                      </div>
                      <div className="flex items-center gap-1">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={`w-4 h-4 ${
                              i < review.rating
                                ? 'fill-yellow-400 text-yellow-400'
                                : 'text-gray-300'
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                    <p className="text-gray-700 mb-2">{review.comment}</p>
                    <div className="text-xs text-gray-500">{formatDate(review.date)}</div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-8 text-center">
                <MessageSquare className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                <p className="text-gray-500">No reviews yet</p>
              </div>
            )}
          </div>
          )}

          {/* Users Management Section */}
          {activeTab === 'users' && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Users className="w-5 h-5 text-purple-600" />
                <h4 className="text-lg">Manage Users</h4>
                <span className="bg-purple-100 text-purple-700 px-2 py-1 rounded-full text-sm">
                  {allUsers.length}
                </span>
                <span className="bg-green-100 text-green-700 px-2 py-1 rounded-full text-sm flex items-center gap-1">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  {allUsers.filter(u => u.isOnline).length} online
                </span>
              </div>
              <button
                onClick={handleRefresh}
                className="flex items-center gap-1 px-3 py-1.5 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors text-sm"
                title="Refresh user list"
              >
                <RefreshCw className="w-4 h-4" />
                Refresh
              </button>
            </div>

            <div className="mb-4 bg-blue-50 border border-blue-200 rounded-lg p-3">
              <p className="text-sm text-blue-800">
                <strong>Total Users:</strong> {allUsers.length} registered users
              </p>
            </div>

            {allUsers.length > 0 ? (
              <div className="space-y-3">
                {allUsers
                  .sort((a, b) => {
                    // Sort: online first, then by name
                    if (a.isOnline && !b.isOnline) return -1;
                    if (!a.isOnline && b.isOnline) return 1;
                    return a.name.localeCompare(b.name);
                  })
                  .map((user, index) => (
                  <div
                    key={index}
                    className={`border rounded-lg p-4 ${
                      user.isBanned ? 'bg-red-50 border-red-200' : 'bg-gray-50 border-gray-200'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <div className="text-gray-900 font-medium">{user.name}</div>
                          {user.isOnline ? (
                            <div className="flex items-center gap-1">
                              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                              <span className="text-xs text-green-600 font-medium">Online</span>
                            </div>
                          ) : (
                            <div className="flex items-center gap-1">
                              <div className="w-2 h-2 bg-gray-400 rounded-full"></div>
                              <span className="text-xs text-gray-500">Offline</span>
                            </div>
                          )}
                        </div>
                        <div className="text-sm text-gray-600">{user.email}</div>
                        <div className="flex gap-1 mt-1">
                          {user.isWorker && !user.isBanned && (
                            <span className="inline-block text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded">
                              Worker
                            </span>
                          )}
                          {user.isBanned && (
                            <span className="inline-block text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded">
                              Banned
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="flex gap-2">
                        {!user.isBanned && (
                          <button
                            onClick={() => onShadowUser(user.email, user.name)}
                            className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-sm transition-colors ${
                              user.isOnline
                                ? 'bg-purple-100 text-purple-700 hover:bg-purple-200'
                                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                            }`}
                            title={user.isOnline ? "Shadow user - view live activity" : "View user activity history"}
                          >
                            <Eye className="w-4 h-4" />
                            {user.isOnline ? 'Shadow' : 'View Activity'}
                          </button>
                        )}
                        {!user.isBanned && (
                          <button
                            onClick={() => onToggleWorkerMode(user.email)}
                            className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-sm transition-colors ${
                              user.isWorker
                                ? 'bg-yellow-100 text-yellow-700 hover:bg-yellow-200'
                                : 'bg-green-100 text-green-700 hover:bg-green-200'
                            }`}
                          >
                            <UserPlus className="w-4 h-4" />
                            {user.isWorker ? 'Remove Worker' : 'Make Worker'}
                          </button>
                        )}
                        <button
                          onClick={() => user.isBanned ? onUnbanUser(user.email) : onBanUser(user.email)}
                          className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-sm transition-colors ${
                            user.isBanned
                              ? 'bg-blue-100 text-blue-700 hover:bg-blue-200'
                              : 'bg-red-100 text-red-700 hover:bg-red-200'
                          }`}
                        >
                          <Ban className="w-4 h-4" />
                          {user.isBanned ? 'Unban' : 'Ban'}
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-8 text-center">
                <Users className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                <p className="text-gray-500">No users found</p>
              </div>
            )}
          </div>
          )}

          {/* Products Management Section */}
          {activeTab === 'products' && (
          <div>
            <div className="flex items-center gap-2 mb-4">
              <Edit2 className="w-5 h-5 text-blue-600" />
              <h4 className="text-lg">Manage Products</h4>
              <span className="bg-blue-100 text-blue-700 px-2 py-1 rounded-full text-sm">
                {products.length}
              </span>
            </div>

            {products.length > 0 ? (
              <div className="space-y-3">
                {products.map((product) => (
                  <div
                    key={product.id}
                    className="bg-gray-50 border border-gray-200 rounded-lg p-4"
                  >
                    <div className="flex gap-4">
                      <img
                        src={product.image}
                        alt={product.title}
                        className="w-20 h-20 object-cover rounded-lg"
                      />
                      <div className="flex-1">
                        <div className="text-gray-900 font-medium">{product.title}</div>
                        <div className="text-sm text-gray-600">${product.price.toFixed(2)}</div>
                        <div className="text-xs text-gray-500">by {product.seller}</div>
                        <div className="text-xs text-gray-500">{product.category}</div>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => onEditProduct(product)}
                          className="flex items-center gap-1 px-3 py-1.5 bg-blue-100 text-blue-700 rounded-lg text-sm hover:bg-blue-200 transition-colors"
                        >
                          <Edit2 className="w-4 h-4" />
                          Edit
                        </button>
                        <button
                          onClick={() => {
                            if (confirm(`Delete "${product.title}"?`)) {
                              onDeleteProduct(product.id);
                            }
                          }}
                          className="flex items-center gap-1 px-3 py-1.5 bg-red-100 text-red-700 rounded-lg text-sm hover:bg-red-200 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-8 text-center">
                <Edit2 className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                <p className="text-gray-500">No products yet</p>
              </div>
            )}
          </div>
          )}
        </div>
      </div>
    </div>
  );
}
