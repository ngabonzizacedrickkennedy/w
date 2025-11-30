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
      
      if (data.length === 0) {
        await subscriptionPlanService.initialize();
        const initializedData = await subscriptionPlanService.getAll();
        setPlans(initializedData);
        populateForm(initializedData);
      } else {
        setPlans(data);
        populateForm(data);
      }
    } catch (error: any) {
      toast.error(error?.response?.data?.message || "Failed to load subscription plans");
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
          description: monthlyDescription
        });
      }
      
      if (annual) {
        await subscriptionPlanService.update(annual.id, {
          price: parseFloat(annualPrice),
          description: annualDescription
        });
      }
      
      toast.success("Subscription plans updated successfully! 🎉");
      await loadPlans();
    } catch (error: any) {
      toast.error(error?.response?.data?.message || "Failed to update subscription plans");
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="container-custom py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Subscription Plans Management</h1>
        <p className="text-neutral-600">
          Manage pricing and details for monthly and annual subscription plans
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6 mb-8">
        {/* Monthly Plan Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <Card className="border-2 border-primary/20">
            <CardHeader className="bg-primary/5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Calendar className="h-5 w-5 text-primary" />
                  <CardTitle>Monthly Plan</CardTitle>
                </div>
                <Crown className="h-6 w-6 text-primary" />
              </div>
              <CardDescription>Basic access to programs and nutrition</CardDescription>
            </CardHeader>
            <CardContent className="pt-6 space-y-4">
              <div>
                <Label htmlFor="monthlyPrice">Price (USD)</Label>
                <div className="relative mt-1">
                  <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-neutral-500" />
                  <Input
                    id="monthlyPrice"
                    type="number"
                    step="0.01"
                    min="0"
                    value={monthlyPrice}
                    onChange={(e) => setMonthlyPrice(e.target.value)}
                    className="pl-10"
                    placeholder="19.00"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="monthlyDescription">Description</Label>
                <Textarea
                  id="monthlyDescription"
                  value={monthlyDescription}
                  onChange={(e) => setMonthlyDescription(e.target.value)}
                  rows={3}
                  placeholder="Describe what's included in the monthly plan..."
                />
              </div>

              <div className="pt-4 border-t">
                <p className="text-sm font-medium mb-2">Current Features:</p>
                <ul className="space-y-1 text-sm text-neutral-600">
                  <li className="flex items-center gap-2">
                    <Check className="h-3 w-3 text-primary" />
                    <span>Access to basic gym programs</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="h-3 w-3 text-primary" />
                    <span>Nutrition plans under $20</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="h-3 w-3 text-primary" />
                    <span>Monthly billing</span>
                  </li>
                </ul>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Annual Plan Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.1 }}
        >
          <Card className="border-2 border-primary">
            <CardHeader className="bg-primary/10">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Crown className="h-5 w-5 text-primary" />
                  <CardTitle>Annual Plan</CardTitle>
                </div>
                <span className="text-xs font-semibold text-primary px-2 py-1 bg-primary/20 rounded-full">
                  BEST VALUE
                </span>
              </div>
              <CardDescription>Full access to all premium content</CardDescription>
            </CardHeader>
            <CardContent className="pt-6 space-y-4">
              <div>
                <Label htmlFor="annualPrice">Price (USD)</Label>
                <div className="relative mt-1">
                  <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-neutral-500" />
                  <Input
                    id="annualPrice"
                    type="number"
                    step="0.01"
                    min="0"
                    value={annualPrice}
                    onChange={(e) => setAnnualPrice(e.target.value)}
                    className="pl-10"
                    placeholder="149.00"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="annualDescription">Description</Label>
                <Textarea
                  id="annualDescription"
                  value={annualDescription}
                  onChange={(e) => setAnnualDescription(e.target.value)}
                  rows={3}
                  placeholder="Describe what's included in the annual plan..."
                />
              </div>

              <div className="pt-4 border-t">
                <p className="text-sm font-medium mb-2">Current Features:</p>
                <ul className="space-y-1 text-sm text-neutral-600">
                  <li className="flex items-center gap-2">
                    <Check className="h-3 w-3 text-primary" />
                    <span>All gym programs (no limits)</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="h-3 w-3 text-primary" />
                    <span>All nutrition plans (no limits)</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="h-3 w-3 text-primary" />
                    <span>Premium content access</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="h-3 w-3 text-primary" />
                    <span>Annual billing (save 34%)</span>
                  </li>
                </ul>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      <div className="flex justify-end gap-4">
        <Button variant="outline" onClick={loadPlans} disabled={isSaving}>
          Reset Changes
        </Button>
        <Button onClick={handleSave} disabled={isSaving}>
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
    </div>
  );
}