// src/app/(marketing)/nutrition/[id]/payment/page.tsx
"use client";

import { use, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import {
  CreditCard,
  Smartphone,
  Wallet,
  Shield,
  Lock,
  CheckCircle,
  ArrowLeft,
  Clock,
  Utensils,
  TrendingUp,
  Heart,
  Star,
  AlertCircle,
} from "lucide-react";
import { nutritionService, NutritionPlan } from "@/services/nutritionService";
import { useAuth } from "@/context/AuthContext";
import { formatPrice } from "@/lib/utils";
import { toast } from "react-toastify";
import { api } from "@/lib/api";

type PaymentMethod = "CREDIT_CARD" | "DEBIT_CARD" | "PAYPAL" | "DIGITAL_WALLET";

export default function NutritionPaymentPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const { user } = useAuth();

  const [plan, setPlan] = useState<NutritionPlan | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethod>("CREDIT_CARD");
  const [isProcessing, setIsProcessing] = useState(false);
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [showPaymentForm, setShowPaymentForm] = useState(true);

  // Payment form state
  const [cardNumber, setCardNumber] = useState("");
  const [cardHolder, setCardHolder] = useState("");
  const [expiryDate, setExpiryDate] = useState("");
  const [cvv, setCvv] = useState("");
  const [savePaymentMethod, setSavePaymentMethod] = useState(false);

  useEffect(() => {
    if (!user) {
      toast.info("Please log in to access this page");
      router.push("/login");
      return;
    }
    fetchPlan();
  }, [user]);

  const fetchPlan = async () => {
    try {
      setIsLoading(true);
      const response = await nutritionService.getPlanById(Number(id));
      setPlan(response);
    } catch (error) {
      console.error("Error fetching nutrition plan:", error);
      toast.error("Failed to load nutrition plan details");
      router.push("/nutrition");
    } finally {
      setIsLoading(false);
    }
  };

  const formatCardNumberInput = (value: string) => {
    const v = value.replace(/\s+/g, "").replace(/[^0-9]/gi, "");
    const matches = v.match(/\d{4,16}/g);
    const match = (matches && matches[0]) || "";
    const parts = [];
    for (let i = 0, len = match.length; i < len; i += 4) {
      parts.push(match.substring(i, i + 4));
    }
    return parts.length ? parts.join(" ") : v;
  };

  const formatExpiryDate = (value: string) => {
    const v = value.replace(/\s+/g, "").replace(/[^0-9]/gi, "");
    if (v.length >= 2) {
      return v.slice(0, 2) + "/" + v.slice(2, 4);
    }
    return v;
  };

   const handleProcessPayment = async () => {
    if (!plan || !user) return;

    // Validate payment form
    if (selectedMethod === "CREDIT_CARD" || selectedMethod === "DEBIT_CARD") {
      if (!cardNumber || cardNumber.replace(/\s/g, "").length < 13) {
        toast.error("Please enter a valid card number");
        return;
      }
      if (!cardHolder || cardHolder.trim().length < 2) {
        toast.error("Please enter cardholder name");
        return;
      }
      if (!expiryDate || expiryDate.length < 5) {
        toast.error("Please enter expiry date");
        return;
      }
      if (!cvv || cvv.length < 3) {
        toast.error("Please enter CVV");
        return;
      }
    }

    if (!agreedToTerms) {
      toast.error("Please agree to the terms and conditions");
      return;
    }

    try {
      setIsProcessing(true);

      // Check if already enrolled first
      const myPlans = await nutritionService.getMyPlans();
      const isAlreadyEnrolled = myPlans.some(
        (enrollment) => enrollment.planId === plan.id
      );

      if (isAlreadyEnrolled) {
        toast.info("You are already enrolled in this plan. Redirecting...");
        setTimeout(() => {
          router.push("/my-nutrition");
        }, 1500);
        return;
      }

      // Simulate payment processing
      await new Promise((resolve) => setTimeout(resolve, 2000));

      // Purchase nutrition plan
      await nutritionService.purchasePlan(plan.id);

      toast.success("Payment Successful! Welcome to your nutrition journey! 🎉");

      setTimeout(() => {
        router.push("/my-nutrition");
      }, 1500);
    } catch (err: any) {
      const errorMessage = err?.response?.data?.message || "";
      
      if (
        errorMessage.includes("already has this nutrition plan") ||
        errorMessage.includes("already enrolled")
      ) {
        toast.info("You are already enrolled in this plan. Redirecting...");
        setTimeout(() => {
          router.push("/my-nutrition");
        }, 1500);
      } else {
        toast.error("Payment failed. Please try again.");
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const getDurationLabel = (days: number) => {
    if (days <= 7) return `${days} day${days > 1 ? "s" : ""}`;
    if (days <= 30)
      return `${Math.floor(days / 7)} week${Math.floor(days / 7) > 1 ? "s" : ""}`;
    return `${Math.floor(days / 30)} month${Math.floor(days / 30) > 1 ? "s" : ""}`;
  };

  const paymentMethods = [
    {
      id: "CREDIT_CARD" as PaymentMethod,
      name: "Credit Card",
      icon: CreditCard,
      description: "Visa, Mastercard, Amex",
    },
    {
      id: "DEBIT_CARD" as PaymentMethod,
      name: "Debit Card",
      icon: CreditCard,
      description: "All major banks",
    },
    {
      id: "PAYPAL" as PaymentMethod,
      name: "PayPal",
      icon: Wallet,
      description: "Fast & secure",
    },
    {
      id: "DIGITAL_WALLET" as PaymentMethod,
      name: "Digital Wallet",
      icon: Smartphone,
      description: "Apple Pay, Google Pay",
    },
  ];

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!plan) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-white to-secondary/5 py-12 px-4">
      <div className="container mx-auto max-w-6xl">
        {/* Back Button */}
        <Button
          variant="ghost"
          onClick={() => router.back()}
          className="mb-6"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back
        </Button>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Payment Form - Left Side */}
          <div className="lg:col-span-2 space-y-6">
            {/* Header */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-2"
            >
              <h1 className="text-3xl font-bold">Complete Your Purchase</h1>
              <p className="text-neutral-600">
                Choose your preferred payment method to start your nutrition journey
              </p>
            </motion.div>

            {/* Payment Method Selection */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CreditCard className="h-5 w-5 text-primary" />
                    Payment Method
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {paymentMethods.map((method) => (
                      <motion.button
                        key={method.id}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => setSelectedMethod(method.id)}
                        className={`relative p-4 rounded-lg border-2 transition-all ${
                          selectedMethod === method.id
                            ? "border-primary bg-primary/5 shadow-md"
                            : "border-neutral-200 hover:border-neutral-300"
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <method.icon
                            className={`h-6 w-6 flex-shrink-0 ${
                              selectedMethod === method.id
                                ? "text-primary"
                                : "text-neutral-400"
                            }`}
                          />
                          <div className="flex-1 text-left">
                            <div className="font-semibold">{method.name}</div>
                            <div className="text-xs text-neutral-500">
                              {method.description}
                            </div>
                          </div>
                        </div>
                        {selectedMethod === method.id && (
                          <motion.div
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            className="absolute top-2 right-2"
                          >
                            <CheckCircle className="h-5 w-5 text-primary" />
                          </motion.div>
                        )}
                      </motion.button>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Payment Form */}
            <AnimatePresence mode="wait">
              {showPaymentForm &&
                (selectedMethod === "CREDIT_CARD" ||
                  selectedMethod === "DEBIT_CARD") && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ delay: 0.2 }}
                  >
                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <Lock className="h-5 w-5 text-primary" />
                          Card Information
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="space-y-2">
                          <Label htmlFor="cardNumber">Card Number</Label>
                          <Input
                            id="cardNumber"
                            placeholder="1234 5678 9012 3456"
                            value={cardNumber}
                            onChange={(e) =>
                              setCardNumber(formatCardNumberInput(e.target.value))
                            }
                            maxLength={19}
                            disabled={isProcessing}
                          />
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="cardHolder">Cardholder Name</Label>
                          <Input
                            id="cardHolder"
                            placeholder="JOHN DOE"
                            value={cardHolder}
                            onChange={(e) =>
                              setCardHolder(e.target.value.toUpperCase())
                            }
                            disabled={isProcessing}
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label htmlFor="expiryDate">Expiry Date</Label>
                            <Input
                              id="expiryDate"
                              placeholder="MM/YY"
                              value={expiryDate}
                              onChange={(e) =>
                                setExpiryDate(formatExpiryDate(e.target.value))
                              }
                              maxLength={5}
                              disabled={isProcessing}
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="cvv">CVV</Label>
                            <Input
                              id="cvv"
                              type="password"
                              placeholder="123"
                              value={cvv}
                              onChange={(e) =>
                                setCvv(e.target.value.replace(/\D/g, ""))
                              }
                              maxLength={4}
                              disabled={isProcessing}
                            />
                          </div>
                        </div>

                        <div className="flex items-center gap-2 pt-2">
                          <Checkbox
                            id="saveCard"
                            checked={savePaymentMethod}
                            onCheckedChange={(checked) =>
                              setSavePaymentMethod(checked as boolean)
                            }
                            disabled={isProcessing}
                          />
                          <Label
                            htmlFor="saveCard"
                            className="text-sm cursor-pointer"
                          >
                            Save card for future purchases
                          </Label>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                )}
            </AnimatePresence>

            {/* Terms & Conditions */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-start gap-3">
                    <Checkbox
                      id="terms"
                      checked={agreedToTerms}
                      onCheckedChange={(checked) =>
                        setAgreedToTerms(checked as boolean)
                      }
                      disabled={isProcessing}
                    />
                    <Label
                      htmlFor="terms"
                      className="text-sm leading-relaxed cursor-pointer"
                    >
                      I agree to the{" "}
                      <a href="#" className="text-primary hover:underline">
                        Terms of Service
                      </a>{" "}
                      and{" "}
                      <a href="#" className="text-primary hover:underline">
                        Privacy Policy
                      </a>
                      . I understand this is a one-time payment for{" "}
                      {getDurationLabel(plan.durationDays)} access to the nutrition
                      plan.
                    </Label>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Submit Button */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
            >
              <Button
                onClick={handleProcessPayment}
                disabled={!agreedToTerms || isProcessing}
                className="w-full h-14 text-lg font-semibold"
                size="lg"
              >
                {isProcessing ? (
                  <>
                    <LoadingSpinner size="sm" className="mr-2" />
                    Processing Payment...
                  </>
                ) : (
                  <>
                    <Lock className="h-5 w-5 mr-2" />
                    Complete Purchase - {formatPrice(plan.price)}
                  </>
                )}
              </Button>

              <div className="flex items-center justify-center gap-2 mt-4 text-sm text-neutral-500">
                <Shield className="h-4 w-4" />
                <span>Secured by 256-bit SSL encryption</span>
              </div>
            </motion.div>
          </div>

          {/* Order Summary - Right Side */}
          <div className="lg:col-span-1">
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="sticky top-8"
            >
              <Card className="border-2 border-primary/20">
                <CardHeader>
                  <CardTitle>Order Summary</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Plan Details */}
                  <div className="space-y-4">
                    <div>
                      <h3 className="font-semibold text-lg mb-1">{plan.title}</h3>
                      <p className="text-sm text-neutral-600 line-clamp-2">
                        {plan.description}
                      </p>
                    </div>

                    <Separator />

                    {/* Features */}
                    <div className="space-y-3">
                      <div className="flex items-center gap-2 text-sm">
                        <Clock className="h-4 w-4 text-primary" />
                        <span>{getDurationLabel(plan.durationDays)} program</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <Utensils className="h-4 w-4 text-primary" />
                        <span>Personalized meal plans</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <Heart className="h-4 w-4 text-primary" />
                        <span>Expert nutritionist support</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <TrendingUp className="h-4 w-4 text-primary" />
                        <span>Progress tracking & insights</span>
                      </div>
                    </div>

                    <Separator />

                    {/* Pricing */}
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-neutral-600">Subtotal</span>
                        <span>{formatPrice(plan.price)}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-neutral-600">Tax</span>
                        <span>Included</span>
                      </div>
                      <Separator />
                      <div className="flex justify-between text-lg font-bold">
                        <span>Total</span>
                        <span className="text-primary">{formatPrice(plan.price)}</span>
                      </div>
                    </div>
                  </div>

                  {/* Trust Badges */}
                  <div className="bg-gradient-to-br from-primary/5 to-secondary/5 p-4 rounded-lg space-y-3">
                    <div className="flex items-center gap-2 text-sm">
                      <CheckCircle className="h-4 w-4 text-green-600" />
                      <span>Money-back guarantee</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <CheckCircle className="h-4 w-4 text-green-600" />
                      <span>Instant access after purchase</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <CheckCircle className="h-4 w-4 text-green-600" />
                      <span>Cancel anytime</span>
                    </div>
                  </div>

                  {/* Security Notice */}
                  <div className="flex items-start gap-2 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                    <Shield className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
                    <div className="text-xs text-blue-900">
                      <p className="font-medium mb-1">Secure Checkout</p>
                      <p>
                        Your payment information is encrypted and secure. We never
                        store your card details.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}