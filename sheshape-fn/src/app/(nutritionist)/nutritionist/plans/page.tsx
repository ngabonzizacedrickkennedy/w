// src/app/(dashboard)/nutritionist/plans/page.tsx
'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { nutritionService, NutritionPlan } from '@/services/nutritionService';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { 
  Search, 
  Plus, 
  MoreHorizontal, 
  Edit, 
  Users, 
  EyeOff, 
  Eye,
  Trash2,
  Calendar,
  DollarSign
} from 'lucide-react';
import Link from 'next/link';
import { formatPrice } from '@/lib/utils';
import { toast } from 'react-toastify';

export default function NutritionistPlansPage() {
  const { user } = useAuth();
  const [plans, setPlans] = useState<NutritionPlan[]>([]);
  const [filteredPlans, setFilteredPlans] = useState<NutritionPlan[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('all');

  useEffect(() => {
    if (user) {
      fetchPlans();
    }
  }, [user]);

  useEffect(() => {
    filterPlans();
  }, [plans, searchQuery, activeTab]);

  const fetchPlans = async () => {
    setIsLoading(true);
    try {
      const allPlans = await nutritionService.getAllPlans();
      const myPlans = allPlans.filter(p => p.nutritionistId === user?.id);
      setPlans(myPlans);
      setFilteredPlans(myPlans);
    } catch (error) {
      console.error('Failed to fetch plans:', error);
      toast.error('Failed to load nutrition plans');
    } finally {
      setIsLoading(false);
    }
  };

  const filterPlans = () => {
    let result = [...plans];
    
    // Filter by search query
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        (plan) => 
          plan.title.toLowerCase().includes(query) || 
          plan.description.toLowerCase().includes(query)
      );
    }
    
    // Filter by active status
    if (activeTab === 'active') {
      result = result.filter(plan => plan.isActive);
    } else if (activeTab === 'inactive') {
      result = result.filter(plan => !plan.isActive);
    }
    
    setFilteredPlans(result);
  };

  const togglePlanStatus = async (planId: number, currentStatus: boolean) => {
    try {
      if (currentStatus) {
        await nutritionService.deactivatePlan(planId);
      } else {
        await nutritionService.activatePlan(planId);
      }
      
      setPlans(plans.map(plan => 
        plan.id === planId 
          ? { ...plan, isActive: !currentStatus } 
          : plan
      ));
      
      toast.success(`Plan ${currentStatus ? 'deactivated' : 'activated'} successfully`);
    } catch (error) {
      console.error('Failed to update plan status:', error);
      toast.error('Failed to update plan status');
    }
  };

 const deletePlan = async (planId: number) => {
  if (!window.confirm('Are you sure you want to delete this nutrition plan? This action cannot be undone.')) {
    return;
  }
  
  try {
    await nutritionService.deletePlan(planId);
    setPlans(plans.filter(plan => plan.id !== planId));
    toast.success('Nutrition plan deleted successfully');
  } catch (error: any) {
    const validationMessage = error.response?.data?.message || error.backendMessage || 'Failed to delete nutrition plan';
    console.warn('Delete validation:', validationMessage);
    toast.error(validationMessage);
  }
};

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">My Nutrition Plans</h1>
          <p className="text-neutral-600 mt-1">
            Manage and monitor your nutrition programs
          </p>
        </div>
        <Button asChild>
          <Link href="/nutritionist/plans/create">
            <Plus className="h-4 w-4 mr-2" />
            Create Plan
          </Link>
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader className="pb-4">
          <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full md:w-auto">
              <TabsList>
                <TabsTrigger value="all">All Plans ({plans.length})</TabsTrigger>
                <TabsTrigger value="active">
                  Active ({plans.filter(p => p.isActive).length})
                </TabsTrigger>
                <TabsTrigger value="inactive">
                  Inactive ({plans.filter(p => !p.isActive).length})
                </TabsTrigger>
              </TabsList>
            </Tabs>

            <div className="relative w-full md:w-80">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-neutral-500" />
              <Input
                type="text"
                placeholder="Search plans..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
        </CardHeader>

        <CardContent>
          {isLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          ) : filteredPlans.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-neutral-600 mb-4">
                {searchQuery || activeTab !== 'all' 
                  ? 'No plans match your filters.' 
                  : 'You haven\'t created any nutrition plans yet.'}
              </p>
              {!searchQuery && activeTab === 'all' && (
                <Button asChild>
                  <Link href="/nutritionist/plans/create">
                    <Plus className="h-4 w-4 mr-2" />
                    Create Your First Plan
                  </Link>
                </Button>
              )}
            </div>
          ) : (
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Plan Name</TableHead>
                    <TableHead>Duration</TableHead>
                    <TableHead>Price</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredPlans.map((plan) => (
                    <TableRow key={plan.id}>
                      <TableCell>
                        <div className="font-medium">{plan.title}</div>
                        <div className="text-sm text-neutral-500 line-clamp-1">
                          {plan.description}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center text-sm">
                          <Calendar className="h-4 w-4 mr-1 text-neutral-500" />
                          {plan.durationDays} days
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center text-sm font-medium">
                          <DollarSign className="h-4 w-4 mr-1 text-neutral-500" />
                          {formatPrice(plan.price)}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge 
                          variant="outline" 
                          className={plan.isActive 
                            ? "bg-green-100 text-green-800 border-green-200" 
                            : "bg-neutral-100 text-neutral-800 border-neutral-200"
                          }
                        >
                          {plan.isActive ? 'Active' : 'Inactive'}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" className="h-8 w-8 p-0">
                              <span className="sr-only">Open menu</span>
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuLabel>Actions</DropdownMenuLabel>
                            <DropdownMenuItem asChild>
                              <Link href={`/nutritionist/plans/${plan.id}`}>
                                <Eye className="mr-2 h-4 w-4" />
                                View Details
                              </Link>
                            </DropdownMenuItem>
                            <DropdownMenuItem asChild>
                              <Link href={`/nutritionist/plans/edit/${plan.id}`}>
                                <Edit className="mr-2 h-4 w-4" />
                                Edit
                              </Link>
                            </DropdownMenuItem>
                            <DropdownMenuItem asChild>
                              <Link href={`/nutritionist/plans/${plan.id}/clients`}>
                                <Users className="mr-2 h-4 w-4" />
                                View Clients
                              </Link>
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem 
                              onClick={() => togglePlanStatus(plan.id, plan.isActive)}
                            >
                              {plan.isActive ? (
                                <>
                                  <EyeOff className="mr-2 h-4 w-4" />
                                  Deactivate
                                </>
                              ) : (
                                <>
                                  <Eye className="mr-2 h-4 w-4" />
                                  Activate
                                </>
                              )}
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem 
                              onClick={() => deletePlan(plan.id)}
                              className="text-red-600"
                            >
                              <Trash2 className="mr-2 h-4 w-4" />
                              Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}