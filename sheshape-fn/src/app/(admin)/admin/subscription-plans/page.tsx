"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { Crown, DollarSign, Calendar, Check } from "lucide-react";
import { subscriptionPlanService, SubscriptionPlan } from "@/services/subscriptionPlanService";
import { toast } from "react-toastify";
import { motion } from "framer-motion";

export default function SubscriptionPlansPage() {
  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  
  const [monthlyPrice, setMonthlyPrice] = useState("");
  const [monthlyDescription, setMonthlyDescription] = useState("");
  const [annualPrice, setAnnualPrice] = useState("");
  const [annualDescription, setAnnualDescription] = useState("");

  useEffect(() => {
    loadPlans();
  }, []);

  const loadPlans = async () => {
    try {
      setIsLoading(true);
      const data = await subscriptionPlanService.getAll();
      setPlans(data);
      populateForm(data);
    } catch (error: any) {
      console.error("Failed to load subscription plans:", error);
      toast.error("Failed to load subscription plans. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const populateForm = (data: SubscriptionPlan[]) => {
    const monthly = data.find(p => p.planType === 'MONTHLY');
    const annual = data.find(p => p.planType === 'ANNUAL');
    
    if (monthly) {
      setMonthlyPrice(monthly.price.toString());
      setMonthlyDescription(monthly.description || "");
    }
    
    if (annual) {
      setAnnualPrice(annual.price.toString());
      setAnnualDescription(annual.description || "");
    }
  };

  const handleSave = async () => {
    try {
      setIsSaving(true);
      
      const monthly = plans.find(p => p.planType === 'MONTHLY');
      const annual = plans.find(p => p.planType === 'ANNUAL');
      
      if (monthly) {
        await subscriptionPlanService.update(monthly.id, {
          price: parseFloat(monthlyPrice),
          description: monthlyDescription,
          isActive: true
        });
      }
      
      if (annual) {
        await subscriptionPlanService.update(annual.id, {
          price: parseFloat(annualPrice),
          description: annualDescription,
          isActive: true
        });
      }
      
      toast.success("Subscription plans updated successfully!");
      await loadPlans();
    } catch (error: any) {
      console.error("Failed to update plans:", error);
      toast.error("Failed to update subscription plans. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8 px-4 max-w-6xl">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">Subscription Plans</h1>
          <p className="text-muted-foreground">
            Manage pricing and details for Monthly and Annual subscriptions
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6 mb-8">
          <Card className="border-2 hover:border-primary/50 transition-colors">
            <CardHeader className="space-y-1 pb-4">
              <div className="flex items-center gap-2 mb-2">
                <Calendar className="h-5 w-5 text-primary" />
                <CardTitle className="text-2xl">Monthly Plan</CardTitle>
              </div>
              <CardDescription>
                Basic access plan billed monthly
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="monthlyPrice">Price ($)</Label>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="monthlyPrice"
                    type="number"
                    step="0.01"
                    value={monthlyPrice}
                    onChange={(e) => setMonthlyPrice(e.target.value)}
                    className="pl-9"
                    placeholder="19.00"
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="monthlyDescription">Description</Label>
                <Textarea
                  id="monthlyDescription"
                  value={monthlyDescription}
                  onChange={(e) => setMonthlyDescription(e.target.value)}
                  placeholder="Access to basic programs and nutrition plans..."
                  rows={4}
                />
              </div>

              <div className="pt-4 border-t">
                <h4 className="font-semibold mb-3 text-sm">Plan Features:</h4>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li className="flex items-start gap-2">
                    <Check className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                    <span>Access to programs under ${monthlyPrice || '19.00'}</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                    <span>Access to nutrition plans under ${monthlyPrice || '19.00'}</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                    <span>Monthly billing cycle</span>
                  </li>
                </ul>
              </div>
            </CardContent>
          </Card>

          <Card className="border-2 border-primary/20 hover:border-primary/50 transition-colors">
            <CardHeader className="space-y-1 pb-4">
              <div className="flex items-center gap-2 mb-2">
                <Crown className="h-5 w-5 text-primary" />
                <CardTitle className="text-2xl">Annual Plan</CardTitle>
              </div>
              <CardDescription>
                Premium full access plan billed annually
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="annualPrice">Price ($)</Label>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="annualPrice"
                    type="number"
                    step="0.01"
                    value={annualPrice}
                    onChange={(e) => setAnnualPrice(e.target.value)}
                    className="pl-9"
                    placeholder="149.00"
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="annualDescription">Description</Label>
                <Textarea
                  id="annualDescription"
                  value={annualDescription}
                  onChange={(e) => setAnnualDescription(e.target.value)}
                  placeholder="Full access to all programs, nutrition plans..."
                  rows={4}
                />
              </div>

              <div className="pt-4 border-t">
                <h4 className="font-semibold mb-3 text-sm">Plan Features:</h4>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li className="flex items-start gap-2">
                    <Check className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                    <span>Unlimited access to all programs</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                    <span>Unlimited access to all nutrition plans</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                    <span>Premium content and features</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                    <span>Annual billing (save {monthlyPrice && annualPrice ? Math.round((1 - parseFloat(annualPrice) / (parseFloat(monthlyPrice) * 12)) * 100) : '0'}%)</span>
                  </li>
                </ul>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="flex justify-end gap-4">
          <Button
            variant="outline"
            onClick={loadPlans}
            disabled={isSaving}
          >
            Reset
          </Button>
          <Button
            onClick={handleSave}
            disabled={isSaving || !monthlyPrice || !annualPrice}
            className="min-w-32"
          >
            {isSaving ? (
              <>
                <LoadingSpinner size="sm" className="mr-2" />
                Saving...
              </>
            ) : (
              "Save Changes"
            )}
          </Button>
        </div>
      </motion.div>
    </div>
  );
}