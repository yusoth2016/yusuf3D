import { useState, useEffect } from 'react';
import { ArrowLeft, Package, User, Calendar, DollarSign, TrendingUp, Award, Crown, Briefcase, Star, MessageSquare } from 'lucide-react';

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
  status: 'pending' | 'processing' | 'shipped' | 'delivered';
}

interface CustomerStats {
  email: string;
  name: string;
  points: number;
  totalOrders: number;
  totalSpent: number;
  status: string;
  isOwner?: boolean;
}

interface WorkersPageProps {
  orders: Order[];
  onBack: () => void;
  onUpdateOrderStatus: (orderId: string, newStatus: 'pending' | 'processing' | 'shipped' | 'delivered') => void;
}

interface WorkerInfo {
  email: string;
  name: string;
  loginTime: string;
}

interface Review {
  id: string;
  rating: number;
  comment: string;
  userName: string;
  userEmail: string;
  date: string;
}

export function WorkersPage({ orders, onBack, onUpdateOrderStatus }: WorkersPageProps) {
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [selectedTab, setSelectedTab] = useState<'orders' | 'customers' | 'workers' | 'reviews'>('orders');
  const [customerStats, setCustomerStats] = useState<CustomerStats[]>([]);
  const [activeWorkers, setActiveWorkers] = useState<WorkerInfo[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);

  useEffect(() => {
    // Calculate customer statistics
    const savedUsers = localStorage.getItem('users');
    const users = savedUsers ? JSON.parse(savedUsers) : {};

    const customerMap = new Map<string, CustomerStats>();

    orders.forEach(order => {
      const existing = customerMap.get(order.customerEmail);
      const user = users[order.customerEmail];
      const points = user?.points || 0;
      const isOwner = user?.isOwner || false;

      if (existing) {
        existing.totalOrders += 1;
        existing.totalSpent += order.total;
        existing.points = points;
        existing.isOwner = isOwner;
      } else {
        customerMap.set(order.customerEmail, {
          email: order.customerEmail,
          name: order.customerName,
          points,
          totalOrders: 1,
          totalSpent: order.total,
          status: getCustomerStatus(points),
          isOwner
        });
      }
    });

    // Update status for all customers
    customerMap.forEach(customer => {
      customer.status = getCustomerStatus(customer.points);
    });

    const stats = Array.from(customerMap.values()).sort((a, b) => b.points - a.points);
    setCustomerStats(stats);

    // Load active workers
    const workersData = localStorage.getItem('activeWorkers');
    if (workersData) {
      setActiveWorkers(JSON.parse(workersData));
    }

    // Load reviews
    const reviewsData = localStorage.getItem('customerReviews');
    if (reviewsData) {
      setReviews(JSON.parse(reviewsData).reverse());
    }
  }, [orders]);

  const getCustomerStatus = (points: number): string => {
    if (points >= 500) return 'Diamond';
    if (points >= 250) return 'Platinum';
    if (points >= 100) return 'Gold';
    if (points >= 50) return 'Silver';
    return 'Bronze';
  };

  const getStatusColor = (status: string): string => {
    const colors = {
      'Diamond': 'bg-purple-100 text-purple-800',
      'Platinum': 'bg-blue-100 text-blue-800',
      'Gold': 'bg-yellow-100 text-yellow-800',
      'Silver': 'bg-gray-100 text-gray-800',
      'Bronze': 'bg-orange-100 text-orange-800',
    };
    return colors[status as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  const filteredOrders = selectedStatus === 'all'
    ? orders
    : orders.filter(order => order.status === selectedStatus);

  const statusColors = {
    pending: 'bg-yellow-100 text-yellow-800',
    processing: 'bg-blue-100 text-blue-800',
    shipped: 'bg-purple-100 text-purple-800',
    delivered: 'bg-green-100 text-green-800',
  };

  const totalRevenue = orders.reduce((sum, order) => sum + order.total, 0);

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center gap-4">
            <button
              onClick={onBack}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-blue-600">Workers Dashboard</h1>
              <p className="text-gray-600 text-sm mt-1">Manage orders and track revenue</p>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white p-6 rounded-xl shadow-sm">
            <div className="flex items-center gap-3 mb-2">
              <Package className="w-5 h-5 text-blue-600" />
              <span className="text-gray-600 text-sm">Total Orders</span>
            </div>
            <p className="text-blue-600">{orders.length}</p>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm">
            <div className="flex items-center gap-3 mb-2">
              <DollarSign className="w-5 h-5 text-green-600" />
              <span className="text-gray-600 text-sm">Total Revenue</span>
            </div>
            <p className="text-green-600">${totalRevenue.toFixed(2)}</p>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm">
            <div className="flex items-center gap-3 mb-2">
              <User className="w-5 h-5 text-purple-600" />
              <span className="text-gray-600 text-sm">Unique Customers</span>
            </div>
            <p className="text-purple-600">
              {new Set(orders.map(o => o.customerEmail)).size}
            </p>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-xl shadow-sm mb-6">
          <div className="flex border-b overflow-x-auto">
            <button
              onClick={() => setSelectedTab('orders')}
              className={`flex-1 px-6 py-4 font-medium transition-colors whitespace-nowrap ${
                selectedTab === 'orders'
                  ? 'border-b-2 border-blue-600 text-blue-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Orders
            </button>
            <button
              onClick={() => setSelectedTab('customers')}
              className={`flex-1 px-6 py-4 font-medium transition-colors whitespace-nowrap ${
                selectedTab === 'customers'
                  ? 'border-b-2 border-blue-600 text-blue-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Customers
            </button>
            <button
              onClick={() => setSelectedTab('workers')}
              className={`flex-1 px-6 py-4 font-medium transition-colors whitespace-nowrap ${
                selectedTab === 'workers'
                  ? 'border-b-2 border-blue-600 text-blue-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Workers
            </button>
            <button
              onClick={() => setSelectedTab('reviews')}
              className={`flex-1 px-6 py-4 font-medium transition-colors whitespace-nowrap ${
                selectedTab === 'reviews'
                  ? 'border-b-2 border-blue-600 text-blue-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Reviews
            </button>
          </div>
        </div>

        {selectedTab === 'orders' && (
          <>
            {/* Filters */}
            <div className="bg-white p-4 rounded-xl shadow-sm mb-6">
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => setSelectedStatus('all')}
                  className={`px-4 py-2 rounded-lg transition-colors ${
                    selectedStatus === 'all'
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  All Orders
                </button>
                {['pending', 'processing', 'shipped', 'delivered'].map((status) => (
                  <button
                    key={status}
                    onClick={() => setSelectedStatus(status)}
                    className={`px-4 py-2 rounded-lg capitalize transition-colors ${
                      selectedStatus === status
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {status}
                  </button>
                ))}
              </div>
            </div>
          </>
        )}

        {/* Orders List */}
        {selectedTab === 'orders' && (
          <div className="space-y-4">
            {filteredOrders.length === 0 ? (
              <div className="bg-white p-12 rounded-xl shadow-sm text-center">
                <p className="text-gray-500">No orders found</p>
              </div>
            ) : (
              filteredOrders.map((order) => (
                <div key={order.id} className="bg-white p-6 rounded-xl shadow-sm">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h4>Order #{order.id}</h4>
                        <select
                          value={order.status}
                          onChange={(e) => onUpdateOrderStatus(order.id, e.target.value as any)}
                          className={`px-3 py-1 rounded-full text-sm capitalize border-none outline-none cursor-pointer ${statusColors[order.status]}`}
                        >
                          <option value="pending">Pending</option>
                          <option value="processing">Processing</option>
                          <option value="shipped">Shipped</option>
                          <option value="delivered">Delivered</option>
                        </select>
                      </div>
                      <div className="flex items-center gap-4 text-sm text-gray-600">
                        <span className="flex items-center gap-1">
                          <User className="w-4 h-4" />
                          {order.customerName}
                        </span>
                        <span>{order.customerEmail}</span>
                        <span className="flex items-center gap-1">
                          <Calendar className="w-4 h-4" />
                          {order.date}
                        </span>
                      </div>
                    </div>
                    <p className="text-blue-600">${order.total.toFixed(2)}</p>
                  </div>

                  <div className="border-t pt-4">
                    <p className="text-sm text-gray-600 mb-2">Items:</p>
                    <div className="space-y-2">
                      {order.items.map((item, index) => (
                        <div key={index} className="flex justify-between text-sm">
                          <span className="text-gray-700">
                            {item.title} x{item.quantity}
                          </span>
                          <span className="text-gray-600">
                            ${(item.price * item.quantity).toFixed(2)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* Customers List */}
        {selectedTab === 'customers' && (
          <div className="space-y-4">
            {customerStats.length === 0 ? (
              <div className="bg-white p-12 rounded-xl shadow-sm text-center">
                <p className="text-gray-500">No customers yet</p>
              </div>
            ) : (
              customerStats.map((customer) => (
                <div key={customer.email} className="bg-white p-6 rounded-xl shadow-sm">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h4>{customer.name}</h4>
                        {customer.isOwner && (
                          <span className="px-2 py-1 rounded-full text-xs flex items-center gap-1 bg-yellow-50 border border-yellow-200">
                            <Crown className="w-3 h-3 text-yellow-600 fill-yellow-600" />
                            <span className="text-yellow-700 font-medium">Owner</span>
                          </span>
                        )}
                        <span className={`px-3 py-1 rounded-full text-sm flex items-center gap-1 ${getStatusColor(customer.status)}`}>
                          <Award className="w-4 h-4" />
                          {customer.status}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600">{customer.email}</p>
                    </div>
                    <div className="text-right">
                      <div className="flex items-center gap-2 text-blue-600 mb-1">
                        <TrendingUp className="w-5 h-5" />
                        <span className="font-medium">{customer.points} pts</span>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 pt-4 border-t">
                    <div>
                      <p className="text-sm text-gray-600">Total Orders</p>
                      <p className="font-medium text-gray-900">{customer.totalOrders}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Total Spent</p>
                      <p className="font-medium text-gray-900">${customer.totalSpent.toFixed(2)}</p>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </main>
    </div>
  );
}
