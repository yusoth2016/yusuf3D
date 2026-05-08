import { X, Package, Truck, CheckCircle, Clock, MapPin, XCircle } from 'lucide-react';
import { useState } from 'react';

interface Order {
  id: string;
  customerName: string;
  customerEmail: string;
  items: Array<{
    title: string;
    price: number;
    quantity: number;
  }>;
  total: number;
  date: string;
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  trackingNumber?: string;
  estimatedDelivery?: string;
}

interface MyOrdersDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  orders: Order[];
  onCancelOrder?: (orderId: string) => void;
}

export function MyOrdersDialog({ open, onOpenChange, orders, onCancelOrder }: MyOrdersDialogProps) {
  const [expandedOrder, setExpandedOrder] = useState<string | null>(null);

  if (!open) return null;

  const statusColors = {
    pending: 'bg-yellow-100 text-yellow-800',
    processing: 'bg-blue-100 text-blue-800',
    shipped: 'bg-purple-100 text-purple-800',
    delivered: 'bg-green-100 text-green-800',
    cancelled: 'bg-red-100 text-red-800',
  };

  const getOrderProgress = (status: Order['status']) => {
    const steps = ['pending', 'processing', 'shipped', 'delivered'];
    const currentIndex = steps.indexOf(status);
    return currentIndex === -1 ? 0 : currentIndex;
  };

  const canCancelOrder = (status: Order['status']) => {
    return status === 'pending' || status === 'processing';
  };

  const handleCancelOrder = (orderId: string) => {
    if (confirm('Are you sure you want to cancel this order?')) {
      onCancelOrder?.(orderId);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        <div className="flex items-center justify-between p-6 border-b">
          <h3>My Orders</h3>
          <button
            onClick={() => onOpenChange(false)}
            className="p-1 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {orders.length === 0 ? (
            <div className="text-center py-12">
              <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">You haven't placed any orders yet</p>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => (
                <div key={order.id} className="bg-gray-50 p-6 rounded-xl border-2 border-gray-200">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <div className="flex items-center gap-3 mb-2">
                        <h4>Order #{order.id}</h4>
                        <span className={`px-3 py-1 rounded-full text-sm capitalize ${statusColors[order.status]}`}>
                          {order.status}
                        </span>
                      </div>
                      <p className="text-gray-600 text-sm">{order.date}</p>
                      {order.estimatedDelivery && order.status !== 'delivered' && order.status !== 'cancelled' && (
                        <p className="text-gray-600 text-sm mt-1">
                          <Clock className="w-4 h-4 inline mr-1" />
                          Estimated delivery: {order.estimatedDelivery}
                        </p>
                      )}
                    </div>
                    <div className="text-right">
                      <p className="text-blue-600 font-semibold">${order.total.toFixed(2)}</p>
                      {canCancelOrder(order.status) && (
                        <button
                          onClick={() => handleCancelOrder(order.id)}
                          className="mt-2 text-sm text-red-600 hover:text-red-700 underline"
                        >
                          Cancel Order
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Order Tracking Progress */}
                  {order.status !== 'cancelled' && (
                    <div className="mb-4 bg-white p-4 rounded-lg">
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-sm font-medium text-gray-700">Order Progress</span>
                        {order.trackingNumber && (
                          <span className="text-xs text-gray-500">
                            Tracking: {order.trackingNumber}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center justify-between">
                        {/* Pending */}
                        <div className="flex flex-col items-center flex-1">
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                            getOrderProgress(order.status) >= 0
                              ? 'bg-blue-600 text-white'
                              : 'bg-gray-200 text-gray-400'
                          }`}>
                            <Clock className="w-5 h-5" />
                          </div>
                          <span className="text-xs mt-1 text-gray-600">Pending</span>
                        </div>

                        <div className={`h-1 flex-1 ${
                          getOrderProgress(order.status) >= 1 ? 'bg-blue-600' : 'bg-gray-200'
                        }`}></div>

                        {/* Processing */}
                        <div className="flex flex-col items-center flex-1">
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                            getOrderProgress(order.status) >= 1
                              ? 'bg-blue-600 text-white'
                              : 'bg-gray-200 text-gray-400'
                          }`}>
                            <Package className="w-5 h-5" />
                          </div>
                          <span className="text-xs mt-1 text-gray-600">Processing</span>
                        </div>

                        <div className={`h-1 flex-1 ${
                          getOrderProgress(order.status) >= 2 ? 'bg-blue-600' : 'bg-gray-200'
                        }`}></div>

                        {/* Shipped */}
                        <div className="flex flex-col items-center flex-1">
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                            getOrderProgress(order.status) >= 2
                              ? 'bg-blue-600 text-white'
                              : 'bg-gray-200 text-gray-400'
                          }`}>
                            <Truck className="w-5 h-5" />
                          </div>
                          <span className="text-xs mt-1 text-gray-600">Shipped</span>
                        </div>

                        <div className={`h-1 flex-1 ${
                          getOrderProgress(order.status) >= 3 ? 'bg-blue-600' : 'bg-gray-200'
                        }`}></div>

                        {/* Delivered */}
                        <div className="flex flex-col items-center flex-1">
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                            getOrderProgress(order.status) >= 3
                              ? 'bg-green-600 text-white'
                              : 'bg-gray-200 text-gray-400'
                          }`}>
                            <CheckCircle className="w-5 h-5" />
                          </div>
                          <span className="text-xs mt-1 text-gray-600">Delivered</span>
                        </div>
                      </div>
                    </div>
                  )}

                  {order.status === 'cancelled' && (
                    <div className="mb-4 bg-red-50 border border-red-200 p-4 rounded-lg flex items-center gap-2">
                      <XCircle className="w-5 h-5 text-red-600" />
                      <span className="text-sm text-red-800">This order has been cancelled</span>
                    </div>
                  )}

                  {/* Order Items */}
                  <div className="border-t border-gray-200 pt-4">
                    <button
                      onClick={() => setExpandedOrder(expandedOrder === order.id ? null : order.id)}
                      className="text-sm text-blue-600 hover:text-blue-700 mb-3"
                    >
                      {expandedOrder === order.id ? 'Hide Items' : 'Show Items'} ({order.items.length})
                    </button>

                    {expandedOrder === order.id && (
                      <div className="space-y-2 mt-3">
                        {order.items.map((item, index) => (
                          <div key={index} className="flex justify-between text-sm bg-white p-3 rounded-lg">
                            <span className="text-gray-700">
                              {item.title} x{item.quantity}
                            </span>
                            <span className="text-gray-600">
                              ${(item.price * item.quantity).toFixed(2)}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
