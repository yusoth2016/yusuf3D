import { X, Eye, ShoppingCart, Package, User, MonitorPlay, MousePointer, Navigation } from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

interface ShadowUserDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  userEmail: string;
  userName: string;
}

interface UserActivity {
  currentPage: string;
  cart: any[];
  lastActivity: string;
  searchQuery?: string;
  selectedCategory?: string;
  screenState?: {
    scrollPosition: number;
    mousePosition?: { x: number; y: number };
  };
}

interface ControlCommand {
  type: 'navigate' | 'scroll' | 'click' | 'input';
  target?: string;
  value?: any;
}

export function ShadowUserDialog({ open, onOpenChange, userEmail, userName }: ShadowUserDialogProps) {
  const [activity, setActivity] = useState<UserActivity | null>(null);
  const [controlMode, setControlMode] = useState(false);

  useEffect(() => {
    if (open && userEmail) {
      const loadActivity = () => {
        const userActivities = JSON.parse(localStorage.getItem('userActivities') || '{}');
        const userActivity = userActivities[userEmail];
        if (userActivity) {
          setActivity(userActivity);
        }
      };

      loadActivity();
      // Refresh every 2 seconds
      const interval = setInterval(loadActivity, 2000);

      return () => clearInterval(interval);
    }
  }, [open, userEmail]);

  const sendControlCommand = (command: ControlCommand) => {
    const commands = JSON.parse(localStorage.getItem('controlCommands') || '{}');
    if (!commands[userEmail]) {
      commands[userEmail] = [];
    }
    commands[userEmail].push({
      ...command,
      timestamp: new Date().toISOString()
    });
    localStorage.setItem('controlCommands', JSON.stringify(commands));
  };

  const handleNavigate = (page: string) => {
    sendControlCommand({ type: 'navigate', target: page });
    toast.success(`Navigation command sent to ${userName}'s screen`);
  };

  const handleClearCart = () => {
    sendControlCommand({ type: 'click', target: 'clearCart' });
    toast.success(`Cart clear command sent to ${userName}'s screen`);
  };

  const handleForceCheckout = () => {
    sendControlCommand({ type: 'navigate', target: 'checkout' });
    toast.success(`Checkout navigation command sent to ${userName}'s screen`);
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[80] p-4">
      <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        <div className="flex items-center justify-between p-6 border-b">
          <div className="flex items-center gap-2">
            <Eye className="w-6 h-6 text-purple-600" />
            <div>
              <h3>Shadowing: {userName}</h3>
              <p className="text-sm text-gray-500">{userEmail}</p>
            </div>
          </div>
          <button
            onClick={() => onOpenChange(false)}
            className="p-1 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {activity ? (
            <>
              {/* Current Activity */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Eye className="w-5 h-5 text-blue-600" />
                  <h4 className="font-medium text-blue-900">Current Activity</h4>
                </div>
                <div className="space-y-1 text-sm">
                  <p><strong>Page:</strong> {activity.currentPage}</p>
                  {activity.searchQuery && (
                    <p><strong>Search:</strong> "{activity.searchQuery}"</p>
                  )}
                  {activity.selectedCategory && (
                    <p><strong>Category:</strong> {activity.selectedCategory}</p>
                  )}
                  <p className="text-xs text-gray-600">
                    Last activity: {new Date(activity.lastActivity).toLocaleString()}
                  </p>
                </div>
              </div>

              {/* Shopping Cart */}
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-3">
                  <ShoppingCart className="w-5 h-5 text-gray-700" />
                  <h4 className="font-medium text-gray-900">Shopping Cart</h4>
                  <span className="bg-gray-200 text-gray-700 px-2 py-0.5 rounded-full text-xs">
                    {activity.cart.length} items
                  </span>
                </div>
                {activity.cart.length > 0 ? (
                  <div className="space-y-2">
                    {activity.cart.map((item: any, index: number) => (
                      <div key={index} className="flex items-center gap-3 bg-white p-2 rounded border">
                        <img
                          src={item.image}
                          alt={item.title}
                          className="w-12 h-12 object-cover rounded"
                        />
                        <div className="flex-1 text-sm">
                          <div className="font-medium">{item.title}</div>
                          <div className="text-gray-600">${item.price.toFixed(2)} × {item.quantity}</div>
                        </div>
                        <div className="font-medium">${(item.price * item.quantity).toFixed(2)}</div>
                      </div>
                    ))}
                    <div className="text-right font-bold text-lg pt-2 border-t">
                      Total: ${activity.cart.reduce((sum: number, item: any) => sum + item.price * item.quantity, 0).toFixed(2)}
                    </div>
                  </div>
                ) : (
                  <p className="text-gray-500 text-sm">Cart is empty</p>
                )}
              </div>

              {/* User Info */}
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-3">
                  <User className="w-5 h-5 text-gray-700" />
                  <h4 className="font-medium text-gray-900">Session Info</h4>
                </div>
                <div className="text-sm space-y-1">
                  <p><strong>Email:</strong> {userEmail}</p>
                  <p><strong>Name:</strong> {userName}</p>
                </div>
              </div>

              {/* Control Panel */}
              <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <MonitorPlay className="w-5 h-5 text-purple-600" />
                    <h4 className="font-medium text-purple-900">Screen Control</h4>
                  </div>
                  <button
                    onClick={() => setControlMode(!controlMode)}
                    className={`px-3 py-1 rounded-lg text-sm transition-colors ${
                      controlMode
                        ? 'bg-purple-600 text-white'
                        : 'bg-white text-purple-600 border border-purple-300'
                    }`}
                  >
                    {controlMode ? 'Control Active' : 'Enable Control'}
                  </button>
                </div>

                {controlMode && (
                  <div className="space-y-2">
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        onClick={() => handleNavigate('home')}
                        className="flex items-center justify-center gap-2 bg-white border border-purple-300 text-purple-700 px-3 py-2 rounded-lg hover:bg-purple-100 transition-colors text-sm"
                      >
                        <Navigation className="w-4 h-4" />
                        Go to Home
                      </button>
                      <button
                        onClick={() => handleNavigate('cart')}
                        className="flex items-center justify-center gap-2 bg-white border border-purple-300 text-purple-700 px-3 py-2 rounded-lg hover:bg-purple-100 transition-colors text-sm"
                      >
                        <ShoppingCart className="w-4 h-4" />
                        Open Cart
                      </button>
                      <button
                        onClick={handleForceCheckout}
                        className="flex items-center justify-center gap-2 bg-white border border-purple-300 text-purple-700 px-3 py-2 rounded-lg hover:bg-purple-100 transition-colors text-sm"
                      >
                        <Package className="w-4 h-4" />
                        Go to Checkout
                      </button>
                      <button
                        onClick={handleClearCart}
                        className="flex items-center justify-center gap-2 bg-red-100 border border-red-300 text-red-700 px-3 py-2 rounded-lg hover:bg-red-200 transition-colors text-sm"
                      >
                        <X className="w-4 h-4" />
                        Clear Cart
                      </button>
                    </div>
                    <p className="text-xs text-purple-700 mt-2">
                      <MousePointer className="w-3 h-3 inline mr-1" />
                      Control commands are sent to the user's session in real-time
                    </p>
                  </div>
                )}
              </div>

              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                <p className="text-sm text-yellow-800">
                  <strong>Live Monitoring:</strong> This view refreshes every 2 seconds to show real-time user activity.
                </p>
              </div>
            </>
          ) : (
            <div className="text-center py-12">
              <Eye className="w-16 h-16 text-gray-400 mx-auto mb-3" />
              <p className="text-gray-500">No activity data available for this user.</p>
              <p className="text-sm text-gray-400 mt-1">User may not be actively browsing.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
