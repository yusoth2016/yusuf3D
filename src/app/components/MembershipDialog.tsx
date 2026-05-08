import { useState } from 'react';
import { X, Crown, Package, Check } from 'lucide-react';

interface MembershipDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  isActive: boolean;
  onSubscribe: () => void;
  onClaimPackage: () => void;
  canClaimPackage: boolean;
}

export function MembershipDialog({
  open,
  onOpenChange,
  isActive,
  onSubscribe,
  onClaimPackage,
  canClaimPackage
}: MembershipDialogProps) {
  const [showConfirmation, setShowConfirmation] = useState(false);

  const handleSubscribeClick = () => {
    setShowConfirmation(true);
  };

  const handleConfirmSubscribe = () => {
    onSubscribe();
    setShowConfirmation(false);
  };

  const handleClose = () => {
    setShowConfirmation(false);
    onOpenChange(false);
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl max-w-md w-full p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <Crown className="w-6 h-6 text-yellow-500 fill-yellow-500" />
            <h3>Premium Membership</h3>
          </div>
          <button
            onClick={handleClose}
            className="p-1 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {showConfirmation ? (
          <div className="space-y-4">
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h4 className="text-lg mb-3">Membership Agreement</h4>
              <div className="space-y-2 text-sm text-gray-700">
                <p>By subscribing to Premium Membership, you agree to:</p>
                <ul className="list-disc list-inside space-y-1 ml-2">
                  <li>Annual payment of $50 USD</li>
                  <li>Automatic renewal unless cancelled</li>
                  <li>Receive one free mystery package per month</li>
                  <li>Premium member benefits and priority support</li>
                </ul>
              </div>
            </div>

            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
              <p className="text-sm text-yellow-800">
                <strong>Note:</strong> Your first monthly package will be available immediately after subscribing.
              </p>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setShowConfirmation(false)}
                className="flex-1 bg-gray-100 text-gray-700 py-3 rounded-lg hover:bg-gray-200 transition-colors"
              >
                Go Back
              </button>
              <button
                onClick={handleConfirmSubscribe}
                className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3 rounded-lg hover:from-blue-700 hover:to-purple-700 transition-colors font-medium"
              >
                I Agree - Subscribe
              </button>
            </div>
          </div>
        ) : isActive ? (
          <div className="space-y-4">
            <div className="bg-gradient-to-r from-yellow-50 to-orange-50 border border-yellow-200 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <Crown className="w-5 h-5 text-yellow-600 fill-yellow-600" />
                <span className="text-yellow-900">Active Premium Member</span>
              </div>
              <p className="text-sm text-yellow-800">
                You're enjoying all premium benefits including a free monthly package!
              </p>
            </div>

            <div className="border border-gray-200 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-3">
                <Package className="w-5 h-5 text-blue-600" />
                <span className="text-gray-900">Monthly Free Package</span>
              </div>
              {canClaimPackage ? (
                <button
                  onClick={onClaimPackage}
                  className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Claim This Month's Package
                </button>
              ) : (
                <div className="bg-gray-50 border border-gray-200 rounded-lg p-3">
                  <p className="text-sm text-gray-600 text-center">
                    Already claimed this month. Come back next month!
                  </p>
                </div>
              )}
            </div>

            <div className="space-y-2 text-sm text-gray-600">
              <div className="flex items-center gap-2">
                <Check className="w-4 h-4 text-green-600" />
                <span>Free mystery package every month</span>
              </div>
              <div className="flex items-center gap-2">
                <Check className="w-4 h-4 text-green-600" />
                <span>Exclusive member badge</span>
              </div>
              <div className="flex items-center gap-2">
                <Check className="w-4 h-4 text-green-600" />
                <span>Priority customer support</span>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200 rounded-lg p-6">
              <div className="text-center mb-4">
                <div className="text-3xl mb-2">$50</div>
                <div className="text-gray-600">per year</div>
              </div>
              <div className="space-y-2 text-sm text-gray-700">
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-green-600" />
                  <span>Free mystery package every month (worth $10-30)</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-green-600" />
                  <span>Exclusive premium member badge</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-green-600" />
                  <span>Priority customer support</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-green-600" />
                  <span>Early access to new products</span>
                </div>
              </div>
            </div>

            <button
              onClick={handleSubscribeClick}
              className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3 rounded-lg hover:from-blue-700 hover:to-purple-700 transition-colors font-medium"
            >
              Subscribe Now
            </button>

            <p className="text-xs text-gray-500 text-center">
              Cancel anytime. Billed annually at $50/year.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
