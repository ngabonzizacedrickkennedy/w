"use client";

import { use, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { ArrowLeft, CreditCard, Shield, Utensils } from "lucide-react";
import { api } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { formatPrice } from "@/lib/utils";
import { toast } from "react-toastify";
import { paymentMethodService, PaymentMethod } from "@/services/paymentMethodService";
import { clientPaymentAccountService, ClientPaymentAccount } from "@/services/clientPaymentAccountService";
import Image from "next/image";

interface NutritionPlan {
  id: number;
  name: string;
  description: string;
  nutritionistName: string;
  nutritionistId: number;
  price: number;
  currency: string;
  duration: number;
}

export default function NutritionPaymentPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const { user } = useAuth();

  const [plan, setPlan] = useState<NutritionPlan | null>(null);
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
  const [clientAccounts, setClientAccounts] = useState<ClientPaymentAccount[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  
  const [selectedPaymentMethodId, setSelectedPaymentMethodId] = useState<number | null>(null);
  const [selectedClientAccountId, setSelectedClientAccountId] = useState<number | null>(null);
  const [manualAccountNumber, setManualAccountNumber] = useState("");

  useEffect(() => {
    if (!user) {
      toast.info("Please log in to access this page");
      router.push("/login");
      return;
    }
    fetchData();
  }, [user]);

  const fetchData = async () => {
    try {
      setIsLoading(true);
      const planRes = await api.get(`/api/nutrition/plans/${id}`);
      setPlan(planRes.data);

      if (planRes.data.nutritionistId) {
        const methodsRes = await paymentMethodService.getPaymentMethodsByOwner(planRes.data.nutritionistId);
        setPaymentMethods(methodsRes);
      }

      const accountsRes = await clientPaymentAccountService.getMyAccounts();
      setClientAccounts(accountsRes);
    } catch (error) {
      console.error("Error fetching data:", error);
      toast.error("Failed to load payment information");
    } finally {
      setIsLoading(false);
    }
  };

  const handleProcessPayment = async () => {
    if (!plan || !user) return;

    if (!selectedPaymentMethodId) {
      toast.error("Please select a payment method");
      return;
    }

    if (!selectedClientAccountId && !manualAccountNumber) {
      toast.error("Please select or enter your payment account number");
      return;
    }

    if (!agreedToTerms) {
      toast.error("Please agree to the terms and conditions");
      return;
    }

    try {
      setIsProcessing(true);

      const checkoutData = {
        checkoutType: 'NUTRITION',
        nutritionPlanId: plan.id,
        paymentMethodId: selectedPaymentMethodId,
        clientPaymentAccountId: selectedClientAccountId,
        paymentAccountNumber: manualAccountNumber || clientAccounts.find(a => a.id === selectedClientAccountId)?.accountNumber,
      };

      await api.post('/api/orders/unified-checkout', checkoutData);

      toast.success("Purchase successful! 🎉");
      setTimeout(() => {
        router.push("/my-nutrition");
      }, 1500);
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Payment failed. Please try again.");
    } finally {
      setIsProcessing(false);
    }
  };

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
      <div className="container mx-auto max-w-4xl">
        <Button variant="ghost" onClick={() => router.back()} className="mb-6">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back
        </Button>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
          <h1 className="text-3xl font-bold">Complete Your Purchase</h1>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Utensils className="h-5 w-5" />
                {plan.name}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600 mb-2">Nutritionist: {plan.nutritionistName}</p>
              <p className="text-sm text-gray-600 mb-2">Duration: {plan.duration} days</p>
              <p className="text-2xl font-bold">{formatPrice(plan.price)}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="h-5 w-5 text-primary" />
                Select Payment Method
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {paymentMethods.length === 0 ? (
                <p className="text-gray-500">No payment methods available</p>
              ) : (
                <div className="grid gap-4">
                  {paymentMethods.map((method) => (
                    <motion.button
                      key={method.id}
                      whileHover={{ scale: 1.02 }}
                      onClick={() => setSelectedPaymentMethodId(method.id)}
                      className={`p-4 rounded-lg border-2 transition-all text-left ${
                        selectedPaymentMethodId === method.id
                          ? "border-primary bg-primary/5"
                          : "border-gray-200 hover:border-gray-300"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        {method.logoUrl && (
                          <Image src={method.logoUrl} alt={method.name} width={40} height={40} className="rounded" />
                        )}
                        <div className="flex-1">
                          <h3 className="font-semibold">{method.name}</h3>
                          <p className="text-sm text-gray-600">{method.type.replace('_', ' ')}</p>
                          <p className="text-xs text-gray-500 font-mono">{method.accountNumber}</p>
                          {method.instructions && (
                            <p className="text-xs text-gray-600 mt-1">{method.instructions}</p>
                          )}
                        </div>
                      </div>
                    </motion.button>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Your Payment Account</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {clientAccounts.length > 0 && (
                <div>
                  <Label>Use Saved Account</Label>
                  <Select value={selectedClientAccountId?.toString()} onValueChange={(val) => {
                    setSelectedClientAccountId(Number(val));
                    setManualAccountNumber("");
                  }}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select an account" />
                    </SelectTrigger>
                    <SelectContent>
                      {clientAccounts.map((account) => (
                        <SelectItem key={account.id} value={account.id.toString()}>
                          {account.accountType.replace('_', ' ')} - {account.accountNumber}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              <div>
                <Label>Or Enter Account Number</Label>
                <Input
                  value={manualAccountNumber}
                  onChange={(e) => {
                    setManualAccountNumber(e.target.value);
                    setSelectedClientAccountId(null);
                  }}
                  placeholder="Enter your account number"
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6 space-y-4">
              <div className="flex items-center space-x-2">
                <Checkbox id="terms" checked={agreedToTerms} onCheckedChange={(checked) => setAgreedToTerms(checked as boolean)} />
                <label htmlFor="terms" className="text-sm">
                  I agree to the terms and conditions
                </label>
              </div>

              <Button
                onClick={handleProcessPayment}
                disabled={isProcessing || !agreedToTerms}
                className="w-full"
              >
                {isProcessing ? "Processing..." : `Pay ${formatPrice(plan.price)}`}
              </Button>

              <div className="flex items-center justify-center gap-2 text-sm text-gray-600">
                <Shield className="h-4 w-4" />
                <span>Secure Payment</span>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}