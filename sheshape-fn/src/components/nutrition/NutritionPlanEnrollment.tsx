// src/components/nutrition/NutritionPlanEnrollment.tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { Label } from "@/components/ui/label";
import {
  CheckCircle,
  CreditCard,
  Shield,
  Calendar,
  Users,
  Clock,
  AlertCircle,
  Utensils,
  TrendingUp,
  Heart,
} from "lucide-react";
import { NutritionPlan } from "@/services/nutritionService";
import { nutritionService } from "@/services/nutritionService";
import { useAuth } from "@/context/AuthContext";
import { formatPrice } from "@/lib/utils";
import { toast } from "react-toastify";

interface NutritionPlanEnrollmentProps {
  plan: NutritionPlan;
  trigger?: React.ReactNode;
  onSuccess?: () => void;
}

export function NutritionPlanEnrollment({
  plan,
  trigger,
  onSuccess,
}: NutritionPlanEnrollmentProps) {
  const router = useRouter();
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [isEnrolling, setIsEnrolling] = useState(false);
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [step, setStep] = useState<
    "details" | "payment" | "success" | "already_enrolled"
  >("details");

  const getDurationLabel = (days: number) => {
    if (days <= 7) return `${days} day${days > 1 ? "s" : ""}`;
    if (days <= 30)
      return `${Math.floor(days / 7)} week${
        Math.floor(days / 7) > 1 ? "s" : ""
      }`;
    return `${Math.floor(days / 30)} month${
      Math.floor(days / 30) > 1 ? "s" : ""
    }`;
  };

  const handleStartPlan = () => {
    if (!user) {
      toast.info("Please log in to start this nutrition plan");
      router.push("/login");
      setIsOpen(false);
      return;
    }

    // Redirect to payment page
    router.push(`/nutrition/${plan.id}/payment`);
    setIsOpen(false);
  };

  return (
    <>
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogTrigger asChild>
          {trigger || (
            <Button size="lg" className="w-full">
              <Utensils className="h-5 w-5 mr-2" />
              Start Plan
            </Button>
          )}
        </DialogTrigger>

        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-2xl">
              {step === "details" && "Start Your Nutrition Journey"}
              {step === "payment" && "Processing..."}
              {step === "success" && "Welcome Aboard!"}
              {step === "already_enrolled" && "Already Enrolled"}
            </DialogTitle>
            <DialogDescription>
              {step === "details" && `Get ready to transform with ${plan.title}`}
              {step === "payment" && "Please wait while we set up your plan"}
              {step === "success" && "Your nutrition journey begins now"}
              {step === "already_enrolled" &&
                "You're already enrolled in this plan"}
            </DialogDescription>
          </DialogHeader>

          {step === "details" && renderDetailsStep()}
          {step === "payment" && renderPaymentStep()}
          {step === "success" && renderSuccessStep()}
          {step === "already_enrolled" && renderAlreadyEnrolledStep()}
        </DialogContent>
      </Dialog>
    </>
  );

  function renderDetailsStep() {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3 }}
        className="space-y-6"
      >
        {/* Plan Overview Card */}
        <Card className="border-2 border-primary/20 bg-gradient-to-br from-primary/5 to-secondary/5">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span className="text-xl">{plan.title}</span>
              <Badge variant="default" className="text-base px-4 py-1">
                {formatPrice(plan.price)}
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-neutral-700">{plan.description}</p>

            <div className="grid grid-cols-2 gap-4">
              <div className="flex items-center gap-2 text-sm">
                <Calendar className="h-4 w-4 text-primary" />
                <span>{getDurationLabel(plan.durationDays)} program</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Users className="h-4 w-4 text-primary" />
                <span>Expert nutritionist support</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* What's Included */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Heart className="h-5 w-5 text-primary" />
              What's Included
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3">
              {[
                "Personalized meal plans tailored to your goals",
                "Detailed nutritional guidance and tracking",
                "Expert support from certified nutritionists",
                "Weekly progress reviews and adjustments",
                "Access to exclusive recipes and meal ideas",
                "Community support and motivation",
              ].map((benefit, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="flex items-start gap-2"
                >
                  <CheckCircle className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
                  <span className="text-sm text-neutral-700">{benefit}</span>
                </motion.div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Terms Agreement */}
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <AlertCircle className="h-5 w-5 text-amber-600 flex-shrink-0 mt-0.5" />
            <div className="space-y-2 flex-1">
              <p className="text-sm text-amber-900 font-medium">
                Important Information
              </p>
              <p className="text-sm text-amber-800">
                This is a one-time payment for {getDurationLabel(plan.durationDays)} access to personalized nutrition guidance, meal plans, and expert support.
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-start gap-3 p-4 bg-neutral-50 rounded-lg">
          <Checkbox
            id="terms"
            checked={agreedToTerms}
            onCheckedChange={(checked) => setAgreedToTerms(checked as boolean)}
          />
          <Label
            htmlFor="terms"
            className="text-sm leading-relaxed cursor-pointer"
          >
            I understand this is a one-time payment for {getDurationLabel(plan.durationDays)} access to this nutrition plan. I agree to the terms and conditions.
          </Label>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3">
          <Button
            variant="outline"
            onClick={() => setIsOpen(false)}
            className="flex-1"
          >
            Cancel
          </Button>
          <Button
            onClick={handleStartPlan}
            disabled={!agreedToTerms}
            className="flex-1"
          >
            <CreditCard className="h-4 w-4 mr-2" />
            Continue to Payment
          </Button>
        </div>

        {/* Security Notice */}
        <div className="flex items-center justify-center text-xs text-neutral-500">
          <Shield className="h-3 w-3 mr-1" />
          Secure payment powered by Stripe
        </div>
      </motion.div>
    );
  }

  function renderPaymentStep() {
    return (
      <motion.div
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.3 }}
        className="text-center py-8"
      >
        <div className="bg-primary/10 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
          <LoadingSpinner size="lg" />
        </div>
        <h3 className="text-lg font-semibold mb-2">Setting Up Your Plan</h3>
        <p className="text-neutral-600 mb-4">
          Please wait while we prepare your personalized nutrition journey...
        </p>
        <div className="text-sm text-neutral-500">Do not close this window</div>
      </motion.div>
    );
  }

  function renderSuccessStep() {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3 }}
        className="text-center py-8"
      >
        <div className="bg-green-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
          <CheckCircle className="h-8 w-8 text-green-600" />
        </div>
        <h3 className="text-lg font-semibold mb-2">Enrollment Successful!</h3>
        <p className="text-neutral-600 mb-4">
          Welcome to <strong>{plan.title}</strong>! Your personalized nutrition journey starts now.
        </p>
        <div className="space-y-3 my-6">
          <div className="flex items-center justify-center gap-2 text-sm text-neutral-600">
            <CheckCircle className="h-4 w-4 text-green-600" />
            <span>Access granted to all meal plans</span>
          </div>
          <div className="flex items-center justify-center gap-2 text-sm text-neutral-600">
            <CheckCircle className="h-4 w-4 text-green-600" />
            <span>Nutritionist support activated</span>
          </div>
          <div className="flex items-center justify-center gap-2 text-sm text-neutral-600">
            <CheckCircle className="h-4 w-4 text-green-600" />
            <span>Progress tracking enabled</span>
          </div>
        </div>
        <Button
          onClick={() => {
            setIsOpen(false);
            router.push("/my-nutrition");
            if (onSuccess) onSuccess();
          }}
          className="w-full"
        >
          <TrendingUp className="h-4 w-4 mr-2" />
          Go to My Nutrition Dashboard
        </Button>
      </motion.div>
    );
  }

  function renderAlreadyEnrolledStep() {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3 }}
        className="text-center py-8"
      >
        <div className="bg-blue-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
          <CheckCircle className="h-8 w-8 text-blue-600" />
        </div>
        <h3 className="text-lg font-semibold mb-2">Already Enrolled</h3>
        <p className="text-neutral-600 mb-6">
          You're already enrolled in <strong>{plan.title}</strong>. Continue your nutrition journey from your dashboard.
        </p>
        <Button
          onClick={() => {
            setIsOpen(false);
            router.push("/my-nutrition");
          }}
          className="w-full"
        >
          Go to My Nutrition Dashboard
        </Button>
      </motion.div>
    );
  }
}