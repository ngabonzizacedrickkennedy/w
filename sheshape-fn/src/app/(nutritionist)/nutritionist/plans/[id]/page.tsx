// src/app/(nutritionist)/nutritionist/plans/[id]/page.tsx
'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { nutritionService, NutritionPlan, UserNutritionPlan } from '@/services/nutritionService';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { 
  ArrowLeft, 
  Edit,
  Trash2,
  Users,
  Calendar,
  DollarSign,
  CheckCircle,
  XCircle,
  Utensils,
  TrendingUp,
  Clock,
  Mail,
  User
} from 'lucide-react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { formatPrice, formatDate } from '@/lib/utils';
import { toast } from 'react-toastify';

export default function NutritionPlanDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const planId = parseInt(params.id as string);
  
  const [plan, setPlan] = useState<NutritionPlan | null>(null);
  const [subscribers, setSubscribers] = useState<UserNutritionPlan[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    fetchPlanDetails();
  }, [planId]);

  const fetchPlanDetails = async () => {
    setIsLoading(true);
    try {
      const planData = await nutritionService.getPlanById(planId);
      
      // Check if current user is the owner
      if (planData.nutritionistId !== user?.id) {
        toast.error('You do not have access to this plan');
        router.push('/nutritionist/plans');
        return;
      }
      
      setPlan(planData);
      
      // Fetch subscribers
      const subscribersData = await nutritionService.getPlanUsers(planId);
      setSubscribers(subscribersData);
    } catch (error) {
      console.error('Failed to fetch plan details:', error);
      toast.error('Failed to load plan details');
      router.push('/nutritionist/plans');
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggleStatus = async () => {
    if (!plan) return;
    
    try {
      if (plan.isActive) {
        await nutritionService.deactivatePlan(plan.id);
        toast.success('Plan deactivated successfully');
      } else {
        await nutritionService.activatePlan(plan.id);
        toast.success('Plan activated successfully');
      }
      
      setPlan({ ...plan, isActive: !plan.isActive });
    } catch (error) {
      console.error('Failed to toggle plan status:', error);
      toast.error('Failed to update plan status');
    }
  };

  const handleDelete = async () => {
    if (!plan) return;
    
    const confirmed = window.confirm(
      `Are you sure you want to delete "${plan.title}"? This action cannot be undone and will affect ${subscribers.length} subscriber(s).`
    );
    
    if (!confirmed) return;
    
    setIsDeleting(true);
    try {
      await nutritionService.deletePlan(plan.id);
      toast.success('Plan deleted successfully');
      router.push('/nutritionist/plans');
    } catch (error: any) {
      console.error('Failed to delete plan:', error);
      toast.error(error.response?.data?.message || 'Failed to delete plan');
    } finally {
      setIsDeleting(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const statusConfig: Record<string, { variant: 'default' | 'secondary' | 'destructive' | 'outline', label: string }> = {
      ACTIVE: { variant: 'default', label: 'Active' },
      EXPIRED: { variant: 'secondary', label: 'Expired' },
      CANCELLED: { variant: 'destructive', label: 'Cancelled' },
    };
    
    const config = statusConfig[status] || { variant: 'outline' as const, label: status };
    return <Badge variant={config.variant}>{config.label}</Badge>;
  };

  if (isLoading) {
    return (
      <div className="space-y-6 max-w-7xl mx-auto">
        <Skeleton className="h-8 w-32" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <Skeleton className="h-64" />
            <Skeleton className="h-96" />
          </div>
          <Skeleton className="h-96" />
        </div>
      </div>
    );
  }

  if (!plan) {
    return null;
  }

  const activeSubscribers = subscribers.filter(s => s.status === 'ACTIVE').length;
  const totalRevenue = activeSubscribers * plan.price;

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            asChild
          >
            <Link href="/nutritionist/plans">
              <ArrowLeft className="h-5 w-5" />
            </Link>
          </Button>
          <div>
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-3xl font-bold">{plan.title}</h1>
              <Badge variant={plan.isActive ? 'default' : 'secondary'}>
                {plan.isActive ? 'Active' : 'Inactive'}
              </Badge>
            </div>
            <p className="text-neutral-600">
              Created on {formatDate(plan.createdAt)}
            </p>
          </div>
        </div>

        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={handleToggleStatus}
          >
            {plan.isActive ? (
              <>
                <XCircle className="h-4 w-4 mr-2" />
                Deactivate
              </>
            ) : (
              <>
                <CheckCircle className="h-4 w-4 mr-2" />
                Activate
              </>
            )}
          </Button>
          
          <Button
            variant="outline"
            asChild
          >
            <Link href={`/nutritionist/plans/edit/${plan.id}`}>
              <Edit className="h-4 w-4 mr-2" />
              Edit
            </Link>
          </Button>
          
          <Button
            variant="destructive"
            onClick={handleDelete}
            disabled={isDeleting}
          >
            <Trash2 className="h-4 w-4 mr-2" />
            Delete
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Plan Details */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Utensils className="h-5 w-5" />
                Plan Details
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h3 className="font-medium text-sm text-neutral-500 mb-1">Description</h3>
                <p className="text-neutral-700">{plan.description}</p>
              </div>
              
              <Separator />
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h3 className="font-medium text-sm text-neutral-500 mb-1">Duration</h3>
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-primary" />
                    <span className="font-semibold">{plan.durationDays} days</span>
                  </div>
                </div>
                
                <div>
                  <h3 className="font-medium text-sm text-neutral-500 mb-1">Price</h3>
                  <div className="flex items-center gap-2">
                    <DollarSign className="h-4 w-4 text-primary" />
                    <span className="font-semibold">{formatPrice(plan.price)}</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Subscribers Table */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                Subscribers ({subscribers.length})
              </CardTitle>
              <CardDescription>
                Manage clients enrolled in this nutrition plan
              </CardDescription>
            </CardHeader>
            <CardContent>
              {subscribers.length === 0 ? (
                <div className="text-center py-12 border rounded-lg bg-neutral-50">
                  <Users className="h-12 w-12 mx-auto text-neutral-400 mb-4" />
                  <p className="text-neutral-600">No subscribers yet</p>
                  <p className="text-sm text-neutral-500 mt-2">
                    Share your plan to start getting subscribers
                  </p>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Client</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Purchase Date</TableHead>
                      <TableHead>Expiry Date</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {subscribers.map((subscriber) => (
                      <TableRow key={subscriber.id}>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                              <User className="h-4 w-4 text-primary" />
                            </div>
                            <div>
                              <div className="font-medium">
                                {subscriber.user?.profile?.firstName} {subscriber.user?.profile?.lastName}
                              </div>
                              <div className="text-xs text-neutral-500">
                                @{subscriber.user?.username}
                              </div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2 text-sm">
                            <Mail className="h-3 w-3 text-neutral-400" />
                            {subscriber.user?.email}
                          </div>
                        </TableCell>
                        <TableCell>{formatDate(subscriber.purchaseDate)}</TableCell>
                        <TableCell>{formatDate(subscriber.expiryDate)}</TableCell>
                        <TableCell>{getStatusBadge(subscriber.status)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Stats Sidebar */}
        <div className="space-y-6">
          {/* Quick Stats */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Quick Stats</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                    <Users className="h-5 w-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-sm text-neutral-600">Active Subscribers</p>
                    <p className="text-2xl font-bold text-blue-600">{activeSubscribers}</p>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
                    <DollarSign className="h-5 w-5 text-green-600" />
                  </div>
                  <div>
                    <p className="text-sm text-neutral-600">Total Revenue</p>
                    <p className="text-2xl font-bold text-green-600">{formatPrice(totalRevenue)}</p>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between p-3 bg-purple-50 rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center">
                    <Calendar className="h-5 w-5 text-purple-600" />
                  </div>
                  <div>
                    <p className="text-sm text-neutral-600">Duration</p>
                    <p className="text-2xl font-bold text-purple-600">{plan.durationDays}</p>
                    <p className="text-xs text-neutral-500">days</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Actions */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button className="w-full" variant="outline" asChild>
                <Link href={`/nutritionist/plans/edit/${plan.id}`}>
                  <Edit className="h-4 w-4 mr-2" />
                  Edit Plan Details
                </Link>
              </Button>
              
              <Button className="w-full" variant="outline" asChild>
                <Link href={`/nutrition/${plan.id}`}>
                  <Utensils className="h-4 w-4 mr-2" />
                  View Public Page
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}