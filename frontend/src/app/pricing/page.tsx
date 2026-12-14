"use client";

import { useState, useEffect, useCallback } from "react";
import { Check, Crown, Zap, Building2, ArrowRight, CreditCard, Loader2, AlertCircle } from "lucide-react";
import CurrencySelector from "@/components/CurrencySelector";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/contexts/ToastContext";
import AuthModal from "@/components/AuthModal";

interface Package {
  id: string;
  name: string;
  description: string;
  price: number;
  duration: string;
  maxLeadRequests: number;
  maxSessions: number;
  allowedSessionTypes: string[];
  maxSessionDuration: number;
  supportedRegions: string[];
  is_active: boolean;
  isFeatured: boolean;
  sortOrder: number;
}

interface Currency {
  code: string;
  name: string;
  symbol: string;
  rate: number;
  paystack_supported: boolean;
}

export default function PricingPage() {
  const { user } = useAuth();
  const { showSuccess, showError } = useToast();
  const [packages, setPackages] = useState<Package[]>([]);
  const [loading, setLoading] = useState(true);
  const [processingPurchase, setProcessingPurchase] = useState<string | null>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [pendingPackageId, setPendingPackageId] = useState<string | null>(null);
  const [selectedCurrency, setSelectedCurrency] = useState<string>("USD");
  const [exchangeRate, setExchangeRate] = useState<number>(1);
  const [currencySymbol, setCurrencySymbol] = useState<string>("$");
  const [activePurchases, setActivePurchases] = useState<any[]>([]);

  useEffect(() => {
    loadPackages();
    loadCurrencyData();
    if (user) {
      loadActivePurchases();
    }
  }, [user]);

  const loadCurrencyData = async () => {
    try {
      // Get user's preferred currency
      const userStr = localStorage.getItem('user');
      let userCurrency = 'USD';
      
      if (userStr) {
        try {
          const user = JSON.parse(userStr);
          userCurrency = user.preferredCurrency || 'USD';
        } catch (error) {
          console.error("Failed to parse user data:", error);
        }
      }
      
      // Load currency data
      const response = await fetch('/api/currency');
      const data = await response.json();
      
      if (data.success && data.currencies) {
        const currencyData = data.currencies.find((c: Currency) => c.code === userCurrency);
        if (currencyData) {
          setSelectedCurrency(userCurrency);
          setExchangeRate(currencyData.rate);
          setCurrencySymbol(currencyData.symbol);
        }
      }
    } catch (error) {
      console.error("Failed to load currency data:", error);
    }
  };

  const handleCurrencyChange = (currencyCode: string) => {
    setSelectedCurrency(currencyCode);
    // Reload currency data when changed
    loadCurrencyData();
  };

  const loadPackages = async () => {
    try {
      const response = await fetch('/api/packages?active=true');
      const data = await response.json();
      if (data.success && data.packages) {
        setPackages(data.packages);
      }
    } catch (error) {
      console.error("Failed to load packages:", error);
    } finally {
      setLoading(false);
    }
  };

  const loadActivePurchases = async () => {
    try {
      const response = await fetch('/api/purchases?user');
      const data = await response.json();
      if (data.success && data.purchases) {
        // Filter for completed purchases that are still valid
        const now = new Date();
        const active = data.purchases.filter((p: any) =>
          p.rawStatus === 'completed' && new Date(p.validUntil) > now
        );
        setActivePurchases(active);
      }
    } catch (error) {
      console.error("Failed to load active purchases:", error);
    }
  };

  const isPackageActive = (packageId: string) => {
    return activePurchases.some((p: any) => p.package.id === packageId);
  };

  const getActivePackageExpiry = (packageId: string) => {
    const purchase = activePurchases.find((p: any) => p.package.id === packageId);
    if (purchase) {
      return new Date(purchase.validUntil).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
    }
    return null;
  };

  const handlePurchase = useCallback(async (packageId: string) => {
    if (!user) {
      if (typeof window !== "undefined") {
        localStorage.setItem('pending_package_id', packageId);
      }
      setPendingPackageId(packageId);
      setIsAuthModalOpen(true);
      return;
    }

    // Check if package is already active
    if (isPackageActive(packageId)) {
      const expiry = getActivePackageExpiry(packageId);
      showError(`You already have an active subscription to this package. It expires on ${expiry}.`);
      return;
    }

    setProcessingPurchase(packageId);

    try {
      // Get auth token
      const token = localStorage.getItem('token');
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      // Create purchase record
      const purchaseResponse = await fetch('/api/purchases', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          user: user.id,
          package: packageId
        })
      });

      const purchaseData = await purchaseResponse.json();
      
      if (purchaseData.success) {
        if (purchaseData.purchase && purchaseData.purchase.rawStatus === 'completed') {
          showSuccess('Package activated successfully!');
          window.location.href = '/profile';
          return;
        }

        // Initiate payment with Paystack
        const paymentResponse = await fetch(`/api/purchases/${purchaseData.purchase.id}/initiate_payment`, {
          method: 'POST',
          headers: token ? { Authorization: `Bearer ${token}` } : {}
        });

        const paymentData = await paymentResponse.json();

        if (paymentData.success) {
          if (paymentData.paymentUrl) {
            // Redirect to Paystack checkout page
            window.location.href = paymentData.paymentUrl;
          } else {
            // No payment URL needed (e.g., free package already completed)
            showSuccess('Package activated successfully!');
            window.location.href = '/profile';
          }
        } else {
          showError(paymentData.error || 'Failed to initiate payment with Paystack. Please try again.');
        }
      } else {
        showError(purchaseData.error || 'Failed to create purchase. Please try again.');
      }
    } catch (error) {
      console.error("Purchase failed:", error);
      showError('Purchase failed. Please try again.');
    } finally {
      setProcessingPurchase(null);
    }
  }, [user, activePurchases]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const storedPending = localStorage.getItem('pending_package_id');
      if (storedPending && user) {
        localStorage.removeItem('pending_package_id');
        setPendingPackageId(null);
        handlePurchase(storedPending);
      } else if (user && pendingPackageId) {
        const pkgId = pendingPackageId;
        setPendingPackageId(null);
        handlePurchase(pkgId);
      }
    }
  }, [user, pendingPackageId, handlePurchase]);

  const getIconForPackage = (packageName: string) => {
    if (packageName.toLowerCase().includes('basic') || packageName.toLowerCase().includes('free')) return Zap;
    if (packageName.toLowerCase().includes('team') || packageName.toLowerCase().includes('enterprise')) return Building2;
    return Crown;
  };

  const formatDuration = (duration: string) => {
    return duration.charAt(0).toUpperCase() + duration.slice(1);
  };

  const convertPrice = (priceUSD: number): number => {
    if (selectedCurrency === 'USD') {
      return priceUSD;
    }
    return priceUSD * exchangeRate;
  };

  const formatPrice = (priceUSD: number): string => {
    try {
      const convertedPrice = convertPrice(priceUSD);
      const safePrice = Number(convertedPrice);
      if (isNaN(safePrice) || !isFinite(safePrice)) {
        return `${currencySymbol}${priceUSD.toFixed(2)}`;
      }
      return `${currencySymbol}${safePrice.toFixed(2)}`;
    } catch (error) {
      console.error('Price formatting error:', error);
      return `${currencySymbol}${priceUSD.toFixed(2)}`;
    }
  };

  const getCtaText = (pkg: Package) => {
    if (!user) return "Sign Up to Purchase";
    if (isPackageActive(pkg.id)) return "Currently Active";
    if (pkg.price === 0) return "Get Started Free";
    return "Purchase Package";
  };

  return (
    <div className="min-h-screen bg-background">
      <main className="pb-16 px-6">
        <div className="max-w-7xl mx-auto">
          {/* Expired Subscription Notice Banner */}
          {typeof window !== "undefined" && window.location.search.includes('expired=true') && (
            <div className="mb-8 p-6 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 rounded-3xl flex items-center gap-4 text-amber-800 dark:text-amber-300 animate-slide-down shadow-sm">
              <div className="p-3 bg-amber-100 dark:bg-amber-900/60 rounded-2xl shrink-0">
                <AlertCircle size={28} className="text-amber-600 dark:text-amber-400" />
              </div>
              <div>
                <h3 className="text-lg font-bold">Subscription or Trial Expired</h3>
                <p className="text-sm opacity-90">Your active package or trial period has ended. Please select or renew a package below to restore full access to all features.</p>
              </div>
            </div>
          )}

          {/* Hero Section */}
          <div className="text-center mb-16">
            <div className="flex items-center justify-center gap-4 mb-6">
              <h1 className="text-5xl md:text-6xl font-bold text-foreground">
                Simple, Transparent Pricing
              </h1>
              <CurrencySelector onCurrencyChange={handleCurrencyChange} />
            </div>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Choose the plan that fits your focus goals. Prices displayed in {selectedCurrency}.
            </p>
          </div>

          {/* Pricing Cards */}
          {loading ? (
            <div className="flex justify-center items-center py-20">
              <Loader2 className="animate-spin text-ios-blue" size={40} />
            </div>
          ) : packages.length === 0 ? (
            <div className="text-center py-20 text-muted-foreground">
              No packages available at the moment. Please check back later.
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-20">
              {packages.map((pkg) => {
                const Icon = getIconForPackage(pkg.name);
                return (
                  <div
                    key={pkg.id}
                    className={`card-ios ios-shadow-lg p-8 relative ${
                      pkg.isFeatured ? "border-2 border-ios-blue" : ""
                    }`}
                  >
                    {pkg.isFeatured && (
                      <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-ios-blue text-white px-4 py-1 rounded-full text-sm font-medium">
                        Most Popular
                      </div>
                    )}
                    {isPackageActive(pkg.id) && (
                      <div className="absolute -top-3 right-4 bg-green-500 text-white px-3 py-1 rounded-full text-xs font-medium flex items-center gap-1">
                        <Check size={12} />
                        Active
                      </div>
                    )}
                    <div className="w-16 h-16 rounded-full bg-ios-blue/10 flex items-center justify-center mb-6">
                      <Icon size={32} className="text-ios-blue" />
                    </div>
                    <h3 className="text-2xl font-bold text-foreground mb-2">
                      {pkg.name}
                    </h3>
                    <p className="text-muted-foreground mb-6">{pkg.description}</p>
                    <div className="mb-6">
                      <span className="text-4xl font-bold text-foreground">
                        {formatPrice(pkg.price)}
                      </span>
                      <span className="text-muted-foreground">
                        /{formatDuration(pkg.duration)}
                      </span>
                      {selectedCurrency !== 'USD' && (
                        <div className="text-xs text-muted-foreground mt-1">
                          ${pkg.price} USD
                        </div>
                      )}
                    </div>
                    
                    <ul className="space-y-3 mb-8">
                      <li className="flex items-start gap-3">
                        <Check size={20} className="text-green-500 flex-shrink-0 mt-0.5" />
                        <span className="text-foreground">{pkg.maxSessions} sessions per {pkg.duration}</span>
                      </li>
                      <li className="flex items-start gap-3">
                        <Check size={20} className="text-green-500 flex-shrink-0 mt-0.5" />
                        <span className="text-foreground">{pkg.maxLeadRequests} lead requests per {pkg.duration}</span>
                      </li>
                      <li className="flex items-start gap-3">
                        <Check size={20} className="text-green-500 flex-shrink-0 mt-0.5" />
                        <span className="text-foreground">Max {pkg.maxSessionDuration} min session duration</span>
                      </li>
                      {pkg.allowedSessionTypes.length > 0 && (
                        <li className="flex items-start gap-3">
                          <Check size={20} className="text-green-500 flex-shrink-0 mt-0.5" />
                          <span className="text-foreground">
                            Session types: {pkg.allowedSessionTypes.join(', ')}
                          </span>
                        </li>
                      )}
                      {pkg.supportedRegions.length > 0 && (
                        <li className="flex items-start gap-3">
                          <Check size={20} className="text-green-500 flex-shrink-0 mt-0.5" />
                          <span className="text-foreground">
                            Available in: {pkg.supportedRegions.join(', ')}
                          </span>
                        </li>
                      )}
                    </ul>
                    
                    <button
                      onClick={() => !isPackageActive(pkg.id) && handlePurchase(pkg.id)}
                      disabled={processingPurchase === pkg.id || isPackageActive(pkg.id)}
                      className={`w-full py-3 rounded-xl font-medium transition-colors flex items-center justify-center gap-2 ${
                        pkg.isFeatured
                          ? "btn-ios btn-primary"
                          : "bg-ios-gray-100 dark:bg-ios-gray-800 text-foreground hover:bg-ios-gray-200 dark:hover:bg-ios-gray-700"
                      } ${processingPurchase === pkg.id || isPackageActive(pkg.id) ? 'opacity-50 cursor-not-allowed' : ''}`}
                    >
                      {processingPurchase === pkg.id ? (
                        <>
                          <Loader2 size={20} className="animate-spin" />
                          Processing...
                        </>
                      ) : isPackageActive(pkg.id) ? (
                        <>
                          {getCtaText(pkg)}
                          <AlertCircle size={20} />
        </>
                      ) : (
                        <>
                          {getCtaText(pkg)}
                          <ArrowRight size={20} />
                        </>
                      )}
                    </button>
                    {isPackageActive(pkg.id) && (
                      <p className="text-center text-xs text-muted-foreground mt-3">
                        Valid until {getActivePackageExpiry(pkg.id)}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* Payment Info */}
          <div className="max-w-3xl mx-auto mb-20">
            <div className="card-ios ios-shadow-lg p-8 bg-gradient-to-br from-primary/5 to-purple-500/5">
              <div className="flex items-center gap-4 mb-4">
                <div className="p-3 bg-green-100 dark:bg-green-900 rounded-xl">
                  <CreditCard className="text-green-600 dark:text-green-300" size={24} />
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-foreground">Secure Payment</h3>
                  <p className="text-muted-foreground">Powered by Paystack</p>
                </div>
              </div>
              <p className="text-muted-foreground">
                We use Paystack to process payments securely. Paystack accepts all major credit cards and 
                supports payments from multiple countries. Your payment information is encrypted and secure.
              </p>
            </div>
          </div>

          {/* FAQ Section */}
          <div className="max-w-3xl mx-auto mb-20">
            <h2 className="text-3xl font-bold text-foreground mb-12 text-center">
              Frequently Asked Questions
            </h2>
            <div className="space-y-6">
              <div className="card-ios ios-shadow-lg p-6">
                <h3 className="text-lg font-semibold text-foreground mb-2">
                  Can I change packages anytime?
                </h3>
                <p className="text-muted-foreground">
                  Yes, you can upgrade or downgrade your package at any time. Changes take effect immediately, 
                  and we&apos;ll handle the billing accordingly.
                </p>
              </div>
              <div className="card-ios ios-shadow-lg p-6">
                <h3 className="text-lg font-semibold text-foreground mb-2">
                  What payment methods do you accept?
                </h3>
                <p className="text-muted-foreground">
                  We accept all major credit cards (Visa, MasterCard, American Express) through Paystack. 
                  Paystack also supports mobile money and bank transfers in supported regions.
                </p>
              </div>
              <div className="card-ios ios-shadow-lg p-6">
                <h3 className="text-lg font-semibold text-foreground mb-2">
                  Is there a free trial?
                </h3>
                <p className="text-muted-foreground">
                  Some packages may include a trial period. Check the specific package details for more information 
                  about trial availability and duration.
                </p>
              </div>
              <div className="card-ios ios-shadow-lg p-6">
                <h3 className="text-lg font-semibold text-foreground mb-2">
                  Do you offer refunds?
                </h3>
                <p className="text-muted-foreground">
                  Refund policies vary by package. Please contact our support team for assistance with any 
                  refund requests.
                </p>
              </div>
            </div>
          </div>

          {/* CTA Section */}
          <div className="text-center card-ios ios-shadow-lg p-12 bg-gradient-to-br from-primary/5 to-purple-500/5">
            <h2 className="text-3xl font-bold text-foreground mb-4">
              Not Sure Which Package to Choose?
            </h2>
            <p className="text-muted-foreground mb-8 max-w-xl mx-auto">
              Our team can help you find the perfect package for your needs. Get in touch for personalized recommendations.
            </p>
            <a
              href="/contact"
              className="btn-ios btn-primary inline-block text-lg"
            >
              Contact Sales
            </a>
          </div>
        </div>
      </main>

      <AuthModal isOpen={isAuthModalOpen} onClose={() => setIsAuthModalOpen(false)} />
    </div>
  );
}