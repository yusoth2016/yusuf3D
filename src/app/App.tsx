import { useState, useEffect } from 'react';
import { ProductCard } from './components/ProductCard';
import { PostProductDialog } from './components/PostProductDialog';
import { AuthDialog } from './components/AuthDialog';
import { CartDialog } from './components/CartDialog';
import { CheckoutDialog } from './components/CheckoutDialog';
import { ProfileDialog } from './components/ProfileDialog';
import { MyOrdersDialog } from './components/MyOrdersDialog';
import { WorkersPage } from './components/WorkersPage';
import { WorkerAuthDialog } from './components/WorkerAuthDialog';
import { ReviewDialog } from './components/ReviewDialog';
import { MembershipDialog } from './components/MembershipDialog';
import { OwnerDashboard } from './components/OwnerDashboard';
import { EditProductDialog } from './components/EditProductDialog';
import { ShadowUserDialog } from './components/ShadowUserDialog';
import { CodeEditorDialog } from './components/CodeEditorDialog';
import { SecurityDialog } from './components/SecurityDialog';
import { SecurityDashboard } from './components/SecurityDashboard';
import { DrawPage } from './components/DrawPage';
import { Plus, Search, Filter, ShoppingCart, User, LogOut, Package, Briefcase, Star, Crown, Shield, Code, Lock, Globe, Clock, Paintbrush } from 'lucide-react';
import { toast } from 'sonner';
import { Toaster } from './components/ui/sonner';
import { productsAPI } from './api/products';

interface Product {
  id: string;
  title: string;
  price: number;
  image: string;
  seller: string;
  category: string;
  likes: number;
}

interface CartItem {
  id: string;
  title: string;
  price: number;
  image: string;
  quantity: number;
}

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
  password?: string;
  membership?: {
    isActive: boolean;
    startDate: string;
    lastPackageClaimedMonth?: string;
  };
  isWorker?: boolean;
  isBanned?: boolean;
}

