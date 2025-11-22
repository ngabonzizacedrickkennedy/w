// src/app/checkout/page.tsx
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Truck,
  CreditCard,
  Eye,
  Check,
  Shield,
  Lock,
  MapPin,
  Mail,
  Phone,
  User,
  Calendar,
  AlertCircle,
  Loader,
  ArrowLeft,
  Sparkles,
  CheckCircle2,
} from "lucide-react";
import { toast } from "react-toastify";
import { useAuth } from "@/context/AuthContext";
import { cartService } from "@/services/cartService";
import {
  orderService,
  CheckoutRequest,
  Address,
  Order,
} from "@/services/orderService";

// FIXED: Define CartItem interface that matches your API structure
interface CartItem {
  id: number;
  productId: number;
  productName: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  productImage?: string;
  productSku?: string;
  maxQuantity?: number;
  isAvailable: boolean;
  // Optional product object for full product details
  product?: {
    id: number;
    name: string;
    images: Array<{
      id: number;
      imageUrl: string;
      isMain: boolean;
    }>;
  };
}

// FIXED: Define Cart interface that matches your API
interface Cart {
  id: number;
  userId: number;
  items: CartItem[];
  totalItems: number;
  totalPrice: number;
  subtotal: number;
  taxAmount?: number;
  shippingAmount?: number;
  discountAmount?: number;
  createdAt: string;
  updatedAt: string;
}

interface Step {
  id: "shipping" | "payment" | "review" | "success";
  name: string;
  icon: React.ComponentType<{ className?: string }>;
}

interface ShippingData {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  street: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
  apartmentNumber?: string;
  sameAsBilling: boolean;
}

interface PaymentData {
  paymentMethod:
    | "CREDIT_CARD"
    | "DEBIT_CARD"
    | "PAYPAL"
    | "DIGITAL_WALLET"
    | "CASH_ON_DELIVERY";
  cardNumber: string;
  expiryMonth: string;
  expiryYear: string;
  cvv: string;
  cardHolderName: string;
  saveCard: boolean;
}

type SectionKey = "shipping" | "payment" | "review";

