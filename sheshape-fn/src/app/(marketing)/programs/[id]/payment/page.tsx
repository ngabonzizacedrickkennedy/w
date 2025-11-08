// src/app/(marketing)/programs/[id]/payment/page.tsx
"use client";

import { use, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  CreditCard,
  Shield,
  Check,
  Clock,
  Zap,
  Gift,
  Star,
  Lock,
  TrendingUp,
  Users,
  Award,
  Calendar,
  Wallet,
  ArrowLeft,
  Sparkles,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { api } from "@/lib/api";
import { programService } from "@/services/programService";
import { toast } from "react-toastify";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { formatPrice } from "@/lib/utils";

interface GymProgram {
  id: number;
  title: string;
  description: string;
  difficultyLevel: string;
  durationDays: number;
  price: number;
  category: string;
  imageUrl: string;
  isActive: boolean;
  totalSessions?: number;
  enrolledCount?: number;
}

type PaymentOption = "full" | "trial";
type PaymentMethod = "CREDIT_CARD" | "DEBIT_CARD" | "PAYPAL" | "DIGITAL_WALLET";

export default function ProgramPaymentPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const { user } = useAuth();

  const [program, setProgram] = useState<GymProgram | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedOption, setSelectedOption] = useState<PaymentOption | null>(
    null
  );
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethod>(
    "CREDIT_CARD"
  );
  const [isProcessing, setIsProcessing] = useState(false);
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [showPaymentForm, setShowPaymentForm] = useState(false);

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
    fetchProgram();
  }, [user]);

  const fetchProgram = async () => {
    try {
      setIsLoading(true);
      const response = await api.get(`/api/gym/programs/${id}`);
      setProgram(response.data);
    } catch (error) {
      console.error("Error fetching program:", error);
      toast.error("Failed to load program details");
      router.push("/programs");
    } finally {
      setIsLoading(false);
    }
  };

  const handlePaymentSelection = (option: PaymentOption) => {
    setSelectedOption(option);
    setShowPaymentForm(false);
    setAgreedToTerms(false);
  };

  const handleContinueToPayment = () => {
    if (!agreedToTerms) {
      toast.error("Please agree to the terms and conditions");
      return;
    }
    setShowPaymentForm(true);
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
    if (!program) return;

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

    try {
      setIsProcessing(true);

      // Simulate payment processing
      await new Promise((resolve) => setTimeout(resolve, 2000));

      // Enroll in program
      await programService.purchaseProgram(program.id);

      // Show success message
      toast.success(
        selectedOption === "trial"
          ? "7-Day Free Trial Activated! 🎉"
          : "Payment Successful! Welcome to the program! 🎉"
      );

      // Redirect to my programs
      setTimeout(() => {
        router.push("/my-programs");
      }, 1500);
    } catch (err: any) {
      console.error("Payment error:", err);
      if (
        err?.response?.data?.message?.includes("already has this gym program")
      ) {
        toast.info("You're already enrolled! Redirecting...");
        setTimeout(() => {
          router.push("/my-programs");
        }, 1500);
      } else {
        toast.error("Payment failed. Please try again.");
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const getDifficultyColor = (level: string) => {
    switch (level?.toLowerCase()) {
      case "beginner":
        return "bg-green-100 text-green-800";
      case "intermediate":
        return "bg-yellow-100 text-yellow-800";
      case "advanced":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!program) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-white to-secondary/5 py-12">
      <div className="container mx-auto px-4 max-w-7xl">
        {/* Back Button */}
        <Button
          variant="ghost"
          onClick={() => router.push(`/programs/${id}`)}
          className="mb-6"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Program
        </Button>

        {/* Hero Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <Badge className="mb-4 bg-gradient-to-r from-primary to-secondary text-white border-none px-6 py-2 text-base">
            <Sparkles className="h-4 w-4 mr-2" />
            Choose Your Plan
          </Badge>
          <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
            Start Your Transformation
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Join <strong>{program.title}</strong> and achieve your fitness goals
            with expert guidance
          </p>
        </motion.div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left Column - Payment Options */}
          <div className="lg:col-span-2 space-y-6">
            {/* Payment Options */}
            <div className="grid md:grid-cols-2 gap-6">
              {/* 7-Day Free Trial Card */}
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 }}
              >
                <Card
                  className={`relative overflow-hidden cursor-pointer transition-all duration-300 hover:shadow-2xl ${
                    selectedOption === "trial"
                      ? "ring-4 ring-primary shadow-2xl"
                      : "hover:shadow-lg"
                  }`}
                  onClick={() => handlePaymentSelection("trial")}
                >
                  {/* Popular Badge */}
                  <div className="absolute top-4 right-4">
                    <Badge className="bg-gradient-to-r from-yellow-400 to-orange-500 text-white border-none">
                      <Star className="h-3 w-3 mr-1" />
                      Popular
                    </Badge>
                  </div>

                  <CardHeader className="pb-4">
                    <div className="flex items-center justify-between mb-4">
                      <div className="bg-gradient-to-br from-primary/10 to-secondary/10 p-3 rounded-xl">
                        <Gift className="h-8 w-8 text-primary" />
                      </div>
                      {selectedOption === "trial" && (
                        <CheckCircle2 className="h-8 w-8 text-primary" />
                      )}
                    </div>
                    <CardTitle className="text-2xl">7-Day Free Trial</CardTitle>
                    <div className="flex items-baseline gap-2 mt-2">
                      <span className="text-4xl font-bold text-primary">$0</span>
                      <span className="text-gray-500">for 7 days</span>
                    </div>
                    <p className="text-sm text-gray-600 mt-2">
                      Then {formatPrice(program.price)} one-time payment
                    </p>
                  </CardHeader>

                  <CardContent className="space-y-3">
                    <div className="flex items-start gap-3">
                      <Check className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                      <span className="text-sm">
                        Full access to all program content
                      </span>
                    </div>
                    <div className="flex items-start gap-3">
                      <Check className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                      <span className="text-sm">
                        Cancel anytime during trial period
                      </span>
                    </div>
                    <div className="flex items-start gap-3">
                      <Check className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                      <span className="text-sm">No commitment required</span>
                    </div>
                    <div className="flex items-start gap-3">
                      <Check className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                      <span className="text-sm">
                        Automatic conversion after trial
                      </span>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>

              {/* Full Payment Card */}
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 }}
              >
                <Card
                  className={`relative overflow-hidden cursor-pointer transition-all duration-300 hover:shadow-2xl ${
                    selectedOption === "full"
                      ? "ring-4 ring-secondary shadow-2xl"
                      : "hover:shadow-lg"
                  }`}
                  onClick={() => handlePaymentSelection("full")}
                >
                  {/* Best Value Badge */}
                  <div className="absolute top-4 right-4">
                    <Badge className="bg-gradient-to-r from-green-500 to-emerald-600 text-white border-none">
                      <TrendingUp className="h-3 w-3 mr-1" />
                      Best Value
                    </Badge>
                  </div>

                  <CardHeader className="pb-4">
                    <div className="flex items-center justify-between mb-4">
                      <div className="bg-gradient-to-br from-secondary/10 to-accent1/10 p-3 rounded-xl">
                        <Zap className="h-8 w-8 text-secondary" />
                      </div>
                      {selectedOption === "full" && (
                        <CheckCircle2 className="h-8 w-8 text-secondary" />
                      )}
                    </div>
                    <CardTitle className="text-2xl">Full Access</CardTitle>
                    <div className="flex items-baseline gap-2 mt-2">
                      <span className="text-4xl font-bold text-secondary">
                        {formatPrice(program.price)}
                      </span>
                      <span className="text-gray-500">one-time</span>
                    </div>
                    <p className="text-sm text-gray-600 mt-2">
                      Lifetime access • No recurring fees
                    </p>
                  </CardHeader>

                  <CardContent className="space-y-3">
                    <div className="flex items-start gap-3">
                      <Check className="h-5 w-5 text-secondary mt-0.5 flex-shrink-0" />
                      <span className="text-sm">
                        Instant access to all {program.totalSessions || 0} sessions
                      </span>
                    </div>
                    <div className="flex items-start gap-3">
                      <Check className="h-5 w-5 text-secondary mt-0.5 flex-shrink-0" />
                      <span className="text-sm">
                        Lifetime access • Watch anytime
                      </span>
                    </div>
                    <div className="flex items-start gap-3">
                      <Check className="h-5 w-5 text-secondary mt-0.5 flex-shrink-0" />
                      <span className="text-sm">
                        Progress tracking & achievements
                      </span>
                    </div>
                    <div className="flex items-start gap-3">
                      <Check className="h-5 w-5 text-secondary mt-0.5 flex-shrink-0" />
                      <span className="text-sm">30-day money-back guarantee</span>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            </div>

            {/* Payment Details Section */}
            <AnimatePresence mode="wait">
              {selectedOption && (
                <motion.div
                  key="payment-section"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.3 }}
                >
                  <Card className="shadow-lg">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Lock className="h-5 w-5 text-primary" />
                        Payment Details
                      </CardTitle>
                      <p className="text-sm text-gray-600">
                        Your payment information is secure and encrypted
                      </p>
                    </CardHeader>
                    <CardContent className="space-y-6">
                      {!showPaymentForm ? (
                        <>
                          {/* Payment Method Selection */}
                          <div className="space-y-3">
                            <Label className="text-base font-semibold">
                              Choose Payment Method
                            </Label>
                            <div className="grid grid-cols-2 gap-3">
                              <Card
                                className={`cursor-pointer transition-all ${
                                  selectedMethod === "CREDIT_CARD"
                                    ? "ring-2 ring-primary bg-primary/5"
                                    : "hover:shadow-md"
                                }`}
                                onClick={() => setSelectedMethod("CREDIT_CARD")}
                              >
                                <CardContent className="p-4 flex items-center gap-3">
                                  <CreditCard className="h-6 w-6 text-primary" />
                                  <div>
                                    <p className="font-medium">Credit Card</p>
                                    <p className="text-xs text-gray-500">
                                      Visa, Mastercard, Amex
                                    </p>
                                  </div>
                                </CardContent>
                              </Card>

                              <Card
                                className={`cursor-pointer transition-all ${
                                  selectedMethod === "DEBIT_CARD"
                                    ? "ring-2 ring-primary bg-primary/5"
                                    : "hover:shadow-md"
                                }`}
                                onClick={() => setSelectedMethod("DEBIT_CARD")}
                              >
                                <CardContent className="p-4 flex items-center gap-3">
                                  <CreditCard className="h-6 w-6 text-secondary" />
                                  <div>
                                    <p className="font-medium">Debit Card</p>
                                    <p className="text-xs text-gray-500">
                                      Direct from bank
                                    </p>
                                  </div>
                                </CardContent>
                              </Card>

                              <Card
                                className={`cursor-pointer transition-all ${
                                  selectedMethod === "PAYPAL"
                                    ? "ring-2 ring-primary bg-primary/5"
                                    : "hover:shadow-md"
                                }`}
                                onClick={() => setSelectedMethod("PAYPAL")}
                              >
                                <CardContent className="p-4 flex items-center gap-3">
                                  <Wallet className="h-6 w-6 text-blue-600" />
                                  <div>
                                    <p className="font-medium">PayPal</p>
                                    <p className="text-xs text-gray-500">
                                      Fast & secure
                                    </p>
                                  </div>
                                </CardContent>
                              </Card>

                              <Card
                                className={`cursor-pointer transition-all ${
                                  selectedMethod === "DIGITAL_WALLET"
                                    ? "ring-2 ring-primary bg-primary/5"
                                    : "hover:shadow-md"
                                }`}
                                onClick={() =>
                                  setSelectedMethod("DIGITAL_WALLET")
                                }
                              >
                                <CardContent className="p-4 flex items-center gap-3">
                                  <Wallet className="h-6 w-6 text-green-600" />
                                  <div>
                                    <p className="font-medium">Digital Wallet</p>
                                    <p className="text-xs text-gray-500">
                                      Apple/Google Pay
                                    </p>
                                  </div>
                                </CardContent>
                              </Card>
                            </div>
                          </div>

                          {/* Terms and Conditions */}
                          <div className="space-y-4 pt-4">
                            <Separator />
                            <div className="flex items-start gap-3">
                              <Checkbox
                                id="terms"
                                checked={agreedToTerms}
                                onCheckedChange={(checked) =>
                                  setAgreedToTerms(checked as boolean)
                                }
                              />
                              <Label
                                htmlFor="terms"
                                className="text-sm leading-relaxed cursor-pointer"
                              >
                                I agree to the{" "}
                                <a
                                  href="/terms"
                                  className="text-primary hover:underline"
                                >
                                  Terms of Service
                                </a>{" "}
                                and{" "}
                                <a
                                  href="/privacy"
                                  className="text-primary hover:underline"
                                >
                                  Privacy Policy
                                </a>
                                . I understand this is a{" "}
                                {selectedOption === "trial"
                                  ? "7-day free trial that converts to a one-time payment"
                                  : "one-time payment for lifetime access"}
                                .
                              </Label>
                            </div>

                            <Button
                              size="lg"
                              className="w-full text-lg h-14"
                              disabled={!agreedToTerms}
                              onClick={handleContinueToPayment}
                            >
                              Continue to Payment
                            </Button>
                          </div>
                        </>
                      ) : (
                        <>
                          {/* Payment Form */}
                          <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="space-y-4"
                          >
                            {(selectedMethod === "CREDIT_CARD" ||
                              selectedMethod === "DEBIT_CARD") && (
                              <>
                                <div className="space-y-2">
                                  <Label htmlFor="cardNumber">Card Number</Label>
                                  <div className="relative">
                                    <Input
                                      id="cardNumber"
                                      placeholder="1234 5678 9012 3456"
                                      value={cardNumber}
                                      onChange={(e) =>
                                        setCardNumber(
                                          formatCardNumberInput(e.target.value)
                                        )
                                      }
                                      maxLength={19}
                                      className="h-12"
                                    />
                                    <CreditCard className="absolute right-3 top-3 h-6 w-6 text-gray-400" />
                                  </div>
                                </div>

                                <div className="space-y-2">
                                  <Label htmlFor="cardHolder">
                                    Cardholder Name
                                  </Label>
                                  <Input
                                    id="cardHolder"
                                    placeholder="John Doe"
                                    value={cardHolder}
                                    onChange={(e) =>
                                      setCardHolder(e.target.value)
                                    }
                                    className="h-12"
                                  />
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                  <div className="space-y-2">
                                    <Label htmlFor="expiry">Expiry Date</Label>
                                    <Input
                                      id="expiry"
                                      placeholder="MM/YY"
                                      value={expiryDate}
                                      onChange={(e) =>
                                        setExpiryDate(
                                          formatExpiryDate(e.target.value)
                                        )
                                      }
                                      maxLength={5}
                                      className="h-12"
                                    />
                                  </div>
                                  <div className="space-y-2">
                                    <Label htmlFor="cvv">CVV</Label>
                                    <Input
                                      id="cvv"
                                      placeholder="123"
                                      value={cvv}
                                      onChange={(e) =>
                                        setCvv(e.target.value.replace(/\D/g, ""))
                                      }
                                      maxLength={4}
                                      type="password"
                                      className="h-12"
                                    />
                                  </div>
                                </div>

                                <div className="flex items-center gap-3 pt-2">
                                  <Checkbox
                                    id="savePayment"
                                    checked={savePaymentMethod}
                                    onCheckedChange={(checked) =>
                                      setSavePaymentMethod(checked as boolean)
                                    }
                                  />
                                  <Label
                                    htmlFor="savePayment"
                                    className="text-sm cursor-pointer"
                                  >
                                    Save payment method for future purchases
                                  </Label>
                                </div>
                              </>
                            )}

                            {selectedMethod === "PAYPAL" && (
                              <div className="py-8 text-center">
                                <Wallet className="h-16 w-16 mx-auto text-blue-600 mb-4" />
                                <p className="text-lg font-medium mb-2">
                                  PayPal Payment
                                </p>
                                <p className="text-sm text-gray-600">
                                  You'll be redirected to PayPal to complete your
                                  payment securely
                                </p>
                              </div>
                            )}

                            {selectedMethod === "DIGITAL_WALLET" && (
                              <div className="py-8 text-center">
                                <Wallet className="h-16 w-16 mx-auto text-green-600 mb-4" />
                                <p className="text-lg font-medium mb-2">
                                  Digital Wallet Payment
                                </p>
                                <p className="text-sm text-gray-600">
                                  Choose your preferred wallet: Apple Pay, Google
                                  Pay, or Samsung Pay
                                </p>
                              </div>
                            )}

                            <Separator />

                            <div className="flex gap-3">
                              <Button
                                variant="outline"
                                onClick={() => setShowPaymentForm(false)}
                                className="flex-1"
                                disabled={isProcessing}
                              >
                                Back
                              </Button>
                              <Button
                                size="lg"
                                className="flex-1"
                                onClick={handleProcessPayment}
                                disabled={isProcessing}
                              >
                                {isProcessing ? (
                                  <>
                                    <LoadingSpinner size="sm" className="mr-2" />
                                    Processing...
                                  </>
                                ) : (
                                  <>
                                    <Lock className="h-4 w-4 mr-2" />
                                    Complete Payment
                                  </>
                                )}
                              </Button>
                            </div>
                          </motion.div>
                        </>
                      )}
                    </CardContent>
                  </Card>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Right Column - Order Summary */}
          <div className="lg:col-span-1">
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
              className="sticky top-6 space-y-6"
            >
              {/* Program Summary */}
              <Card className="shadow-lg">
                <CardHeader>
                  <CardTitle>Order Summary</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <h3 className="font-semibold text-lg mb-2">
                      {program.title}
                    </h3>
                    <Badge className={getDifficultyColor(program.difficultyLevel)}>
                      {program.difficultyLevel}
                    </Badge>
                  </div>

                  <Separator />

                  <div className="space-y-3 text-sm">
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">Duration</span>
                      <span className="font-medium">
                        {program.durationDays} days
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">Sessions</span>
                      <span className="font-medium">
                        {program.totalSessions || 0} videos
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">Students</span>
                      <span className="font-medium flex items-center gap-1">
                        <Users className="h-3 w-3" />
                        {program.enrolledCount || 0}
                      </span>
                    </div>
                  </div>

                  <Separator />

                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-600">Subtotal</span>
                      <span>{formatPrice(program.price)}</span>
                    </div>
                    {selectedOption === "trial" && (
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">7-Day Trial Discount</span>
                        <span className="text-green-600 font-medium">
                          -{formatPrice(program.price)}
                        </span>
                      </div>
                    )}
                    <Separator />
                    <div className="flex items-center justify-between text-lg font-bold">
                      <span>Total Today</span>
                      <span className="text-2xl text-primary">
                        {selectedOption === "trial"
                          ? "$0.00"
                          : formatPrice(program.price)}
                      </span>
                    </div>
                    {selectedOption === "trial" && (
                      <p className="text-xs text-gray-500">
                        {formatPrice(program.price)} will be charged after 7 days
                      </p>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Trust Badges */}
              <Card className="bg-gradient-to-br from-primary/5 to-secondary/5 border-primary/20">
                <CardContent className="p-6 space-y-4">
                  <div className="flex items-start gap-3">
                    <Shield className="h-5 w-5 text-primary mt-0.5" />
                    <div>
                      <p className="font-medium text-sm">Secure Payment</p>
                      <p className="text-xs text-gray-600">
                        256-bit SSL encryption
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Award className="h-5 w-5 text-secondary mt-0.5" />
                    <div>
                      <p className="font-medium text-sm">Money-Back Guarantee</p>
                      <p className="text-xs text-gray-600">30-day full refund</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Clock className="h-5 w-5 text-accent1 mt-0.5" />
                    <div>
                      <p className="font-medium text-sm">Instant Access</p>
                      <p className="text-xs text-gray-600">
                        Start training immediately
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Help Section */}
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-start gap-3">
                    <AlertCircle className="h-5 w-5 text-primary mt-0.5" />
                    <div className="space-y-2">
                      <p className="font-medium text-sm">Need Help?</p>
                      <p className="text-xs text-gray-600">
                        Contact our support team at{" "}
                        <a
                          href="mailto:support@sheshape.com"
                          className="text-primary hover:underline"
                        >
                          support@sheshape.com
                        </a>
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