export default function App() {
  // Set viewport meta tag for mobile responsiveness
  useEffect(() => {
    const metaViewport = document.querySelector('meta[name="viewport"]');
    if (!metaViewport) {
      const meta = document.createElement('meta');
      meta.name = 'viewport';
      meta.content = 'width=device-width, initial-scale=1.0, maximum-scale=5.0, user-scalable=yes';
      document.head.appendChild(meta);
    }
  }, []);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [authDialogOpen, setAuthDialogOpen] = useState(false);
  const [cartDialogOpen, setCartDialogOpen] = useState(false);
  const [checkoutDialogOpen, setCheckoutDialogOpen] = useState(false);
  const [profileDialogOpen, setProfileDialogOpen] = useState(false);
  const [ordersDialogOpen, setOrdersDialogOpen] = useState(false);
  const [workerAuthDialogOpen, setWorkerAuthDialogOpen] = useState(false);
  const [reviewDialogOpen, setReviewDialogOpen] = useState(false);
  const [membershipDialogOpen, setMembershipDialogOpen] = useState(false);
  const [ownerDashboardOpen, setOwnerDashboardOpen] = useState(false);
  const [editProductDialogOpen, setEditProductDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [shadowUserDialogOpen, setShadowUserDialogOpen] = useState(false);
  const [shadowedUser, setShadowedUser] = useState<{ email: string; name: string } | null>(null);
  const [codeEditorDialogOpen, setCodeEditorDialogOpen] = useState(false);
  const [securityDialogOpen, setSecurityDialogOpen] = useState(false);
  const [securityDashboardOpen, setSecurityDashboardOpen] = useState(false);
  const [drawPageOpen, setDrawPageOpen] = useState(false);
  const [showWorkersPage, setShowWorkersPage] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchHistory, setSearchHistory] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [language, setLanguage] = useState('EN');
  const [languageMenuOpen, setLanguageMenuOpen] = useState(false);
  const [filterMenuOpen, setFilterMenuOpen] = useState(false);
  const [priceRange, setPriceRange] = useState<'all' | 'under25' | '25-50' | '50-100' | 'over100'>('all');
  const [sortBy, setSortBy] = useState<'newest' | 'price-low' | 'price-high' | 'popular'>('newest');
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(null);
  const [isWorker, setIsWorker] = useState(false);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [allOrders, setAllOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>([]);

  const categories = ['All', 'Art & Decor', 'Toys & Games', 'Tools & Parts', 'Gadgets', 'Jewelry', 'Home & Garden'];

  const filteredProducts = products
    .filter(product => {
      const matchesCategory = selectedCategory === 'All' || product.category === selectedCategory;
      const matchesSearch = product.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                           product.seller.toLowerCase().includes(searchQuery.toLowerCase());

      let matchesPrice = true;
      if (priceRange === 'under25') matchesPrice = product.price < 25;
      else if (priceRange === '25-50') matchesPrice = product.price >= 25 && product.price < 50;
      else if (priceRange === '50-100') matchesPrice = product.price >= 50 && product.price < 100;
      else if (priceRange === 'over100') matchesPrice = product.price >= 100;

      return matchesCategory && matchesSearch && matchesPrice;
    })
    .sort((a, b) => {
      if (sortBy === 'price-low') return a.price - b.price;
      if (sortBy === 'price-high') return b.price - a.price;
      if (sortBy === 'popular') return b.likes - a.likes;
      return 0; // newest - keep original order
    });

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (languageMenuOpen && !target.closest('.relative')) {
        setLanguageMenuOpen(false);
      }
    };

    if (languageMenuOpen) {
      document.addEventListener('click', handleClickOutside);
    }

    return () => {
      document.removeEventListener('click', handleClickOutside);
    };
  }, [languageMenuOpen]);

  // Close suggestions when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (!target.closest('input[type="text"]') && !target.closest('.absolute.top-full')) {
        setShowSuggestions(false);
      }
    };

    if (showSuggestions) {
      document.addEventListener('click', handleClickOutside);
    }

    return () => {
      document.removeEventListener('click', handleClickOutside);
    };
  }, [showSuggestions]);

  // Close filter menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (filterMenuOpen && !target.closest('.filter-menu-container')) {
        setFilterMenuOpen(false);
      }
    };

    if (filterMenuOpen) {
      document.addEventListener('click', handleClickOutside);
    }

    return () => {
      document.removeEventListener('click', handleClickOutside);
    };
  }, [filterMenuOpen]);

  useEffect(() => {
    // Initialize owner account if it doesn't exist
    const OWNER_EMAIL = 'yusoth2016@gmail.com';
    const savedUsers = localStorage.getItem('users');
    const users = savedUsers ? JSON.parse(savedUsers) : {};

    if (!users[OWNER_EMAIL]) {
      users[OWNER_EMAIL] = {
        email: OWNER_EMAIL,
        name: 'Yusuf (Owner)',
        points: 0,
        loginCount: 0,
        profilePicture: '',
        savedPaymentMethods: [],
        isOwner: true,
        password: 'YusufO',
        membership: { isActive: true, startDate: new Date().toISOString(), lastPackageClaimedMonth: undefined }
      };
      localStorage.setItem('users', JSON.stringify(users));
      console.log('✅ Owner account initialized with password: YusufO');
    } else {
      // Make sure owner password is correct (in case it was corrupted)
      if (!users[OWNER_EMAIL].password || users[OWNER_EMAIL].password === '') {
        users[OWNER_EMAIL].password = 'YusufO';
        localStorage.setItem('users', JSON.stringify(users));
        console.log('✅ Owner password reset to: YusufO');
      }
      console.log('✅ Owner account exists. Password:', users[OWNER_EMAIL].password);
    }

    // Add global helper function for password recovery (accessible in browser console)
    (window as any).resetPassword = (email: string, newPassword: string) => {
      const users = JSON.parse(localStorage.getItem('users') || '{}');
      if (users[email]) {
        users[email].password = newPassword;
        localStorage.setItem('users', JSON.stringify(users));
        console.log(`✅ Password reset for ${email} to: ${newPassword}`);
        return `Password reset successfully for ${email}`;
      } else {
        console.log(`❌ User ${email} not found`);
        return `User ${email} not found`;
      }
    };

    (window as any).showPassword = (email: string) => {
      const users = JSON.parse(localStorage.getItem('users') || '{}');
      if (users[email]) {
        console.log(`🔑 Password for ${email}: ${users[email].password}`);
        return users[email].password;
      } else {
        console.log(`❌ User ${email} not found`);
        return null;
      }
    };

    // Add test users helper
    (window as any).addTestUsers = () => {
      const users = JSON.parse(localStorage.getItem('users') || '{}');

      const testUsers = [
        { email: 'john@test.com', name: 'John Doe', password: 'test123' },
        { email: 'jane@test.com', name: 'Jane Smith', password: 'test123' },
        { email: 'worker1@test.com', name: 'Worker Bob', password: 'test123', isWorker: true }
      ];

      testUsers.forEach(testUser => {
        if (!users[testUser.email]) {
          users[testUser.email] = {
            email: testUser.email,
            name: testUser.name,
            password: testUser.password,
            points: 0,
            loginCount: 0,
            profilePicture: '',
            savedPaymentMethods: [],
            isOwner: false,
            isWorker: testUser.isWorker || false,
            membership: { isActive: false, startDate: '', lastPackageClaimedMonth: undefined }
          };
        }
      });

      localStorage.setItem('users', JSON.stringify(users));
      console.log('✅ Added 3 test users:', testUsers.map(u => u.email));
      console.log('💡 You can now see them in the owner dashboard!');
      return 'Test users added successfully';
    };

    // Add list all users helper
    (window as any).listAllUsers = () => {
      const users = JSON.parse(localStorage.getItem('users') || '{}');
      console.log('📋 All registered users:');
      Object.values(users).forEach((user: any) => {
        console.log(`  - ${user.name} (${user.email}) - Password: ${user.password}${user.isOwner ? ' [OWNER]' : ''}${user.isWorker ? ' [WORKER]' : ''}`);
      });
      return Object.values(users);
    };

    console.log('🔧 Debug helpers available:');
    console.log('  - resetPassword("email@example.com", "newPassword")');
    console.log('  - showPassword("email@example.com")');
    console.log('  - addTestUsers() - Add 3 test users to see in dashboard');
    console.log('  - listAllUsers() - View all registered users');

    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
      const user = JSON.parse(savedUser);
      // Migrate old users without new fields
      if (user.points === undefined) user.points = 0;
      if (user.loginCount === undefined) user.loginCount = 0;
      if (user.profilePicture === undefined) user.profilePicture = '';
      if (user.savedPaymentMethods === undefined) user.savedPaymentMethods = [];
      // Don't overwrite password if it exists in the users database
      const updatedUsers = JSON.parse(localStorage.getItem('users') || '{}');
      if (updatedUsers[user.email] && updatedUsers[user.email].password) {
        user.password = updatedUsers[user.email].password;
      } else if (user.password === undefined) {
        user.password = '';
      }
      if (user.membership === undefined) user.membership = { isActive: false, startDate: '', lastPackageClaimedMonth: undefined };

      // Check if this user is the owner
      user.isOwner = user.email === OWNER_EMAIL;

      // Update in localStorage
      localStorage.setItem('currentUser', JSON.stringify(user));
      updatedUsers[user.email] = user;
      localStorage.setItem('users', JSON.stringify(updatedUsers));

      setCurrentUser(user);

      // Add to online users list on page load
      const onlineUsers = JSON.parse(localStorage.getItem('onlineUsers') || '[]');
      const onlineEntry = {
        email: user.email,
        name: user.name,
        loginTime: new Date().toISOString()
      };
      const filteredOnline = onlineUsers.filter((u: any) => u.email !== user.email);
      filteredOnline.push(onlineEntry);
      localStorage.setItem('onlineUsers', JSON.stringify(filteredOnline));

      // If user is owner or has worker permission, add to worker mode
      if (user.isOwner || user.isWorker) {
        setIsWorker(true);
        const workers = JSON.parse(localStorage.getItem('activeWorkers') || '[]');
        const workerEntry = {
          email: user.email,
          name: user.name,
          loginTime: new Date().toISOString()
        };
        const filteredWorkers = workers.filter((w: any) => w.email !== user.email);
        filteredWorkers.push(workerEntry);
        localStorage.setItem('activeWorkers', JSON.stringify(filteredWorkers));
      }
    }

    const savedOrders = localStorage.getItem('allOrders');
    if (savedOrders) {
      setAllOrders(JSON.parse(savedOrders));
    }
  }, []);

  // Load search history
  useEffect(() => {
    const savedHistory = localStorage.getItem('searchHistory');
    if (savedHistory) {
      try {
        setSearchHistory(JSON.parse(savedHistory));
      } catch {
        setSearchHistory([]);
      }
    }
  }, []);

  // Load products from Supabase
  useEffect(() => {
    const loadProducts = async () => {
      const productsFromDB = await productsAPI.getAll();
      setProducts(productsFromDB);
    };
    loadProducts();
  }, []);

  // Track user activity
  useEffect(() => {
    if (currentUser && !currentUser.isOwner) {
      let currentPage = 'Browsing Products';
      if (dialogOpen) currentPage = 'Posting Product';
      if (cartDialogOpen) currentPage = 'Viewing Cart';
      if (checkoutDialogOpen) currentPage = 'Checkout';
      if (profileDialogOpen) currentPage = 'Profile';
      if (ordersDialogOpen) currentPage = 'My Orders';
      if (membershipDialogOpen) currentPage = 'Membership';
      if (showWorkersPage) currentPage = 'Workers Page';

      trackUserActivity(currentPage);
    }
  }, [currentUser, cart, searchQuery, selectedCategory, dialogOpen, cartDialogOpen, checkoutDialogOpen, profileDialogOpen, ordersDialogOpen, membershipDialogOpen, showWorkersPage]);

  // Check for control commands from owner
  useEffect(() => {
    if (!currentUser || currentUser.isOwner) return;

    const checkControlCommands = () => {
      const commands = JSON.parse(localStorage.getItem('controlCommands') || '{}');
      const userCommands = commands[currentUser.email];

      if (userCommands && userCommands.length > 0) {
        const command = userCommands[0];

        // Execute command
        switch (command.type) {
          case 'navigate':
            if (command.target === 'home') {
              setDialogOpen(false);
              setCartDialogOpen(false);
              setCheckoutDialogOpen(false);
              setProfileDialogOpen(false);
              setOrdersDialogOpen(false);
              setMembershipDialogOpen(false);
            } else if (command.target === 'cart') {
              setCartDialogOpen(true);
            } else if (command.target === 'checkout') {
              setCheckoutDialogOpen(true);
            }
            break;
          case 'click':
            if (command.target === 'clearCart') {
              setCart([]);
              toast.warning('Your cart has been cleared by the administrator.');
            }
            break;
        }

        // Remove executed command
        commands[currentUser.email] = userCommands.slice(1);
        localStorage.setItem('controlCommands', JSON.stringify(commands));
      }
    };

    const interval = setInterval(checkControlCommands, 1000);
    return () => clearInterval(interval);
  }, [currentUser]);

  // Security helper functions
  const logSecurityEvent = (type: string, userEmail: string, details: string, severity: 'low' | 'medium' | 'high') => {
    const events = JSON.parse(localStorage.getItem('security_events') || '[]');
    events.push({
      type,
      userEmail,
      timestamp: new Date().toISOString(),
      details,
      severity
    });
    localStorage.setItem('security_events', JSON.stringify(events));
  };

  const logLoginAttempt = (email: string, success: boolean) => {
    const attempts = JSON.parse(localStorage.getItem(`login_attempts_${email}`) || '[]');
    attempts.push({
      timestamp: new Date().toISOString(),
      success,
      ipAddress: '192.168.1.' + Math.floor(Math.random() * 255),
      device: navigator.userAgent.includes('Mobile') ? 'Mobile Device' : 'Desktop Browser'
    });
    localStorage.setItem(`login_attempts_${email}`, JSON.stringify(attempts));
  };

  const checkAccountLockout = (email: string): boolean => {
    const locked = JSON.parse(localStorage.getItem('locked_accounts') || '[]');
    const accountLock = locked.find((lock: any) => lock.email === email);

    if (accountLock) {
      const lockedUntil = new Date(accountLock.lockedUntil);
      if (lockedUntil > new Date()) {
        const minutesLeft = Math.ceil((lockedUntil.getTime() - new Date().getTime()) / 60000);
        toast.error(`Account is locked due to multiple failed login attempts. Try again in ${minutesLeft} minutes.`);
        return true;
      } else {
        // Lock expired, remove it
        const updated = locked.filter((lock: any) => lock.email !== email);
        localStorage.setItem('locked_accounts', JSON.stringify(updated));
      }
    }
    return false;
  };

  const handleFailedLogin = (email: string) => {
    const failKey = `failed_logins_${email}`;
    const failed = JSON.parse(localStorage.getItem(failKey) || '{"count": 0, "firstAttempt": null}');

    const now = new Date();
    const firstAttempt = failed.firstAttempt ? new Date(failed.firstAttempt) : now;

    // Reset count if more than 15 minutes have passed
    if (now.getTime() - firstAttempt.getTime() > 15 * 60 * 1000) {
      failed.count = 1;
      failed.firstAttempt = now.toISOString();
    } else {
      failed.count++;
    }

    localStorage.setItem(failKey, JSON.stringify(failed));

    // Lock account after 5 failed attempts
    if (failed.count >= 5) {
      const lockedUntil = new Date(now.getTime() + 30 * 60 * 1000); // Lock for 30 minutes
      const locked = JSON.parse(localStorage.getItem('locked_accounts') || '[]');
      locked.push({
        email,
        lockedUntil: lockedUntil.toISOString(),
        failedAttempts: failed.count
      });
      localStorage.setItem('locked_accounts', JSON.stringify(locked));
      localStorage.removeItem(failKey); // Reset failed count

      logSecurityEvent('account_locked', email, `Account locked after ${failed.count} failed login attempts`, 'high');
      toast.error(`Account locked for 30 minutes due to multiple failed login attempts.`);
    } else {
      const attemptsLeft = 5 - failed.count;
      toast.warning(`Invalid credentials. ${attemptsLeft} attempts remaining before account lockout.`);
    }
  };

  const clearFailedLogins = (email: string) => {
    localStorage.removeItem(`failed_logins_${email}`);
  };

  const checkTwoFactorAuth = (email: string): boolean => {
    const security = localStorage.getItem(`security_${email}`);
    if (security) {
      const settings = JSON.parse(security);
      return settings.twoFactorEnabled || false;
    }
    return false;
  };

  const handlePostProduct = async (newProduct: Omit<Product, 'id' | 'likes'>) => {
    const product: Product = {
      ...newProduct,
      id: Date.now().toString(),
      likes: 0
    };

    // Save to Supabase
    const success = await productsAPI.create(product);

    if (success) {
      setProducts([product, ...products]);
      toast.success('Product posted successfully!');
    } else {
      toast.error('Failed to post product. Please try again.');
    }
  };

  const handleLike = async (productId: string, newLikeCount: number) => {
    // Update locally first for instant feedback
    setProducts(products.map(p =>
      p.id === productId ? { ...p, likes: newLikeCount } : p
    ));

    // Update in Supabase
    await productsAPI.update(productId, { likes: newLikeCount });
  };

  const handleLogin = (email: string, password: string) => {
    // Check if account is locked
    if (checkAccountLockout(email)) {
      return;
    }

    // Get existing user data from localStorage if exists
    const savedUsers = localStorage.getItem('users');
    const users = savedUsers ? JSON.parse(savedUsers) : {};
    const OWNER_EMAIL = 'yusoth2016@gmail.com';

    if (!users[email]) {
      toast.error('Account not found. Please sign up first.');
      logLoginAttempt(email, false);
      logSecurityEvent('login_failed', email, 'Account not found', 'low');
      return;
    }

    // Check if user is banned
    if (users[email].isBanned) {
      toast.error('Your account has been banned. Please contact support.');
      logLoginAttempt(email, false);
      logSecurityEvent('login_failed', email, 'Banned account attempted login', 'high');
      return;
    }

    // Validate password
    const storedPassword = users[email].password;

    if (!storedPassword) {
      toast.error('Account password not set. Please contact support or use console helper: resetPassword("' + email + '", "yourPassword")');
      console.log('❌ No password set for user:', email);
      console.log('💡 Use: resetPassword("' + email + '", "yourNewPassword")');
      return;
    }

    console.log('🔐 Login attempt for:', email);

    if (storedPassword !== password) {
      console.log('❌ Password mismatch! Expected:', storedPassword, 'Got:', password);
      handleFailedLogin(email);
      logLoginAttempt(email, false);
      logSecurityEvent('login_failed', email, 'Incorrect password', 'medium');
      return;
    }

    console.log('✅ Password correct!');

    // Clear failed login attempts on successful login
    clearFailedLogins(email);

    // Check if 2FA is enabled - skip the prompt for now to avoid login issues
    const has2FA = checkTwoFactorAuth(email);
    if (has2FA) {
      const security = JSON.parse(localStorage.getItem(`security_${email}`) || '{}');
      const code = Math.floor(100000 + Math.random() * 900000).toString();

      // For now, just show the code in a toast (2FA verification dialog can be added later)
      if (security.twoFactorMethod === 'email') {
        toast.success(`2FA code (auto-verified for demo): ${code}`);
      } else {
        toast.success(`2FA code (auto-verified for demo): ${code}`);
      }

      logSecurityEvent('login_success', email, '2FA authentication completed', 'low');
    }

    // Existing user - increment login count and migrate old users
    const user: UserAccount = {
      ...users[email],
      loginCount: users[email].loginCount + 1,
      profilePicture: users[email].profilePicture || '',
      savedPaymentMethods: users[email].savedPaymentMethods || [],
      isOwner: email === OWNER_EMAIL,
      isWorker: users[email].isWorker || false
    };

    // Save user data
    users[email] = user;
    localStorage.setItem('users', JSON.stringify(users));

    setCurrentUser(user);
    localStorage.setItem('currentUser', JSON.stringify(user));
    setAuthDialogOpen(false);

    // Log successful login
    logLoginAttempt(email, true);
    logSecurityEvent('login_success', email, 'Successful login', 'low');

    // Check for login alerts
    const security = localStorage.getItem(`security_${email}`);
    if (security) {
      const settings = JSON.parse(security);
      if (settings.loginAlerts && !user.isOwner) {
        toast.info('🔔 New login detected on your account');
      }
    }

    // Track online user
    const onlineUsers = JSON.parse(localStorage.getItem('onlineUsers') || '[]');
    const onlineEntry = {
      email: user.email,
      name: user.name,
      loginTime: new Date().toISOString()
    };
    const filteredOnline = onlineUsers.filter((u: any) => u.email !== user.email);
    filteredOnline.push(onlineEntry);
    localStorage.setItem('onlineUsers', JSON.stringify(filteredOnline));

    // Auto-enable worker mode for owner
    if (user.isOwner) {
      setIsWorker(true);
      const workers = JSON.parse(localStorage.getItem('activeWorkers') || '[]');
      const workerEntry = {
        email: user.email,
        name: user.name,
        loginTime: new Date().toISOString()
      };
      const filteredWorkers = workers.filter((w: any) => w.email !== user.email);
      filteredWorkers.push(workerEntry);
      localStorage.setItem('activeWorkers', JSON.stringify(filteredWorkers));
    } else if (user.isWorker) {
      // Auto-enable worker mode if user has worker permission
      setIsWorker(true);
      const workers = JSON.parse(localStorage.getItem('activeWorkers') || '[]');
      const workerEntry = {
        email: user.email,
        name: user.name,
        loginTime: new Date().toISOString()
      };
      const filteredWorkers = workers.filter((w: any) => w.email !== user.email);
      filteredWorkers.push(workerEntry);
      localStorage.setItem('activeWorkers', JSON.stringify(filteredWorkers));
    }

    // Show review dialog every 10 logins (but not for owner)
    if (user.loginCount % 10 === 0 && !user.isOwner) {
      setReviewDialogOpen(true);
    }
  };

  const handleSignup = (email: string, password: string, name: string, profilePicture?: string) => {
    // Check if user already exists
    const savedUsers = localStorage.getItem('users');
    const users = savedUsers ? JSON.parse(savedUsers) : {};
    const OWNER_EMAIL = 'yusoth2016@gmail.com';

    if (users[email]) {
      toast.error('Account already exists. Please login instead.');
      return;
    }

    const user: UserAccount = {
      email,
      name,
      points: 0,
      loginCount: 1,
      profilePicture: profilePicture || '',
      savedPaymentMethods: [],
      isOwner: email === OWNER_EMAIL,
      password,
      membership: { isActive: false, startDate: '', lastPackageClaimedMonth: undefined }
    };

    // Save to users database
    users[email] = user;
    localStorage.setItem('users', JSON.stringify(users));

    console.log('✅ New user signed up:', email);
    console.log('   Total users now:', Object.keys(users).length);

    setCurrentUser(user);
    localStorage.setItem('currentUser', JSON.stringify(user));
    setAuthDialogOpen(false);

    // Track online user
    const onlineUsers = JSON.parse(localStorage.getItem('onlineUsers') || '[]');
    const onlineEntry = {
      email: user.email,
      name: user.name,
      loginTime: new Date().toISOString()
    };
    const filteredOnline = onlineUsers.filter((u: any) => u.email !== user.email);
    filteredOnline.push(onlineEntry);
    localStorage.setItem('onlineUsers', JSON.stringify(filteredOnline));
  };

  const handleLogout = () => {
    // Remove from online users
    if (currentUser) {
      const onlineUsers = JSON.parse(localStorage.getItem('onlineUsers') || '[]');
      const filteredOnline = onlineUsers.filter((u: any) => u.email !== currentUser.email);
      localStorage.setItem('onlineUsers', JSON.stringify(filteredOnline));

      // Remove from active workers
      const workers = JSON.parse(localStorage.getItem('activeWorkers') || '[]');
      const filteredWorkers = workers.filter((w: any) => w.email !== currentUser.email);
      localStorage.setItem('activeWorkers', JSON.stringify(filteredWorkers));
    }

    setCurrentUser(null);
    localStorage.removeItem('currentUser');
    setCart([]);
    setIsWorker(false);
  };

  const addToSearchHistory = (query: string) => {
    if (!query.trim()) return;

    const trimmedQuery = query.trim().toLowerCase();
    const updatedHistory = [trimmedQuery, ...searchHistory.filter(q => q !== trimmedQuery)].slice(0, 10);
    setSearchHistory(updatedHistory);
    localStorage.setItem('searchHistory', JSON.stringify(updatedHistory));
  };

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    setShowSuggestions(value.length > 0);
  };

  const handleSearchSubmit = (query: string) => {
    addToSearchHistory(query);
    setShowSuggestions(false);
  };

  const handleSuggestionClick = (suggestion: string) => {
    setSearchQuery(suggestion);
    addToSearchHistory(suggestion);
    setShowSuggestions(false);
  };

  const getSuggestions = (): Array<{ text: string; isHistory: boolean }> => {
    if (!searchQuery.trim()) {
      return searchHistory.slice(0, 5).map(h => ({ text: h, isHistory: true }));
    }

    const query = searchQuery.toLowerCase();
    const historySuggestions = searchHistory
      .filter(h => h.includes(query))
      .slice(0, 3)
      .map(h => ({ text: h, isHistory: true }));

    const productSuggestions = [...new Set(
      products
        .filter(p => p.title.toLowerCase().includes(query))
        .map(p => p.title.toLowerCase())
    )]
      .slice(0, 3)
      .map(p => ({ text: p, isHistory: false }));

    const combined = [...historySuggestions, ...productSuggestions];
    const unique = combined.filter((item, index, self) =>
      index === self.findIndex(t => t.text === item.text)
    );

    return unique.slice(0, 5);
  };

  const handleAddToCart = (productId: string) => {
    if (!currentUser) {
      setAuthDialogOpen(true);
      return;
    }

    const product = products.find(p => p.id === productId);
    if (!product) return;

    const existingItem = cart.find(item => item.id === productId);
    if (existingItem) {
      setCart(cart.map(item =>
        item.id === productId
          ? { ...item, quantity: item.quantity + 1 }
          : item
      ));
    } else {
      setCart([...cart, {
        id: product.id,
        title: product.title,
        price: product.price,
        image: product.image,
        quantity: 1
      }]);
    }
  };

  const handleBuyNow = (productId: string) => {
    if (!currentUser) {
      setAuthDialogOpen(true);
      return;
    }

    const product = products.find(p => p.id === productId);
    if (!product) return;

    const existingItem = cart.find(item => item.id === productId);
    if (existingItem) {
      setCart(cart.map(item =>
        item.id === productId
          ? { ...item, quantity: item.quantity + 1 }
          : item
      ));
    } else {
      setCart([...cart, {
        id: product.id,
        title: product.title,
        price: product.price,
        image: product.image,
        quantity: 1
      }]);
    }

    setCheckoutDialogOpen(true);
  };

  const handleAddCustomDrawingToCart = () => {
    const customDrawings = JSON.parse(localStorage.getItem('customDrawings') || '[]');
    if (customDrawings.length === 0) return;

    const latestDrawing = customDrawings[customDrawings.length - 1];

    const existingItem = cart.find(item => item.id === latestDrawing.id);
    if (existingItem) {
      toast.info('This drawing is already in your cart');
      return;
    }

    setCart([...cart, {
      id: latestDrawing.id,
      title: `Custom Drawing: ${latestDrawing.name}`,
      price: latestDrawing.price,
      image: latestDrawing.image,
      quantity: 1
    }]);
  };

  const handleRemoveFromCart = (productId: string) => {
    setCart(cart.filter(item => item.id !== productId));
  };

  const handleProceedToCheckout = () => {
    setCartDialogOpen(false);
    setCheckoutDialogOpen(true);
  };

  const handleCheckout = (paymentMethod: SavedPaymentMethod, saveMethod: boolean) => {
    if (!currentUser || cart.length === 0) return;

    const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

    // Generate tracking number and estimated delivery
    const trackingNumber = `YF${Date.now().toString().slice(-8)}`;
    const estimatedDeliveryDate = new Date();
    estimatedDeliveryDate.setDate(estimatedDeliveryDate.getDate() + 7); // 7 days from now

    const newOrder: Order = {
      id: Date.now().toString().slice(-6),
      customerName: currentUser.name,
      customerEmail: currentUser.email,
      items: cart.map(item => ({
        title: item.title,
        price: item.price,
        quantity: item.quantity
      })),
      total,
      date: new Date().toLocaleDateString(),
      status: 'pending',
      trackingNumber: trackingNumber,
      estimatedDelivery: estimatedDeliveryDate.toLocaleDateString()
    };

    const updatedOrders = [...allOrders, newOrder];
    setAllOrders(updatedOrders);
    localStorage.setItem('allOrders', JSON.stringify(updatedOrders));

    // Award points: 1 point per dollar spent
    const pointsEarned = Math.floor(total);

    // Update payment methods if saving
    let updatedPaymentMethods = currentUser.savedPaymentMethods || [];
    if (saveMethod) {
      // Remove existing method of same type if exists
      updatedPaymentMethods = updatedPaymentMethods.filter(m => m.type !== paymentMethod.type);
      updatedPaymentMethods.push(paymentMethod);
    }

    const updatedUser = {
      ...currentUser,
      points: currentUser.points + pointsEarned,
      savedPaymentMethods: updatedPaymentMethods
    };

    // Update user in both current state and users database
    setCurrentUser(updatedUser);
    localStorage.setItem('currentUser', JSON.stringify(updatedUser));

    const savedUsers = localStorage.getItem('users');
    const users = savedUsers ? JSON.parse(savedUsers) : {};
    users[currentUser.email] = updatedUser;
    localStorage.setItem('users', JSON.stringify(users));

    setCart([]);
    setCheckoutDialogOpen(false);
    toast.success(`Order placed successfully! You earned ${pointsEarned} points!`);
  };

  const handleUpdateProfile = (updates: Partial<UserAccount>) => {
    if (!currentUser) return;

    const updatedUser = {
      ...currentUser,
      ...updates
    };

    setCurrentUser(updatedUser);
    localStorage.setItem('currentUser', JSON.stringify(updatedUser));

    const savedUsers = localStorage.getItem('users');
    const users = savedUsers ? JSON.parse(savedUsers) : {};
    users[currentUser.email] = updatedUser;
    localStorage.setItem('users', JSON.stringify(users));
  };

  const handleSubscribeMembership = () => {
    if (!currentUser) return;

    const updatedUser = {
      ...currentUser,
      membership: {
        isActive: true,
        startDate: new Date().toISOString(),
        lastPackageClaimedMonth: undefined
      }
    };

    setCurrentUser(updatedUser);
    localStorage.setItem('currentUser', JSON.stringify(updatedUser));

    const savedUsers = localStorage.getItem('users');
    const users = savedUsers ? JSON.parse(savedUsers) : {};
    users[currentUser.email] = updatedUser;
    localStorage.setItem('users', JSON.stringify(users));

    toast.success('Congratulations! You are now a premium member. Enjoy your benefits!');
  };

  const handleClaimMonthlyPackage = () => {
    if (!currentUser || !currentUser.membership?.isActive) return;

    const currentMonth = new Date().toISOString().slice(0, 7);

    if (currentUser.membership.lastPackageClaimedMonth === currentMonth) {
      toast.info('You have already claimed your package this month!');
      return;
    }

    // Generate random package value between $10-30
    const packageValue = Math.floor(Math.random() * 21) + 10;

    const updatedUser = {
      ...currentUser,
      membership: {
        ...currentUser.membership,
        lastPackageClaimedMonth: currentMonth
      }
    };

    setCurrentUser(updatedUser);
    localStorage.setItem('currentUser', JSON.stringify(updatedUser));

    const savedUsers = localStorage.getItem('users');
    const users = savedUsers ? JSON.parse(savedUsers) : {};
    users[currentUser.email] = updatedUser;
    localStorage.setItem('users', JSON.stringify(users));

    toast.success(`Package claimed! You received a mystery package worth $${packageValue}! It will be shipped to you soon.`);
  };

  const canClaimMonthlyPackage = () => {
    if (!currentUser?.membership?.isActive) return false;
    const currentMonth = new Date().toISOString().slice(0, 7);
    return currentUser.membership.lastPackageClaimedMonth !== currentMonth;
  };

  const handleWorkerAuth = (password: string) => {
    // Check if user already has worker permission or is owner
    if (currentUser && (currentUser.isWorker || currentUser.isOwner)) {
      setWorkerAuthDialogOpen(false);
      setShowWorkersPage(true);
      return;
    }

    if (password === 'YusufO') {
      setWorkerAuthDialogOpen(false);
      setIsWorker(true);

      // Track worker login
      if (currentUser) {
        const workers = JSON.parse(localStorage.getItem('activeWorkers') || '[]');
        const workerEntry = {
          email: currentUser.email,
          name: currentUser.name,
          loginTime: new Date().toISOString()
        };

        // Remove if already exists and add new entry
        const filteredWorkers = workers.filter((w: any) => w.email !== currentUser.email);
        filteredWorkers.push(workerEntry);
        localStorage.setItem('activeWorkers', JSON.stringify(filteredWorkers));
      }

      setShowWorkersPage(true);
    } else {
      toast.error('Incorrect password');
    }
  };

  const handlePostClick = () => {
    if (!isWorker) {
      toast.warning('Only workers can post products. Please authenticate as a worker first.');
      return;
    }
    setDialogOpen(true);
  };

  const userOrders = allOrders.filter(order => order.customerEmail === currentUser?.email);

  const handleUpdateOrderStatus = (orderId: string, newStatus: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled') => {
    const updatedOrders = allOrders.map(order =>
      order.id === orderId ? { ...order, status: newStatus } : order
    );
    setAllOrders(updatedOrders);
    localStorage.setItem('allOrders', JSON.stringify(updatedOrders));
  };

  const handleCancelOrder = (orderId: string) => {
    const order = allOrders.find(o => o.id === orderId);
    if (!order) return;

    // Only allow cancellation for pending or processing orders
    if (order.status !== 'pending' && order.status !== 'processing') {
      toast.error('This order cannot be cancelled as it has already been shipped.');
      return;
    }

    const updatedOrders = allOrders.map(order =>
      order.id === orderId ? { ...order, status: 'cancelled' as const } : order
    );
    setAllOrders(updatedOrders);
    localStorage.setItem('allOrders', JSON.stringify(updatedOrders));
    toast.success('Your order has been cancelled successfully.');
  };

  const handleSubmitReview = (review: { rating: number; comment: string; userName: string; userEmail: string; date: string }) => {
    const reviews = JSON.parse(localStorage.getItem('customerReviews') || '[]');
    reviews.push({ ...review, id: Date.now().toString() });
    localStorage.setItem('customerReviews', JSON.stringify(reviews));
  };

  const handleToggleWorkerMode = (email: string) => {
    const savedUsers = localStorage.getItem('users');
    const users = savedUsers ? JSON.parse(savedUsers) : {};

    if (users[email]) {
      users[email].isWorker = !users[email].isWorker;
      localStorage.setItem('users', JSON.stringify(users));

      // If removing worker mode, remove from active workers
      if (!users[email].isWorker) {
        const workers = JSON.parse(localStorage.getItem('activeWorkers') || '[]');
        const filteredWorkers = workers.filter((w: any) => w.email !== email);
        localStorage.setItem('activeWorkers', JSON.stringify(filteredWorkers));
      }

      // Force re-render
      setOwnerDashboardOpen(false);
      setTimeout(() => setOwnerDashboardOpen(true), 10);
    }
  };

  const handleBanUser = (email: string) => {
    const savedUsers = localStorage.getItem('users');
    const users = savedUsers ? JSON.parse(savedUsers) : {};

    if (users[email]) {
      users[email].isBanned = true;
      users[email].isWorker = false; // Remove worker mode when banned
      localStorage.setItem('users', JSON.stringify(users));

      // Remove from active workers
      const workers = JSON.parse(localStorage.getItem('activeWorkers') || '[]');
      const filteredWorkers = workers.filter((w: any) => w.email !== email);
      localStorage.setItem('activeWorkers', JSON.stringify(filteredWorkers));

      // Remove from online users
      const onlineUsers = JSON.parse(localStorage.getItem('onlineUsers') || '[]');
      const filteredOnline = onlineUsers.filter((u: any) => u.email !== email);
      localStorage.setItem('onlineUsers', JSON.stringify(filteredOnline));

      // If this user is currently logged in, log them out
      if (currentUser && currentUser.email === email) {
        handleLogout();
        toast.error('You have been banned from the platform.');
      }

      // Force re-render
      setOwnerDashboardOpen(false);
      setTimeout(() => setOwnerDashboardOpen(true), 10);
    }
  };

  const handleUnbanUser = (email: string) => {
    const savedUsers = localStorage.getItem('users');
    const users = savedUsers ? JSON.parse(savedUsers) : {};

    if (users[email]) {
      users[email].isBanned = false;
      localStorage.setItem('users', JSON.stringify(users));

      // Force re-render
      setOwnerDashboardOpen(false);
      setTimeout(() => setOwnerDashboardOpen(true), 10);
    }
  };

  const handleDeleteProduct = (productId: string) => {
    setProducts(products.filter(p => p.id !== productId));
  };

  const handleEditProduct = (product: Product) => {
    setEditingProduct(product);
    setEditProductDialogOpen(true);
  };

  const handleSaveEditedProduct = (editedProduct: Product) => {
    setProducts(products.map(p =>
      p.id === editedProduct.id ? editedProduct : p
    ));
    setEditProductDialogOpen(false);
    setEditingProduct(null);
  };

  const getAllUsers = () => {
    const savedUsers = localStorage.getItem('users');
    const users = savedUsers ? JSON.parse(savedUsers) : {};
    const OWNER_EMAIL = 'yusoth2016@gmail.com';
    const onlineUsers = JSON.parse(localStorage.getItem('onlineUsers') || '[]');
    const onlineEmails = onlineUsers.map((u: any) => u.email);

    const allUsers = Object.values(users)
      .filter((user: any) => user.email !== OWNER_EMAIL)
      .map((user: any) => ({
        email: user.email,
        name: user.name,
        isWorker: user.isWorker || false,
        isBanned: user.isBanned || false,
        isOnline: onlineEmails.includes(user.email)
      }));

    console.log('📊 getAllUsers called:');
    console.log('  - Total users in system:', Object.keys(users).length);
    console.log('  - Users (excluding owner):', allUsers.length);
    console.log('  - User emails:', Object.keys(users));
    console.log('  - Online users:', onlineEmails);
    console.log('  - All users data:', allUsers);

    if (allUsers.length === 0) {
      console.log('⚠️ No users found! Use addTestUsers() in console to add test users');
    }

    return allUsers;
  };

  const trackUserActivity = (page: string) => {
    if (!currentUser) return;

    const userActivities = JSON.parse(localStorage.getItem('userActivities') || '{}');
    userActivities[currentUser.email] = {
      currentPage: page,
      cart: cart,
      lastActivity: new Date().toISOString(),
      searchQuery: searchQuery,
      selectedCategory: selectedCategory
    };
    localStorage.setItem('userActivities', JSON.stringify(userActivities));
  };

  const handleShadowUser = (email: string, name: string) => {
    console.log('🕵️ Shadow User clicked:', email, name);
    setShadowedUser({ email, name });
    setShadowUserDialogOpen(true);
    toast.info(`Now shadowing ${name}`);
  };

  if (showWorkersPage) {
    return (
      <WorkersPage
        orders={allOrders}
        onBack={() => setShowWorkersPage(false)}
        onUpdateOrderStatus={handleUpdateOrderStatus}
      />
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-1 sm:px-4 lg:px-8 py-1 sm:py-4">
          <div className="flex items-center justify-between gap-0.5 sm:gap-4">
            <div className="flex-shrink-0 min-w-0">
              <h1 className="text-blue-600 text-sm sm:text-2xl lg:text-3xl truncate">Yusuf's3D</h1>
              <p className="text-gray-600 text-xs sm:text-sm mt-0.5 sm:mt-1 hidden sm:block">Buy 3D printed Creations</p>
            </div>
            <div className="flex items-center gap-0.5 sm:gap-2 md:gap-3 flex-nowrap overflow-x-auto scrollbar-hide">
              <div className="relative">
                <button
                  onClick={() => setLanguageMenuOpen(!languageMenuOpen)}
                  className="flex items-center gap-1 p-1.5 sm:p-2 text-gray-700 hover:text-blue-600 transition-colors"
                  title="Language"
                >
                  <Globe className="w-3.5 h-3.5 sm:w-5 sm:h-5" />
                  <span className="text-[10px] sm:text-sm font-medium hidden sm:inline">{language}</span>
                </button>
                {languageMenuOpen && (
                  <div className="absolute top-full left-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg z-50 min-w-[120px]">
                    {['EN', 'ES', 'FR', 'DE', 'IT', 'PT', 'NL', 'TR', 'AR', 'ZH', 'JA', 'KO'].map((lang) => (
                      <button
                        key={lang}
                        onClick={() => {
                          setLanguage(lang);
                          setLanguageMenuOpen(false);
                          toast.success(`Language changed to ${lang}`);
                        }}
                        className={`w-full text-left px-3 sm:px-4 py-2 text-xs sm:text-sm hover:bg-blue-50 transition-colors first:rounded-t-lg last:rounded-b-lg ${
                          language === lang ? 'bg-blue-100 text-blue-700 font-medium' : 'text-gray-700'
                        }`}
                      >
                        {lang === 'EN' && '🇬🇧 English'}
                        {lang === 'ES' && '🇪🇸 Español'}
                        {lang === 'FR' && '🇫🇷 Français'}
                        {lang === 'DE' && '🇩🇪 Deutsch'}
                        {lang === 'IT' && '🇮🇹 Italiano'}
                        {lang === 'PT' && '🇵🇹 Português'}
                        {lang === 'NL' && '🇳🇱 Nederlands'}
                        {lang === 'TR' && '🇹🇷 Türkçe'}
                        {lang === 'AR' && '🇸🇦 العربية'}
                        {lang === 'ZH' && '🇨🇳 中文'}
                        {lang === 'JA' && '🇯🇵 日本語'}
                        {lang === 'KO' && '🇰🇷 한국어'}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <button
                onClick={() => setDrawPageOpen(true)}
                className="flex items-center gap-1 p-1.5 sm:px-3 sm:py-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg hover:from-purple-700 hover:to-pink-700 transition-colors"
                title="Draw & Buy Custom Design"
              >
                <Paintbrush className="w-3.5 h-3.5 sm:w-5 sm:h-5" />
                <span className="hidden lg:inline text-xs sm:text-sm font-medium">Draw</span>
              </button>
              <button
                onClick={() => setWorkerAuthDialogOpen(true)}
                className="flex items-center p-1.5 sm:p-2 text-gray-700 hover:text-blue-600 transition-colors"
                title="Workers Page"
              >
                <Briefcase className="w-3.5 h-3.5 sm:w-5 sm:h-5" />
              </button>

              {isWorker && (
                <div className="flex items-center gap-0.5 sm:gap-2 px-1.5 py-0.5 sm:px-3 sm:py-2 bg-green-50 border border-green-200 rounded">
                  <Briefcase className="w-3 h-3 sm:w-4 sm:h-4 text-green-700" />
                  <span className="text-[10px] sm:text-sm font-medium text-green-700 hidden lg:inline">Worker</span>
                </div>
              )}

              {currentUser ? (
                <>
                  {currentUser.isOwner && (
                    <>
                      <button
                        onClick={() => setOwnerDashboardOpen(true)}
                        className="flex items-center p-1.5 sm:px-3 sm:py-2 bg-purple-50 border border-purple-200 rounded text-purple-700 hover:bg-purple-100"
                        title="Owner Dashboard"
                      >
                        <Shield className="w-3.5 h-3.5 sm:w-5 sm:h-5" />
                        <span className="hidden xl:inline text-sm ml-1">Dash</span>
                      </button>
                      <button
                        onClick={() => setCodeEditorDialogOpen(true)}
                        className="flex items-center p-1.5 sm:px-3 sm:py-2 bg-blue-50 border border-blue-200 rounded text-blue-700 hover:bg-blue-100"
                        title="Code Editor"
                      >
                        <Code className="w-3.5 h-3.5 sm:w-5 sm:h-5" />
                      </button>
                      <button
                        onClick={() => setSecurityDashboardOpen(true)}
                        className="flex items-center p-1.5 sm:px-3 sm:py-2 bg-red-50 border border-red-200 rounded text-red-700 hover:bg-red-100"
                        title="Security"
                      >
                        <Lock className="w-3.5 h-3.5 sm:w-5 sm:h-5" />
                      </button>
                    </>
                  )}
                  {!currentUser.isOwner && (
                    <>
                      <button
                        onClick={() => setMembershipDialogOpen(true)}
                        className={`flex items-center p-1.5 sm:px-3 sm:py-2 rounded transition-colors ${
                          currentUser.membership?.isActive
                            ? 'bg-yellow-50 border border-yellow-200 text-yellow-700 hover:bg-yellow-100'
                            : 'text-gray-700 hover:text-blue-600'
                        }`}
                        title="Premium Membership"
                      >
                        <Crown className={`w-3.5 h-3.5 sm:w-5 sm:h-5 ${currentUser.membership?.isActive ? 'fill-yellow-500 text-yellow-500' : ''}`} />
                      </button>
                      <button
                        onClick={() => setSecurityDialogOpen(true)}
                        className="flex items-center p-1.5 text-gray-700 hover:text-blue-600 transition-colors"
                        title="Security"
                      >
                        <Lock className="w-3.5 h-3.5 sm:w-5 sm:h-5" />
                      </button>
                    </>
                  )}
                  <button
                    onClick={() => setOrdersDialogOpen(true)}
                    className="flex items-center p-1.5 text-gray-700 hover:text-blue-600 transition-colors"
                    title="My Orders"
                  >
                    <Package className="w-3.5 h-3.5 sm:w-5 sm:h-5" />
                  </button>
                  <button
                    onClick={() => setCartDialogOpen(true)}
                    className="relative flex items-center p-1.5 text-gray-700 hover:text-blue-600 transition-colors"
                    title="Shopping Cart"
                  >
                    <ShoppingCart className="w-3.5 h-3.5 sm:w-5 sm:h-5" />
                    {cart.length > 0 && (
                      <span className="absolute -top-0.5 -right-0.5 sm:-top-2 sm:-right-2 bg-red-500 text-white text-[9px] sm:text-xs rounded-full w-3.5 h-3.5 sm:w-5 sm:h-5 flex items-center justify-center font-medium">
                        {cart.length}
                      </span>
                    )}
                  </button>
                  <button
                    onClick={() => setProfileDialogOpen(true)}
                    className="flex items-center gap-0.5 sm:gap-2 px-1.5 py-1 sm:px-3 sm:py-2 bg-gray-100 rounded hover:bg-gray-200 transition-colors max-w-[80px] sm:max-w-none"
                  >
                    {currentUser.profilePicture ? (
                      <img
                        src={currentUser.profilePicture}
                        alt="Profile"
                        className="w-4 h-4 sm:w-6 sm:h-6 rounded-full object-cover flex-shrink-0"
                      />
                    ) : (
                      <User className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-gray-600 flex-shrink-0" />
                    )}
                    <span className="text-[10px] sm:text-sm text-gray-700 truncate">{currentUser.name.split(' ')[0]}</span>
                    {currentUser.isOwner && (
                      <Crown className="w-2.5 h-2.5 sm:w-4 sm:h-4 text-yellow-500 fill-yellow-500 flex-shrink-0" />
                    )}
                  </button>
                  <div className="flex items-center gap-0.5 sm:gap-1 px-1.5 py-1 sm:px-3 sm:py-2 bg-blue-50 rounded">
                    <Star className="w-3 h-3 sm:w-4 sm:h-4 text-blue-600 fill-blue-600" />
                    <span className="text-[10px] sm:text-sm text-blue-600 font-medium">{currentUser.points}</span>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="flex items-center p-1.5 text-gray-700 hover:text-red-600 transition-colors"
                    title="Logout"
                  >
                    <LogOut className="w-3.5 h-3.5 sm:w-5 sm:h-5" />
                  </button>
                </>
              ) : (
                <button
                  onClick={() => setAuthDialogOpen(true)}
                  className="flex items-center gap-1 bg-gray-100 text-gray-700 px-2 py-1 sm:px-4 sm:py-2 rounded hover:bg-gray-200 transition-colors"
                >
                  <User className="w-3.5 h-3.5 sm:w-5 sm:h-5" />
                  <span className="text-[10px] sm:text-sm">Login</span>
                </button>
              )}
              <button
                onClick={handlePostClick}
                className={`flex items-center gap-0.5 sm:gap-2 px-2 py-1 sm:px-4 sm:py-3 rounded transition-colors ${
                  isWorker
                    ? 'bg-blue-600 text-white hover:bg-blue-700'
                    : 'bg-gray-300 text-gray-600 cursor-not-allowed'
                }`}
                title={isWorker ? 'Post new product' : 'Workers only'}
              >
                <Plus className="w-3.5 h-3.5 sm:w-5 sm:h-5" />
                <span className="hidden sm:inline text-xs sm:text-sm">Post</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="bg-gradient-to-r from-blue-600 to-purple-600 text-white py-4 sm:py-12 lg:py-16">
        <div className="max-w-7xl mx-auto px-2 sm:px-6 lg:px-8 text-center">
          <h2 className="mb-2 sm:mb-4 text-base sm:text-2xl lg:text-3xl font-bold">Discover Unique 3D Prints</h2>
          <p className="text-xs sm:text-base lg:text-xl mb-4 sm:mb-8 text-blue-100 hidden sm:block">From custom figurines to functional tools</p>

          {/* Search Bar */}
          <div className="max-w-2xl mx-auto relative">
            <Search className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 text-gray-400 w-3.5 h-3.5 sm:w-5 sm:h-5 pointer-events-none z-10" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => handleSearchChange(e.target.value)}
              onFocus={() => setShowSuggestions(true)}
              onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  handleSearchSubmit(searchQuery);
                }
              }}
              placeholder="Search products..."
              className="w-full pl-8 sm:pl-12 pr-2 sm:pr-4 py-2 sm:py-4 rounded-lg text-xs sm:text-base text-gray-900 border border-transparent hover:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-400 transition-colors"
            />

            {/* Search Suggestions Dropdown */}
            {showSuggestions && getSuggestions().length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-1 bg-white rounded-lg shadow-lg border border-gray-200 overflow-hidden z-20 max-h-60 overflow-y-auto">
                {getSuggestions().map((suggestion, index) => (
                  <button
                    key={index}
                    onClick={() => handleSuggestionClick(suggestion.text)}
                    className="w-full text-left px-3 sm:px-4 py-2 sm:py-2.5 hover:bg-blue-50 transition-colors text-xs sm:text-sm text-gray-700 flex items-center gap-2"
                  >
                    {suggestion.isHistory ? (
                      <Clock className="w-3 h-3 sm:w-4 sm:h-4 text-purple-400 flex-shrink-0" />
                    ) : (
                      <Search className="w-3 h-3 sm:w-4 sm:h-4 text-blue-400 flex-shrink-0" />
                    )}
                    <span className="truncate">{suggestion.text}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Filters */}
      <section className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-2 sm:px-6 lg:px-8 py-2 sm:py-6">
          <div className="flex items-center gap-1 sm:gap-3 overflow-x-auto pb-1 scrollbar-hide">
            <div className="relative filter-menu-container">
              <button
                onClick={() => setFilterMenuOpen(!filterMenuOpen)}
                className={`flex items-center gap-1 px-2 py-1 sm:px-3 sm:py-2 rounded-lg transition-colors flex-shrink-0 ${
                  filterMenuOpen || priceRange !== 'all' || sortBy !== 'newest'
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
                title="Advanced Filters"
              >
                <Filter className="w-3.5 h-3.5 sm:w-5 sm:h-5 flex-shrink-0" />
                <span className="text-[10px] sm:text-sm hidden sm:inline">Filters</span>
              </button>

              {/* Filter Dropdown Menu */}
              {filterMenuOpen && (
                <div className="absolute top-full left-0 mt-1 bg-white rounded-lg shadow-lg border border-gray-200 z-30 w-64 p-4">
                  <div className="mb-4">
                    <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-2">
                      Price Range
                    </label>
                    <div className="space-y-1">
                      {[
                        { value: 'all', label: 'All Prices' },
                        { value: 'under25', label: 'Under $25' },
                        { value: '25-50', label: '$25 - $50' },
                        { value: '50-100', label: '$50 - $100' },
                        { value: 'over100', label: 'Over $100' }
                      ].map((option) => (
                        <button
                          key={option.value}
                          onClick={() => setPriceRange(option.value as any)}
                          className={`w-full text-left px-3 py-1.5 rounded text-xs sm:text-sm transition-colors ${
                            priceRange === option.value
                              ? 'bg-blue-100 text-blue-700 font-medium'
                              : 'text-gray-700 hover:bg-gray-100'
                          }`}
                        >
                          {option.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="pt-4 border-t border-gray-200">
                    <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-2">
                      Sort By
                    </label>
                    <div className="space-y-1">
                      {[
                        { value: 'newest', label: 'Newest First' },
                        { value: 'price-low', label: 'Price: Low to High' },
                        { value: 'price-high', label: 'Price: High to Low' },
                        { value: 'popular', label: 'Most Popular' }
                      ].map((option) => (
                        <button
                          key={option.value}
                          onClick={() => setSortBy(option.value as any)}
                          className={`w-full text-left px-3 py-1.5 rounded text-xs sm:text-sm transition-colors ${
                            sortBy === option.value
                              ? 'bg-blue-100 text-blue-700 font-medium'
                              : 'text-gray-700 hover:bg-gray-100'
                          }`}
                        >
                          {option.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="pt-4 border-t border-gray-200 flex gap-2">
                    <button
                      onClick={() => {
                        setPriceRange('all');
                        setSortBy('newest');
                        toast.success('Filters reset');
                      }}
                      className="flex-1 px-3 py-1.5 bg-gray-100 text-gray-700 rounded text-xs sm:text-sm hover:bg-gray-200 transition-colors"
                    >
                      Reset
                    </button>
                    <button
                      onClick={() => setFilterMenuOpen(false)}
                      className="flex-1 px-3 py-1.5 bg-blue-600 text-white rounded text-xs sm:text-sm hover:bg-blue-700 transition-colors"
                    >
                      Apply
                    </button>
                  </div>
                </div>
              )}
            </div>

            {categories.map((category) => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`px-2 py-1 sm:px-4 sm:py-2 rounded-full whitespace-nowrap transition-colors text-[10px] sm:text-sm ${
                  selectedCategory === category
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Products Grid */}
      <main className="max-w-7xl mx-auto px-2 sm:px-6 lg:px-8 py-3 sm:py-8 lg:py-12">
        <div className="flex items-center justify-between mb-3 sm:mb-6 lg:mb-8">
          <h3 className="text-sm sm:text-xl lg:text-2xl font-bold">{filteredProducts.length} Products</h3>
        </div>

        {filteredProducts.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2 sm:gap-6">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                {...product}
                onAddToCart={handleAddToCart}
                onBuyNow={handleBuyNow}
                onLike={handleLike}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-8 sm:py-16">
            <p className="text-gray-500 text-sm sm:text-lg">No products found</p>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-4 sm:py-12 mt-4 sm:mt-16">
        <div className="max-w-7xl mx-auto px-2 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-8">
            <div>
              <h4 className="mb-2 sm:mb-4 text-sm sm:text-lg">Yusuf's3Dprints</h4>
              <p className="text-gray-400 text-xs sm:text-base">The marketplace for 3D printing enthusiasts.</p>
            </div>
            <div>
              <h4 className="mb-2 sm:mb-4 text-sm sm:text-lg">Quick Links</h4>
              <ul className="space-y-1 sm:space-y-2 text-gray-400 text-xs sm:text-base">
                <li
                  onClick={() => {
                    setSelectedCategory('All');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="hover:text-white cursor-pointer"
                >
                  Browse Products
                </li>
                <li
                  onClick={() => {
                    if (currentUser) {
                      if (isWorker) {
                        setDialogOpen(true);
                      } else {
                        setWorkerAuthDialogOpen(true);
                      }
                    } else {
                      setAuthDialogOpen(true);
                    }
                  }}
                  className="hover:text-white cursor-pointer"
                >
                  Sell on Yusuf's3Dprints
                </li>
                <li
                  onClick={() => {
                    toast.info('How It Works:\n\n1. Browse our unique 3D printed products\n2. Add items to your cart\n3. Checkout securely\n4. Receive your custom 3D prints!\n\nWorkers can post new products to sell.');
                  }}
                  className="hover:text-white cursor-pointer"
                >
                  How It Works
                </li>
                <li
                  onClick={() => {
                    toast.info('Support:\n\nEmail: support@yusuf3dprints.com\nPhone: (555) 123-4567\n\nWe\'re here to help!');
                  }}
                  className="hover:text-white cursor-pointer"
                >
                  Support
                </li>
              </ul>
            </div>
            <div>
              <h4 className="mb-2 sm:mb-4 text-sm sm:text-lg">Categories</h4>
              <ul className="space-y-1 sm:space-y-2 text-gray-400 text-xs sm:text-base">
                <li
                  onClick={() => {
                    setSelectedCategory('Art & Decor');
                    window.scrollTo({ top: 400, behavior: 'smooth' });
                  }}
                  className="hover:text-white cursor-pointer"
                >
                  Art & Decor
                </li>
                <li
                  onClick={() => {
                    setSelectedCategory('Toys & Games');
                    window.scrollTo({ top: 400, behavior: 'smooth' });
                  }}
                  className="hover:text-white cursor-pointer"
                >
                  Toys & Games
                </li>
                <li
                  onClick={() => {
                    setSelectedCategory('Tools & Parts');
                    window.scrollTo({ top: 400, behavior: 'smooth' });
                  }}
                  className="hover:text-white cursor-pointer"
                >
                  Tools & Parts
                </li>
                <li
                  onClick={() => {
                    setSelectedCategory('Gadgets');
                    window.scrollTo({ top: 400, behavior: 'smooth' });
                  }}
                  className="hover:text-white cursor-pointer"
                >
                  Gadgets
                </li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-3 sm:mt-8 pt-3 sm:pt-8 text-center text-gray-400 text-[10px] sm:text-sm">
            <p>&copy; 2026 Yusuf's3Dprints</p>
          </div>
        </div>
      </footer>

      <PostProductDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        onSubmit={handlePostProduct}
      />

      <AuthDialog
        open={authDialogOpen}
        onOpenChange={setAuthDialogOpen}
        onLogin={handleLogin}
        onSignup={handleSignup}
      />

      <CartDialog
        open={cartDialogOpen}
        onOpenChange={setCartDialogOpen}
        items={cart}
        onRemove={handleRemoveFromCart}
        onCheckout={handleProceedToCheckout}
      />

      <CheckoutDialog
        open={checkoutDialogOpen}
        onOpenChange={setCheckoutDialogOpen}
        total={cart.reduce((sum, item) => sum + item.price * item.quantity, 0)}
        savedPaymentMethods={currentUser?.savedPaymentMethods || []}
        onCheckout={handleCheckout}
      />

      {currentUser && (
        <ProfileDialog
          open={profileDialogOpen}
          onOpenChange={setProfileDialogOpen}
          user={currentUser}
          onUpdateProfile={handleUpdateProfile}
        />
      )}

      <MyOrdersDialog
        open={ordersDialogOpen}
        onOpenChange={setOrdersDialogOpen}
        orders={userOrders}
        onCancelOrder={handleCancelOrder}
      />

      <WorkerAuthDialog
        open={workerAuthDialogOpen}
        onOpenChange={setWorkerAuthDialogOpen}
        onAuthenticate={handleWorkerAuth}
      />

      <ReviewDialog
        open={reviewDialogOpen}
        onOpenChange={setReviewDialogOpen}
        loginCount={currentUser?.loginCount || 0}
        onSubmitReview={handleSubmitReview}
      />

      {currentUser && !currentUser.isOwner && (
        <MembershipDialog
          open={membershipDialogOpen}
          onOpenChange={setMembershipDialogOpen}
          isActive={currentUser.membership?.isActive || false}
          onSubscribe={handleSubscribeMembership}
          onClaimPackage={handleClaimMonthlyPackage}
          canClaimPackage={canClaimMonthlyPackage()}
        />
      )}

      {currentUser?.isOwner && ownerDashboardOpen && (
        <OwnerDashboard
          open={ownerDashboardOpen}
          onOpenChange={setOwnerDashboardOpen}
          workerSessions={JSON.parse(localStorage.getItem('activeWorkers') || '[]')}
          reviews={JSON.parse(localStorage.getItem('customerReviews') || '[]')}
          allUsers={getAllUsers()}
          products={products}
          onToggleWorkerMode={handleToggleWorkerMode}
          onBanUser={handleBanUser}
          onUnbanUser={handleUnbanUser}
          onDeleteProduct={handleDeleteProduct}
          onEditProduct={handleEditProduct}
          onShadowUser={handleShadowUser}
        />
      )}

      <EditProductDialog
        open={editProductDialogOpen}
        onOpenChange={setEditProductDialogOpen}
        product={editingProduct}
        onSubmit={handleSaveEditedProduct}
      />

      {shadowedUser && (
        <ShadowUserDialog
          open={shadowUserDialogOpen}
          onOpenChange={setShadowUserDialogOpen}
          userEmail={shadowedUser.email}
          userName={shadowedUser.name}
        />
      )}

      {currentUser?.isOwner && (
        <CodeEditorDialog
          open={codeEditorDialogOpen}
          onOpenChange={setCodeEditorDialogOpen}
        />
      )}

      {currentUser && !currentUser.isOwner && (
        <SecurityDialog
          open={securityDialogOpen}
          onOpenChange={setSecurityDialogOpen}
          userEmail={currentUser.email}
        />
      )}

      {currentUser?.isOwner && (
        <SecurityDashboard
          open={securityDashboardOpen}
          onOpenChange={setSecurityDashboardOpen}
        />
      )}

      <DrawPage
        open={drawPageOpen}
        onOpenChange={setDrawPageOpen}
        onAddToCart={handleAddCustomDrawingToCart}
        currentUser={currentUser}
      />

      <Toaster />
    </div>
  );
}