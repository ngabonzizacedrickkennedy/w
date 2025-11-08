// src/app/(nutritionist)/nutritionist/plans/create/page.tsx
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { nutritionService, NutritionPlanFormData } from '@/services/nutritionService';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { 
  ArrowLeft, 
  Save, 
  Loader2,
  Utensils,
  Calendar,
  DollarSign,
  FileText,
  CheckCircle
} from 'lucide-react';
import Link from 'next/link';
import { toast } from 'react-toastify';
import { motion } from 'framer-motion';

export default function CreateNutritionPlanPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [formData, setFormData] = useState<NutritionPlanFormData>({
    title: '',
    description: '',
    durationDays: 30,
    price: 0,
    isActive: true,
  });

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev: NutritionPlanFormData) => ({
      ...prev,
      [name]: name === 'durationDays' || name === 'price' 
        ? parseFloat(value) || 0 
        : value
    }));
  };

  const handleSwitchChange = (checked: boolean) => {
    setFormData((prev: NutritionPlanFormData) => ({
      ...prev,
      isActive: checked
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validation
    if (!formData.title.trim()) {
      toast.error('Please enter a plan title');
      return;
    }
    
    if (!formData.description.trim()) {
      toast.error('Please enter a plan description');
      return;
    }
    
    if (formData.durationDays <= 0) {
      toast.error('Duration must be greater than 0 days');
      return;
    }
    
    if (formData.price < 0) {
      toast.error('Price cannot be negative');
      return;
    }

    setIsSubmitting(true);
    
    try {
      const createdPlan = await nutritionService.createPlan(formData);
      toast.success('Nutrition plan created successfully!');
      router.push(`/nutritionist/plans/${createdPlan.id}`);
    } catch (error: any) {
      console.error('Failed to create nutrition plan:', error);
      toast.error(error.response?.data?.message || 'Failed to create nutrition plan');
    } finally {
      setIsSubmitting(false);
    }
  };

  const containerVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.4,
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, x: -20 },
    visible: {
      opacity: 1,
      x: 0
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          size="icon"
          asChild
        >
          <Link href="/nutritionist/dashboard">
            <ArrowLeft className="h-5 w-5" />
          </Link>
        </Button>
        <div>
          <h1 className="text-3xl font-bold">Create Nutrition Plan</h1>
          <p className="text-neutral-600 mt-1">
            Design a comprehensive nutrition program for your clients
          </p>
        </div>
      </div>

      <motion.form
        onSubmit={handleSubmit}
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Utensils className="h-5 w-5" />
              Plan Details
            </CardTitle>
            <CardDescription>
              Provide the core information about your nutrition plan
            </CardDescription>
          </CardHeader>
          
          <CardContent className="space-y-6">
            {/* Title */}
            <motion.div variants={itemVariants} className="space-y-2">
              <Label htmlFor="title" className="flex items-center gap-2">
                <FileText className="h-4 w-4" />
                Plan Title *
              </Label>
              <Input
                id="title"
                name="title"
                placeholder="e.g., 30-Day Weight Loss Nutrition Plan"
                value={formData.title}
                onChange={handleInputChange}
                required
                disabled={isSubmitting}
              />
            </motion.div>

            {/* Description */}
            <motion.div variants={itemVariants} className="space-y-2">
              <Label htmlFor="description">
                Description *
              </Label>
              <Textarea
                id="description"
                name="description"
                placeholder="Describe your nutrition plan, its goals, and what clients can expect..."
                value={formData.description}
                onChange={handleInputChange}
                rows={6}
                required
                disabled={isSubmitting}
              />
              <p className="text-xs text-neutral-500">
                Include details about meal types, dietary approach, and expected outcomes
              </p>
            </motion.div>

            {/* Duration and Price Row */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Duration */}
              <motion.div variants={itemVariants} className="space-y-2">
                <Label htmlFor="durationDays" className="flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  Duration (Days) *
                </Label>
                <Input
                  id="durationDays"
                  name="durationDays"
                  type="number"
                  min="1"
                  placeholder="30"
                  value={formData.durationDays}
                  onChange={handleInputChange}
                  required
                  disabled={isSubmitting}
                />
                <p className="text-xs text-neutral-500">
                  How many days will this plan last?
                </p>
              </motion.div>

              {/* Price */}
              <motion.div variants={itemVariants} className="space-y-2">
                <Label htmlFor="price" className="flex items-center gap-2">
                  <DollarSign className="h-4 w-4" />
                  Price (RWF) *
                </Label>
                <Input
                  id="price"
                  name="price"
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="0.00"
                  value={formData.price}
                  onChange={handleInputChange}
                  required
                  disabled={isSubmitting}
                />
                <p className="text-xs text-neutral-500">
                  Set your plan pricing in Rwandan Francs
                </p>
              </motion.div>
            </div>

            {/* Active Status */}
            <motion.div variants={itemVariants} className="flex items-center justify-between p-4 border rounded-lg">
              <div className="space-y-0.5">
                <Label htmlFor="isActive" className="flex items-center gap-2 text-base">
                  <CheckCircle className="h-4 w-4" />
                  Active Status
                </Label>
                <p className="text-sm text-neutral-500">
                  Make this plan immediately available to clients
                </p>
              </div>
              <Switch
                id="isActive"
                checked={formData.isActive}
                onCheckedChange={handleSwitchChange}
                disabled={isSubmitting}
              />
            </motion.div>

            {/* Info Box */}
            <motion.div 
              variants={itemVariants}
              className="bg-blue-50 border border-blue-200 rounded-lg p-4"
            >
              <h4 className="font-medium text-blue-900 mb-2">What's Next?</h4>
              <ul className="text-sm text-blue-800 space-y-1">
                <li>• After creating your plan, you can add detailed meal schedules</li>
                <li>• Upload nutrition guides and recipe documents</li>
                <li>• Set up automated meal plans for different dietary preferences</li>
                <li>• Track client enrollments and progress</li>
              </ul>
            </motion.div>

            {/* Action Buttons */}
            <motion.div 
              variants={itemVariants}
              className="flex gap-4 pt-4"
            >
              <Button
                type="button"
                variant="outline"
                onClick={() => router.back()}
                disabled={isSubmitting}
                className="flex-1"
              >
                Cancel
              </Button>
              
              <Button
                type="submit"
                disabled={isSubmitting}
                className="flex-1"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Creating Plan...
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4 mr-2" />
                    Create Plan
                  </>
                )}
              </Button>
            </motion.div>
          </CardContent>
        </Card>
      </motion.form>
    </div>
  );
}