export default function CheckoutPage() {
  const { user } = useAuth();
  const router = useRouter();

  const [currentStep, setCurrentStep] = useState<
    "shipping" | "payment" | "review" | "success"
  >("shipping");
  const [completedSteps, setCompletedSteps] = useState<string[]>([]);
  const [cart, setCart] = useState<Cart | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);
  const [order, setOrder] = useState<Order | null>(null);
  const [agreedToTerms, setAgreedToTerms] = useState(false);

  const [expandedSections, setExpandedSections] = useState({
    shipping: true,
    payment: false,
    review: false,
  });

  const [shippingData, setShippingData] = useState<ShippingData>({
    firstName: "",
    lastName: "",
    email: user?.email || "",
    phone: "",
    street: "",
    city: "",
    state: "",
    zipCode: "",
    country: "US",
    apartmentNumber: "",
    sameAsBilling: true,
  });

  const [paymentData, setPaymentData] = useState<PaymentData>({
    paymentMethod: "CASH_ON_DELIVERY",
    cardNumber: "",
    expiryMonth: "",
    expiryYear: "",
    cvv: "",
    cardHolderName: "",
    saveCard: false,
  });

  const steps = [
    { id: "shipping" as const, name: "Shipping", icon: Truck },
    { id: "payment" as const, name: "Payment", icon: CreditCard },
    { id: "review" as const, name: "Review", icon: Eye },
    { id: "success" as const, name: "Success", icon: Check },
  ];

  useEffect(() => {
    if (!user) {
      router.push("/auth/login?redirect=/checkout");
      return;
    }

    fetchCart();
  }, [user, router]);

  const fetchCart = async () => {
    try {
      setIsLoading(true);
      const cartData = await cartService.getUserCart();

      if (!cartData || cartData.items.length === 0) {
        toast.error("Your cart is empty");
        router.push("/cart");
        return;
      }

      setCart(cartData);
    } catch (error) {
      console.error("Error fetching cart:", error);
      toast.error("Failed to load cart");
    } finally {
      setIsLoading(false);
    }
  };

  const toggleSection = (section: SectionKey) => {
    setExpandedSections((prev) => ({
      ...prev,
      [section]: !prev[section],
    }));
  };

  const validateShippingData = (): boolean => {
    if (
      !shippingData.firstName ||
      !shippingData.lastName ||
      !shippingData.phone ||
      !shippingData.street ||
      !shippingData.city ||
      !shippingData.state ||
      !shippingData.zipCode
    ) {
      toast.error("Please fill in all required shipping fields");
      return false;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(shippingData.email)) {
      toast.error("Please enter a valid email address");
      return false;
    }

    if (!/^[\d\s-()]+$/.test(shippingData.phone)) {
      toast.error("Please enter a valid phone number");
      return false;
    }

    return true;
  };

  const validatePaymentData = (): boolean => {
    if (paymentData.paymentMethod === "CASH_ON_DELIVERY") {
      return true;
    }

    if (
      paymentData.paymentMethod === "PAYPAL" ||
      paymentData.paymentMethod === "DIGITAL_WALLET"
    ) {
      return true;
    }

    if (
      paymentData.paymentMethod === "CREDIT_CARD" ||
      paymentData.paymentMethod === "DEBIT_CARD"
    ) {
      if (
        !paymentData.cardNumber ||
        !paymentData.cardHolderName ||
        !paymentData.expiryMonth ||
        !paymentData.expiryYear ||
        !paymentData.cvv
      ) {
        toast.error("Please fill in all payment details");
        return false;
      }

      if (!/^\d{16}$/.test(paymentData.cardNumber.replace(/\s/g, ""))) {
        toast.error("Please enter a valid 16-digit card number");
        return false;
      }

      if (!/^\d{3,4}$/.test(paymentData.cvv)) {
        toast.error("Please enter a valid CVV");
        return false;
      }

      const currentYear = new Date().getFullYear();
      const currentMonth = new Date().getMonth() + 1;
      const expiryYear = parseInt(paymentData.expiryYear);
      const expiryMonth = parseInt(paymentData.expiryMonth);

      if (
        expiryYear < currentYear ||
        (expiryYear === currentYear && expiryMonth < currentMonth)
      ) {
        toast.error("Card has expired");
        return false;
      }
    }

    return true;
  };

  const handleShippingSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateShippingData()) {
      return;
    }

    setCompletedSteps((prev) => [
      ...prev.filter((step) => step !== "shipping"),
      "shipping",
    ]);
    setCurrentStep("payment");
    setExpandedSections({
      shipping: false,
      payment: true,
      review: false,
    });
  };

  const handlePaymentSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!validatePaymentData()) {
      return;
    }

    setCompletedSteps((prev) => [
      ...prev.filter((step) => step !== "payment"),
      "payment",
    ]);
    setCurrentStep("review");
    setExpandedSections({
      shipping: false,
      payment: false,
      review: true,
    });
  };

  const handlePlaceOrder = async () => {
    if (!cart || !user) {
      toast.error("Unable to place order. Please try again.");
      return;
    }

    if (!agreedToTerms) {
      toast.error("Please agree to the Terms of Service and Privacy Policy");
      return;
    }

    setIsPlacingOrder(true);

    try {
      const shippingAddress: Address = {
        firstName: shippingData.firstName,
        lastName: shippingData.lastName,
        phone: shippingData.phone,
        street:
          shippingData.street +
          (shippingData.apartmentNumber
            ? `, ${shippingData.apartmentNumber}`
            : ""),
        city: shippingData.city,
        state: shippingData.state,
        zipCode: shippingData.zipCode,
        country: shippingData.country,
      };

      const billingAddress = shippingData.sameAsBilling
        ? shippingAddress
        : {
            ...shippingAddress,
          };

      const paymentDetails =
        paymentData.paymentMethod === "CREDIT_CARD" ||
        paymentData.paymentMethod === "DEBIT_CARD"
          ? {
              cardNumber: paymentData.cardNumber.replace(/\s/g, ""),
              cardHolderName: paymentData.cardHolderName,
              expiryMonth: parseInt(paymentData.expiryMonth),
              expiryYear: parseInt(paymentData.expiryYear),
              cvv: paymentData.cvv,
            }
          : undefined;

      const checkoutRequest: CheckoutRequest = {
        paymentMethod: paymentData.paymentMethod,
        shippingAddress,
        billingAddress,
        notes: "",
        paymentDetails,
      };

      const createdOrder = await orderService.checkout(checkoutRequest);

      setOrder(createdOrder);
      setCompletedSteps((prev) => [...prev, "review"]);
      setCurrentStep("success");

      toast.success(
        `Order placed successfully! Order #${createdOrder.orderNumber}`
      );
    } catch (error: any) {
      console.error("Error placing order:", error);

      let errorMessage = "Failed to place order. Please try again.";

      if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error.response?.status === 400) {
        errorMessage = "Invalid order data. Please check your information.";
      } else if (error.response?.status === 401) {
        errorMessage = "Please log in to place an order.";
        router.push("/auth/login");
        return;
      }

      toast.error(errorMessage);
    } finally {
      setIsPlacingOrder(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-green-50 flex items-center justify-center">
        <div className="text-center">
          <div className="relative">
            <div className="w-20 h-20 border-4 border-purple-200 border-t-purple-600 rounded-full animate-spin mx-auto mb-4"></div>
            <Sparkles className="h-8 w-8 text-green-500 absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2" />
          </div>
          <p className="text-gray-700 font-medium">Loading your checkout...</p>
        </div>
      </div>
    );
  }

  if (currentStep === "success" && order) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-green-50 flex items-center justify-center p-4">
        <div className="max-w-md mx-auto bg-white rounded-2xl shadow-2xl p-8 text-center relative overflow-hidden">
          {/* Decorative Elements */}
          <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-purple-600 via-green-500 to-purple-600"></div>
          <div className="absolute -top-20 -right-20 w-40 h-40 bg-purple-200 rounded-full opacity-20"></div>
          <div className="absolute -bottom-20 -left-20 w-40 h-40 bg-green-200 rounded-full opacity-20"></div>

          <div className="relative z-10">
            <div className="w-20 h-20 bg-gradient-to-br from-green-400 to-green-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg transform hover:scale-110 transition-transform">
              <CheckCircle2 className="h-10 w-10 text-white" />
            </div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-green-600 bg-clip-text text-transparent mb-3">
              Order Placed Successfully!
            </h1>
            <p className="text-gray-600 mb-6 leading-relaxed">
              Thank you for your order. We'll send you a confirmation email
              shortly with all the details.
            </p>

            <div className="bg-gradient-to-br from-purple-50 to-green-50 rounded-xl p-5 mb-8 border border-purple-100">
              <p className="text-sm text-gray-600 mb-1">Order Number</p>
              <p className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-green-600 bg-clip-text text-transparent">
                {order.orderNumber}
              </p>
            </div>

            <div className="space-y-3">
              <button
                onClick={() => router.push("/orders")}
                className="w-full bg-gradient-to-r from-purple-600 to-purple-700 text-white py-3.5 px-6 rounded-xl hover:from-purple-700 hover:to-purple-800 transition-all duration-300 font-semibold shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
              >
                View Order Details
              </button>
              <button
                onClick={() => router.push("/")}
                className="w-full bg-gradient-to-r from-green-500 to-green-600 text-white py-3.5 px-6 rounded-xl hover:from-green-600 hover:to-green-700 transition-all duration-300 font-semibold shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
              >
                Continue Shopping
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-green-50">
      {/* Back Button */}
      <div className="bg-white/80 backdrop-blur-sm border-b border-purple-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <button
            onClick={() => router.back()}
            className="flex items-center space-x-2 py-4 text-gray-600 hover:text-purple-700 transition-colors group"
          >
            <ArrowLeft className="h-5 w-5 group-hover:-translate-x-1 transition-transform" />
            <span className="text-sm font-medium">Back</span>
          </button>
        </div>
      </div>

      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 via-purple-700 to-green-600 text-white shadow-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center">
                <Sparkles className="h-6 w-6" />
              </div>
              <h1 className="text-3xl font-bold">Secure Checkout</h1>
            </div>
            <div className="flex items-center space-x-3 bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full">
              <Shield className="h-5 w-5" />
              <span className="text-sm font-medium">256-bit Encryption</span>
            </div>
          </div>
        </div>
      </div>

      {/* Progress Steps */}
      <div className="bg-white/80 backdrop-blur-sm border-b border-purple-100 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            {steps.map((step, index) => {
              const isCompleted = completedSteps.includes(step.id);
              const isCurrent = currentStep === step.id;
              const IconComponent = step.icon;

              return (
                <div key={step.id} className="flex items-center">
                  <div className="flex flex-col items-center">
                    <div
                      className={`flex items-center justify-center w-14 h-14 rounded-xl transition-all duration-300 ${
                        isCompleted
                          ? "bg-gradient-to-br from-green-500 to-green-600 text-white shadow-lg scale-105"
                          : isCurrent
                          ? "bg-gradient-to-br from-purple-600 to-purple-700 text-white shadow-lg scale-105 ring-4 ring-purple-200"
                          : "bg-gray-100 text-gray-400"
                      }`}
                    >
                      {isCompleted ? (
                        <CheckCircle2 className="h-7 w-7" />
                      ) : (
                        <IconComponent className="h-7 w-7" />
                      )}
                    </div>
                    <span
                      className={`mt-2 text-sm font-semibold transition-colors ${
                        isCompleted || isCurrent
                          ? "text-gray-900"
                          : "text-gray-400"
                      }`}
                    >
                      {step.name}
                    </span>
                  </div>
                  {index < steps.length - 1 && (
                    <div
                      className={`w-24 h-1 mx-4 rounded-full transition-all duration-300 ${
                        isCompleted
                          ? "bg-gradient-to-r from-green-500 to-purple-600"
                          : "bg-gray-200"
                      }`}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Forms */}
          <div className="lg:col-span-2 space-y-6">
            {/* Shipping Information */}
            <div className="bg-white rounded-2xl shadow-xl border border-purple-100 overflow-hidden transform transition-all duration-300 hover:shadow-2xl">
              <div
                className="p-6 cursor-pointer bg-gradient-to-r from-purple-50 to-green-50 hover:from-purple-100 hover:to-green-100 transition-all"
                onClick={() => toggleSection("shipping")}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-gradient-to-br from-purple-600 to-purple-700 rounded-xl flex items-center justify-center shadow-lg">
                      <MapPin className="h-6 w-6 text-white" />
                    </div>
                    <h3 className="text-xl font-bold bg-gradient-to-r from-purple-700 to-green-600 bg-clip-text text-transparent">
                      Shipping Information
                    </h3>
                  </div>
                  {completedSteps.includes("shipping") && (
                    <CheckCircle2 className="h-6 w-6 text-green-600" />
                  )}
                </div>
              </div>

              {expandedSections.shipping && (
                <div className="px-6 pb-6">
                  <form onSubmit={handleShippingSubmit} className="space-y-5">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                          First Name *
                        </label>
                        <input
                          type="text"
                          required
                          value={shippingData.firstName}
                          onChange={(e) =>
                            setShippingData((prev) => ({
                              ...prev,
                              firstName: e.target.value,
                            }))
                          }
                          className="w-full px-4 py-3 border-2 border-purple-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                          Last Name *
                        </label>
                        <input
                          type="text"
                          required
                          value={shippingData.lastName}
                          onChange={(e) =>
                            setShippingData((prev) => ({
                              ...prev,
                              lastName: e.target.value,
                            }))
                          }
                          className="w-full px-4 py-3 border-2 border-purple-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Email *
                      </label>
                      <input
                        type="email"
                        required
                        value={shippingData.email}
                        onChange={(e) =>
                          setShippingData((prev) => ({
                            ...prev,
                            email: e.target.value,
                          }))
                        }
                        className="w-full px-4 py-3 border-2 border-purple-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Phone *
                      </label>
                      <input
                        type="tel"
                        required
                        value={shippingData.phone}
                        onChange={(e) =>
                          setShippingData((prev) => ({
                            ...prev,
                            phone: e.target.value,
                          }))
                        }
                        className="w-full px-4 py-3 border-2 border-purple-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Street Address *
                      </label>
                      <input
                        type="text"
                        required
                        value={shippingData.street}
                        onChange={(e) =>
                          setShippingData((prev) => ({
                            ...prev,
                            street: e.target.value,
                          }))
                        }
                        className="w-full px-4 py-3 border-2 border-purple-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Apartment, Suite, etc. (Optional)
                      </label>
                      <input
                        type="text"
                        value={shippingData.apartmentNumber || ""}
                        onChange={(e) =>
                          setShippingData((prev) => ({
                            ...prev,
                            apartmentNumber: e.target.value,
                          }))
                        }
                        className="w-full px-4 py-3 border-2 border-purple-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                      />
                    </div>

                    <div className="grid grid-cols-3 gap-4">
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                          City *
                        </label>
                        <input
                          type="text"
                          required
                          value={shippingData.city}
                          onChange={(e) =>
                            setShippingData((prev) => ({
                              ...prev,
                              city: e.target.value,
                            }))
                          }
                          className="w-full px-4 py-3 border-2 border-purple-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                          State *
                        </label>
                        <input
                          type="text"
                          required
                          value={shippingData.state}
                          onChange={(e) =>
                            setShippingData((prev) => ({
                              ...prev,
                              state: e.target.value,
                            }))
                          }
                          className="w-full px-4 py-3 border-2 border-purple-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                          ZIP Code *
                        </label>
                        <input
                          type="text"
                          required
                          value={shippingData.zipCode}
                          onChange={(e) =>
                            setShippingData((prev) => ({
                              ...prev,
                              zipCode: e.target.value,
                            }))
                          }
                          className="w-full px-4 py-3 border-2 border-purple-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                        />
                      </div>
                    </div>

                    <div className="flex items-center space-x-3 bg-purple-50 p-4 rounded-xl">
                      <input
                        type="checkbox"
                        id="sameAsBilling"
                        checked={shippingData.sameAsBilling}
                        onChange={(e) =>
                          setShippingData((prev) => ({
                            ...prev,
                            sameAsBilling: e.target.checked,
                          }))
                        }
                        className="h-5 w-5 text-purple-600 focus:ring-purple-500 border-purple-300 rounded-md"
                      />
                      <label
                        htmlFor="sameAsBilling"
                        className="text-sm font-medium text-gray-700 cursor-pointer"
                      >
                        Use same address for billing
                      </label>
                    </div>

                    <button
                      type="submit"
                      className="w-full bg-gradient-to-r from-purple-600 to-purple-700 text-white py-4 px-6 rounded-xl hover:from-purple-700 hover:to-purple-800 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 transition-all duration-300 font-semibold text-lg shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
                    >
                      Continue to Payment
                    </button>
                  </form>
                </div>
              )}
            </div>

            {/* Payment Information */}
            <div className="bg-white rounded-2xl shadow-xl border border-purple-100 overflow-hidden transform transition-all duration-300 hover:shadow-2xl">
              <div
                className="p-6 cursor-pointer bg-gradient-to-r from-green-50 to-purple-50 hover:from-green-100 hover:to-purple-100 transition-all"
                onClick={() => toggleSection("payment")}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-gradient-to-br from-green-600 to-green-700 rounded-xl flex items-center justify-center shadow-lg">
                      <CreditCard className="h-6 w-6 text-white" />
                    </div>
                    <h3 className="text-xl font-bold bg-gradient-to-r from-green-600 to-purple-700 bg-clip-text text-transparent">
                      Payment Method
                    </h3>
                  </div>
                  {completedSteps.includes("payment") && (
                    <CheckCircle2 className="h-6 w-6 text-green-600" />
                  )}
                </div>
              </div>

              {expandedSections.payment && (
                <div className="px-6 pb-6">
                  <form onSubmit={handlePaymentSubmit} className="space-y-5">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-3">
                        Select Payment Method
                      </label>
                      <div className="space-y-3">
                        <label className="flex items-center p-4 border-2 border-purple-200 rounded-xl cursor-pointer hover:bg-gradient-to-r hover:from-purple-50 hover:to-green-50 transition-all group">
                          <input
                            type="radio"
                            name="paymentMethod"
                            value="CREDIT_CARD"
                            checked={
                              paymentData.paymentMethod === "CREDIT_CARD"
                            }
                            onChange={(e) =>
                              setPaymentData((prev) => ({
                                ...prev,
                                paymentMethod: e.target.value as any,
                              }))
                            }
                            className="h-5 w-5 text-purple-600 focus:ring-purple-500 mr-3"
                          />
                          <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-purple-600 rounded-lg flex items-center justify-center mr-3">
                            <CreditCard className="h-5 w-5 text-white" />
                          </div>
                          <span className="font-semibold text-gray-700 group-hover:text-purple-700">Credit Card</span>
                        </label>

                        <label className="flex items-center p-4 border-2 border-purple-200 rounded-xl cursor-pointer hover:bg-gradient-to-r hover:from-purple-50 hover:to-green-50 transition-all group">
                          <input
                            type="radio"
                            name="paymentMethod"
                            value="DEBIT_CARD"
                            checked={paymentData.paymentMethod === "DEBIT_CARD"}
                            onChange={(e) =>
                              setPaymentData((prev) => ({
                                ...prev,
                                paymentMethod: e.target.value as any,
                              }))
                            }
                            className="h-5 w-5 text-purple-600 focus:ring-purple-500 mr-3"
                          />
                          <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-green-600 rounded-lg flex items-center justify-center mr-3">
                            <CreditCard className="h-5 w-5 text-white" />
                          </div>
                          <span className="font-semibold text-gray-700 group-hover:text-green-700">Debit Card</span>
                        </label>

                        <label className="flex items-center p-4 border-2 border-green-200 rounded-xl cursor-pointer hover:bg-gradient-to-r hover:from-green-50 hover:to-purple-50 transition-all group">
                          <input
                            type="radio"
                            name="paymentMethod"
                            value="CASH_ON_DELIVERY"
                            checked={
                              paymentData.paymentMethod === "CASH_ON_DELIVERY"
                            }
                            onChange={(e) =>
                              setPaymentData((prev) => ({
                                ...prev,
                                paymentMethod: e.target.value as any,
                              }))
                            }
                            className="h-5 w-5 text-green-600 focus:ring-green-500 mr-3"
                          />
                          <div className="w-10 h-10 bg-gradient-to-br from-green-600 to-purple-600 rounded-lg flex items-center justify-center mr-3">
                            <Truck className="h-5 w-5 text-white" />
                          </div>
                          <span className="font-semibold text-gray-700 group-hover:text-green-700">Cash on Delivery</span>
                        </label>
                      </div>
                    </div>

                    {(paymentData.paymentMethod === "CREDIT_CARD" ||
                      paymentData.paymentMethod === "DEBIT_CARD") && (
                      <>
                        <div>
                          <label className="block text-sm font-semibold text-gray-700 mb-2">
                            Card Number *
                          </label>
                          <input
                            type="text"
                            required
                            placeholder="1234 5678 9012 3456"
                            value={paymentData.cardNumber}
                            onChange={(e) => {
                              const value = e.target.value
                                .replace(/\D/g, "")
                                .slice(0, 16);
                              const formatted = value.replace(
                                /(\d{4})(?=\d)/g,
                                "$1 "
                              );
                              setPaymentData((prev) => ({
                                ...prev,
                                cardNumber: formatted,
                              }));
                            }}
                            maxLength={19}
                            className="w-full px-4 py-3 border-2 border-green-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-semibold text-gray-700 mb-2">
                            Cardholder Name *
                          </label>
                          <input
                            type="text"
                            required
                            placeholder="John Doe"
                            value={paymentData.cardHolderName}
                            onChange={(e) =>
                              setPaymentData((prev) => ({
                                ...prev,
                                cardHolderName: e.target.value,
                              }))
                            }
                            className="w-full px-4 py-3 border-2 border-green-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all"
                          />
                        </div>

                        <div className="grid grid-cols-3 gap-4">
                          <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                              Expiry Month *
                            </label>
                            <select
                              required
                              value={paymentData.expiryMonth}
                              onChange={(e) =>
                                setPaymentData((prev) => ({
                                  ...prev,
                                  expiryMonth: e.target.value,
                                }))
                              }
                              className="w-full px-4 py-3 border-2 border-green-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all"
                            >
                              <option value="">MM</option>
                              {Array.from({ length: 12 }, (_, i) => i + 1).map(
                                (month) => (
                                  <option
                                    key={month}
                                    value={month.toString().padStart(2, "0")}
                                  >
                                    {month.toString().padStart(2, "0")}
                                  </option>
                                )
                              )}
                            </select>
                          </div>
                          <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                              Expiry Year *
                            </label>
                            <select
                              required
                              value={paymentData.expiryYear}
                              onChange={(e) =>
                                setPaymentData((prev) => ({
                                  ...prev,
                                  expiryYear: e.target.value,
                                }))
                              }
                              className="w-full px-4 py-3 border-2 border-green-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all"
                            >
                              <option value="">YYYY</option>
                              {Array.from(
                                { length: 10 },
                                (_, i) => new Date().getFullYear() + i
                              ).map((year) => (
                                <option key={year} value={year.toString()}>
                                  {year}
                                </option>
                              ))}
                            </select>
                          </div>
                          <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                              CVV *
                            </label>
                            <input
                              type="text"
                              required
                              placeholder="123"
                              value={paymentData.cvv}
                              onChange={(e) =>
                                setPaymentData((prev) => ({
                                  ...prev,
                                  cvv: e.target.value,
                                }))
                              }
                              maxLength={4}
                              className="w-full px-4 py-3 border-2 border-green-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all"
                            />
                          </div>
                        </div>

                        <div className="flex items-center space-x-3 bg-green-50 p-4 rounded-xl">
                          <input
                            type="checkbox"
                            id="saveCard"
                            checked={paymentData.saveCard}
                            onChange={(e) =>
                              setPaymentData((prev) => ({
                                ...prev,
                                saveCard: e.target.checked,
                              }))
                            }
                            className="h-5 w-5 text-green-600 focus:ring-green-500 border-green-300 rounded-md"
                          />
                          <label
                            htmlFor="saveCard"
                            className="text-sm font-medium text-gray-700 cursor-pointer"
                          >
                            Save card for future purchases
                          </label>
                        </div>
                      </>
                    )}

                    <button
                      type="submit"
                      className="w-full bg-gradient-to-r from-green-600 to-green-700 text-white py-4 px-6 rounded-xl hover:from-green-700 hover:to-green-800 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 transition-all duration-300 font-semibold text-lg shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
                    >
                      Continue to Review
                    </button>
                  </form>
                </div>
              )}
            </div>

            {/* Review Order */}
            <div className="bg-white rounded-2xl shadow-xl border border-purple-100 overflow-hidden transform transition-all duration-300 hover:shadow-2xl">
              <div
                className="p-6 cursor-pointer bg-gradient-to-r from-purple-50 to-green-50 hover:from-purple-100 hover:to-green-100 transition-all"
                onClick={() => toggleSection("review")}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-gradient-to-br from-purple-600 to-green-600 rounded-xl flex items-center justify-center shadow-lg">
                      <Eye className="h-6 w-6 text-white" />
                    </div>
                    <h3 className="text-xl font-bold bg-gradient-to-r from-purple-700 to-green-600 bg-clip-text text-transparent">
                      Review Order
                    </h3>
                  </div>
                </div>
              </div>

              {expandedSections.review && (
                <div className="px-6 pb-6 space-y-6">
                  {/* Shipping Summary */}
                  <div>
                    <h4 className="font-bold text-gray-900 mb-3 flex items-center">
                      <MapPin className="h-5 w-5 mr-2 text-purple-600" />
                      Shipping Address
                    </h4>
                    <div className="p-5 bg-gradient-to-br from-purple-50 to-green-50 rounded-xl border-2 border-purple-100 text-sm">
                      <p className="font-semibold text-gray-900 text-base mb-2">
                        {shippingData.firstName} {shippingData.lastName}
                      </p>
                      <p className="text-gray-700">{shippingData.street}</p>
                      {shippingData.apartmentNumber && (
                        <p className="text-gray-700">{shippingData.apartmentNumber}</p>
                      )}
                      <p className="text-gray-700">
                        {shippingData.city}, {shippingData.state}{" "}
                        {shippingData.zipCode}
                      </p>
                      <p className="text-gray-700">{shippingData.country}</p>
                      <div className="mt-3 pt-3 border-t border-purple-200">
                        <p className="text-gray-600 flex items-center">
                          <Phone className="h-4 w-4 mr-2 text-purple-600" />
                          {shippingData.phone}
                        </p>
                        <p className="text-gray-600 flex items-center mt-1">
                          <Mail className="h-4 w-4 mr-2 text-purple-600" />
                          {shippingData.email}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Payment Summary */}
                  <div>
                    <h4 className="font-bold text-gray-900 mb-3 flex items-center">
                      <CreditCard className="h-5 w-5 mr-2 text-green-600" />
                      Payment Method
                    </h4>
                    <div className="p-5 bg-gradient-to-br from-green-50 to-purple-50 rounded-xl border-2 border-green-100 text-sm">
                      <p className="font-semibold text-gray-900 text-base">
                        {paymentData.paymentMethod === "CREDIT_CARD" &&
                          "Credit Card"}
                        {paymentData.paymentMethod === "DEBIT_CARD" &&
                          "Debit Card"}
                        {paymentData.paymentMethod === "CASH_ON_DELIVERY" &&
                          "Cash on Delivery"}
                        {paymentData.paymentMethod === "PAYPAL" && "PayPal"}
                        {paymentData.paymentMethod === "DIGITAL_WALLET" &&
                          "Digital Wallet"}
                      </p>
                      {(paymentData.paymentMethod === "CREDIT_CARD" ||
                        paymentData.paymentMethod === "DEBIT_CARD") && (
                        <p className="text-gray-600 mt-2 flex items-center">
                          <Lock className="h-4 w-4 mr-2 text-green-600" />
                          •••• •••• •••• {paymentData.cardNumber.slice(-4)}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Order Items */}
                  <div>
                    <h4 className="font-bold text-gray-900 mb-3 flex items-center">
                      <Sparkles className="h-5 w-5 mr-2 text-purple-600" />
                      Order Items
                    </h4>
                    <div className="space-y-3">
                      {cart?.items.map((item) => {
                        const productImage =
                          item.productImage ||
                          item.product?.images?.find((img) => img.isMain)
                            ?.imageUrl;
                        const productName =
                          item.productName || item.product?.name || "Product";

                        return (
                          <div
                            key={item.id}
                            className="flex items-center space-x-4 p-4 bg-gradient-to-r from-purple-50 to-green-50 rounded-xl border border-purple-100 hover:shadow-md transition-shadow"
                          >
                            {productImage ? (
                              <img
                                src={productImage}
                                alt={productName}
                                className="w-16 h-16 object-cover rounded-lg shadow-md"
                              />
                            ) : (
                              <div className="w-16 h-16 bg-gradient-to-br from-purple-200 to-green-200 rounded-lg flex items-center justify-center">
                                <span className="text-gray-500 text-xs font-medium">
                                  No Image
                                </span>
                              </div>
                            )}
                            <div className="flex-1">
                              <p className="font-semibold text-gray-900">
                                {productName}
                              </p>
                              <p className="text-sm text-gray-600">
                                Qty: {item.quantity} × $
                                {item.unitPrice?.toFixed(2) || "0.00"}
                              </p>
                            </div>
                            <p className="font-bold text-lg bg-gradient-to-r from-purple-600 to-green-600 bg-clip-text text-transparent">
                              ${item.totalPrice?.toFixed(2) || "0.00"}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Terms and Conditions */}
                  <div className="border-t-2 border-purple-100 pt-6">
                    <div className="flex items-start space-x-3 mb-6 p-4 bg-gradient-to-r from-purple-50 to-green-50 rounded-xl">
                      <input
                        type="checkbox"
                        id="terms"
                        checked={agreedToTerms}
                        onChange={(e) => setAgreedToTerms(e.target.checked)}
                        className="h-5 w-5 text-purple-600 focus:ring-purple-500 border-purple-300 rounded-md mt-0.5"
                      />
                      <label htmlFor="terms" className="text-sm text-gray-700 leading-relaxed">
                        I agree to the{" "}
                        <a
                          href="/terms"
                          target="_blank"
                          className="text-purple-600 hover:text-purple-700 font-semibold hover:underline"
                        >
                          Terms of Service
                        </a>{" "}
                        and{" "}
                        <a
                          href="/privacy"
                          target="_blank"
                          className="text-green-600 hover:text-green-700 font-semibold hover:underline"
                        >
                          Privacy Policy
                        </a>
                      </label>
                    </div>

                    {/* Security Icons */}
                    <div className="flex items-center justify-center space-x-6 mb-6 p-4 bg-gradient-to-r from-green-50 to-purple-50 rounded-xl border-2 border-green-100">
                      <div className="flex items-center text-sm font-semibold text-gray-700">
                        <div className="w-8 h-8 bg-gradient-to-br from-green-500 to-green-600 rounded-lg flex items-center justify-center mr-2">
                          <Shield className="h-5 w-5 text-white" />
                        </div>
                        Secure Payment
                      </div>
                      <div className="flex items-center text-sm font-semibold text-gray-700">
                        <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-purple-600 rounded-lg flex items-center justify-center mr-2">
                          <Lock className="h-5 w-5 text-white" />
                        </div>
                        SSL Encrypted
                      </div>
                    </div>

                    {/* Place Order Button */}
                    <button
                      onClick={handlePlaceOrder}
                      disabled={isPlacingOrder}
                      className="w-full bg-gradient-to-r from-green-600 via-purple-600 to-green-600 text-white py-4 px-6 rounded-xl hover:from-green-700 hover:via-purple-700 hover:to-green-700 focus:outline-none focus:ring-4 focus:ring-purple-300 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed font-bold text-lg shadow-2xl hover:shadow-3xl transform hover:-translate-y-1 disabled:transform-none"
                    >
                      {isPlacingOrder ? (
                        <span className="flex items-center justify-center">
                          <div className="w-6 h-6 border-3 border-white border-t-transparent rounded-full animate-spin mr-3"></div>
                          Processing Order...
                        </span>
                      ) : (
                        <span className="flex items-center justify-center">
                          <Lock className="h-6 w-6 mr-3" />
                          Place Order Securely
                        </span>
                      )}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right Column - Order Summary (UNCHANGED) */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-sm border p-6 sticky top-4">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Order Summary
              </h3>

              {/* Cart Items */}
              <div className="space-y-4 mb-4">
               {cart?.items.map((item, index) => (
  <div key={`cart-item-${item.id}-${index}`} className="flex items-center space-x-4">
                    {item.productImage && (
                      <img
                        src={item.productImage}
                        alt={item.productName}
                        className="w-16 h-16 object-cover rounded"
                      />
                    )}
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">
                        {item.productName}
                      </p>
                      <p className="text-sm text-gray-600">
                        Qty: {item.quantity}
                      </p>
                    </div>
                    <p className="text-sm font-medium text-gray-900">
                      ${item.totalPrice?.toFixed(2) || "0.00"}
                    </p>
                  </div>
                ))}
              </div>

              <div className="border-t pt-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Subtotal</span>
                  <span className="text-gray-900">
                    ${cart?.subtotal?.toFixed(2) || "0.00"}
                  </span>
                </div>
                {cart?.taxAmount !== undefined && cart?.taxAmount !== null && (
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Tax</span>
                    <span className="text-gray-900">
                      ${cart.taxAmount.toFixed(2)}
                    </span>
                  </div>
                )}
                {cart?.shippingAmount !== undefined &&
                  cart?.shippingAmount !== null && (
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Shipping</span>
                      <span className="text-gray-900">
                        {cart.shippingAmount === 0
                          ? "FREE"
                          : `${cart.shippingAmount.toFixed(2)}`}
                      </span>
                    </div>
                  )}
                <div className="border-t pt-2 flex justify-between font-semibold">
                  <span>Total</span>
                  <span>${cart?.totalPrice?.toFixed(2) || "0.00"}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}