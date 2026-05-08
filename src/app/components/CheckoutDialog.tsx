import { useState } from 'react';
import { X, CreditCard, DollarSign } from 'lucide-react';

interface SavedPaymentMethod {
  type: 'credit_card' | 'paypal';
  lastFour?: string;
  email?: string;
}

interface CheckoutDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  total: number;
  savedPaymentMethods: SavedPaymentMethod[];
  onCheckout: (paymentMethod: SavedPaymentMethod, saveMethod: boolean) => void;
}

export function CheckoutDialog({
  open,
  onOpenChange,
  total,
  savedPaymentMethods,
  onCheckout
}: CheckoutDialogProps) {
  const [paymentType, setPaymentType] = useState<'credit_card' | 'paypal'>('credit_card');
  const [useSavedMethod, setUseSavedMethod] = useState(false);
  const [savePaymentMethod, setSavePaymentMethod] = useState(false);

  // Credit card fields
  const [cardNumber, setCardNumber] = useState('');
  const [cardName, setCardName] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [cvv, setCvv] = useState('');

  // PayPal fields
  const [paypalEmail, setPaypalEmail] = useState('');

  if (!open) return null;

  const savedMethod = savedPaymentMethods.find(m => m.type === paymentType);
  const canUseSaved = !!savedMethod;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    let method: SavedPaymentMethod;

    if (useSavedMethod && savedMethod) {
      method = savedMethod;
    } else if (paymentType === 'credit_card') {
      method = {
        type: 'credit_card',
        lastFour: cardNumber.slice(-4)
      };
    } else {
      method = {
        type: 'paypal',
        email: paypalEmail
      };
    }

    onCheckout(method, savePaymentMethod && !useSavedMethod);

    // Reset form
    setCardNumber('');
    setCardName('');
    setExpiryDate('');
    setCvv('');
    setPaypalEmail('');
    setUseSavedMethod(false);
    setSavePaymentMethod(false);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl max-w-md w-full p-6">
        <div className="flex items-center justify-between mb-6">
          <h3>Checkout</h3>
          <button
            onClick={() => onOpenChange(false)}
            className="p-1 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mb-6 p-4 bg-blue-50 rounded-lg">
          <div className="flex items-center justify-between">
            <span className="text-gray-700">Total Amount:</span>
            <span className="text-blue-600">${total.toFixed(2)}</span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Payment Type Selection */}
          <div>
            <label className="block text-sm text-gray-700 mb-3">Payment Method</label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  setPaymentType('credit_card');
                  setUseSavedMethod(false);
                }}
                className={`p-4 border-2 rounded-lg flex flex-col items-center gap-2 transition-colors ${
                  paymentType === 'credit_card'
                    ? 'border-blue-600 bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <CreditCard className={`w-6 h-6 ${paymentType === 'credit_card' ? 'text-blue-600' : 'text-gray-600'}`} />
                <span className={`text-sm ${paymentType === 'credit_card' ? 'text-blue-600 font-medium' : 'text-gray-700'}`}>
                  Credit Card
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setPaymentType('paypal');
                  setUseSavedMethod(false);
                }}
                className={`p-4 border-2 rounded-lg flex flex-col items-center gap-2 transition-colors ${
                  paymentType === 'paypal'
                    ? 'border-blue-600 bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <DollarSign className={`w-6 h-6 ${paymentType === 'paypal' ? 'text-blue-600' : 'text-gray-600'}`} />
                <span className={`text-sm ${paymentType === 'paypal' ? 'text-blue-600 font-medium' : 'text-gray-700'}`}>
                  PayPal
                </span>
              </button>
            </div>
          </div>

          {/* Saved Payment Method Option */}
          {canUseSaved && (
            <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={useSavedMethod}
                  onChange={(e) => setUseSavedMethod(e.target.checked)}
                  className="w-4 h-4 text-blue-600 rounded"
                />
                <span className="text-sm text-gray-700">
                  Use saved {paymentType === 'credit_card' ? `card ending in ${savedMethod.lastFour}` : `PayPal (${savedMethod.email})`}
                </span>
              </label>
            </div>
          )}

          {/* Payment Details */}
          {!useSavedMethod && (
            <>
              {paymentType === 'credit_card' ? (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm text-gray-700 mb-2">Card Number</label>
                    <input
                      type="text"
                      value={cardNumber}
                      onChange={(e) => setCardNumber(e.target.value.replace(/\D/g, '').slice(0, 16))}
                      required
                      placeholder="1234 5678 9012 3456"
                      maxLength={16}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm text-gray-700 mb-2">Cardholder Name</label>
                    <input
                      type="text"
                      value={cardName}
                      onChange={(e) => setCardName(e.target.value)}
                      required
                      placeholder="John Doe"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm text-gray-700 mb-2">Expiry Date</label>
                      <input
                        type="text"
                        value={expiryDate}
                        onChange={(e) => setExpiryDate(e.target.value)}
                        required
                        placeholder="MM/YY"
                        maxLength={5}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm text-gray-700 mb-2">CVV</label>
                      <input
                        type="text"
                        value={cvv}
                        onChange={(e) => setCvv(e.target.value.replace(/\D/g, '').slice(0, 3))}
                        required
                        placeholder="123"
                        maxLength={3}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>
                </div>
              ) : (
                <div>
                  <label className="block text-sm text-gray-700 mb-2">PayPal Email</label>
                  <input
                    type="email"
                    value={paypalEmail}
                    onChange={(e) => setPaypalEmail(e.target.value)}
                    required
                    placeholder="you@example.com"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              )}

              {/* Save Payment Method */}
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  id="savePayment"
                  checked={savePaymentMethod}
                  onChange={(e) => setSavePaymentMethod(e.target.checked)}
                  className="w-4 h-4 text-blue-600 rounded"
                />
                <label htmlFor="savePayment" className="text-sm text-gray-700 cursor-pointer">
                  Save this payment method to my profile
                </label>
              </div>
            </>
          )}

          <button
            type="submit"
            className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Complete Payment
          </button>
        </form>
      </div>
    </div>
  );
}
