"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { nutritionistService } from "@/services/nutritionistService";
import { mealService } from "@/services/mealService";
import { UserNutritionPlan } from "@/services/nutritionService";
import { DailyMealPlan, Meal } from "@/types/meal";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Search, Trash2, Edit, ChefHat, Calendar as CalendarIcon, Filter } from "lucide-react";
import { format } from "date-fns";

export default function ManipulateMealsPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [clients, setClients] = useState<UserNutritionPlan[]>([]);
  const [filteredClients, setFilteredClients] = useState<UserNutritionPlan[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [selectedClient, setSelectedClient] = useState<UserNutritionPlan | null>(null);
  const [dateRange, setDateRange] = useState<{ start: Date; end: Date }>({
    start: new Date(),
    end: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
  });
  const [clientMealPlans, setClientMealPlans] = useState<DailyMealPlan[]>([]);
  const [meals, setMeals] = useState<Meal[]>([]);
  const [showUpdateDialog, setShowUpdateDialog] = useState(false);
  const [selectedMealPlan, setSelectedMealPlan] = useState<DailyMealPlan | null>(null);
  const [newMealId, setNewMealId] = useState<number | null>(null);
  const [newMealType, setNewMealType] = useState<string>("");

  useEffect(() => {
    if (user) {
      fetchClients();
      fetchMeals();
    }
  }, [user]);

  useEffect(() => {
    filterClients();
  }, [searchQuery, clients]);

  const fetchClients = async () => {
    try {
      setIsLoading(true);
      const clientsData = await nutritionistService.getMyClients(user!.id);
      setClients(clientsData);
      setFilteredClients(clientsData);
    } catch (error) {
      console.error('Failed to load clients:', error);
      toast({
        title: "Error",
        description: "Failed to load clients",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const fetchMeals = async () => {
    try {
      const mealsData = await mealService.getMealsByNutritionist(user!.id);
      setMeals(mealsData);
    } catch (error) {
      console.error('Failed to fetch meals:', error);
    }
  };

  const fetchClientMealPlans = async (client: UserNutritionPlan) => {
    try {
      const startDate = format(dateRange.start, 'yyyy-MM-dd');
      const endDate = format(dateRange.end, 'yyyy-MM-dd');
      const plans = await nutritionistService.getClientMealPlan(
        client.userId,
        startDate,
        endDate
      );
      setClientMealPlans(plans);
    } catch (error) {
      console.error('Failed to fetch meal plans:', error);
      toast({
        title: "Error",
        description: "Failed to load meal plans",
        variant: "destructive",
      });
    }
  };

  const filterClients = () => {
    if (!searchQuery) {
      setFilteredClients(clients);
      return;
    }

    const query = searchQuery.toLowerCase();
    const filtered = clients.filter(
      (client: UserNutritionPlan) =>
        client.user?.username.toLowerCase().includes(query) ||
        client.user?.email.toLowerCase().includes(query) ||
        client.user?.profile?.firstName?.toLowerCase().includes(query) ||
        client.user?.profile?.lastName?.toLowerCase().includes(query)
    );
    setFilteredClients(filtered);
  };

  const handleSelectClient = (client: UserNutritionPlan) => {
    setSelectedClient(client);
    fetchClientMealPlans(client);
  };

  const handleDeleteMeal = async (dailyMealPlanId: number) => {
    if (!confirm('Are you sure you want to remove this meal?')) return;

    try {
      await nutritionistService.removeMealFromPlan(dailyMealPlanId);
      toast({
        title: "Success",
        description: "Meal removed successfully",
      });
      if (selectedClient) {
        fetchClientMealPlans(selectedClient);
      }
    } catch (error) {
      console.error('Failed to remove meal:', error);
      toast({
        title: "Error",
        description: "Failed to remove meal",
        variant: "destructive",
      });
    }
  };

  const handleOpenUpdateDialog = (mealPlan: DailyMealPlan) => {
    setSelectedMealPlan(mealPlan);
    setNewMealId(mealPlan.meal.id);
    setNewMealType(mealPlan.mealType);
    setShowUpdateDialog(true);
  };

  const handleUpdateMeal = async () => {
    if (!selectedMealPlan || !newMealId || !newMealType) {
      toast({
        title: "Error",
        description: "Please select a meal and meal type",
        variant: "destructive",
      });
      return;
    }

    try {
      await nutritionistService.updateMealInPlan(
        selectedMealPlan.id,
        newMealId,
        newMealType
      );
      toast({
        title: "Success",
        description: "Meal updated successfully",
      });
      setShowUpdateDialog(false);
      if (selectedClient) {
        fetchClientMealPlans(selectedClient);
      }
    } catch (error) {
      console.error('Failed to update meal:', error);
      toast({
        title: "Error",
        description: "Failed to update meal",
        variant: "destructive",
      });
    }
  };

  const getClientDisplayName = (client: UserNutritionPlan): string => {
    if (!client.user) return 'Unknown';
    const firstName = client.user.profile?.firstName;
    const lastName = client.user.profile?.lastName;
    if (firstName && lastName) {
      return `${firstName} ${lastName}`;
    }
    return firstName || client.user.username || 'Unknown';
  };

  const groupByDate = (plans: DailyMealPlan[]) => {
    const grouped = plans.reduce((acc, plan) => {
      const date = plan.planDate;
      if (!acc[date]) {
        acc[date] = [];
      }
      acc[date].push(plan);
      return acc;
    }, {} as Record<string, DailyMealPlan[]>);

    return Object.entries(grouped).sort((a, b) =>
      new Date(a[0]).getTime() - new Date(b[0]).getTime()
    );
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-12 w-64" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  if (clients.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
        <ChefHat className="h-24 w-24 text-neutral-300 mb-4" />
        <h2 className="text-2xl font-bold mb-2">No Active Clients</h2>
        <p className="text-neutral-600 max-w-md">
          You don't have any active clients enrolled in your nutrition plans yet.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Manipulate Client Meals</h1>
        <p className="text-neutral-600">View, update, or remove assigned meals for your clients</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Client Selection */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle>Select Client</CardTitle>
            <div className="relative mt-4">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-400" />
              <Input
                placeholder="Search clients..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
          </CardHeader>
          <CardContent className="space-y-2 max-h-[500px] overflow-y-auto">
            {filteredClients.map((client) => (
              <button
                key={client.id}
                onClick={() => handleSelectClient(client)}
                className={`w-full text-left p-3 rounded-lg border transition-all ${
                  selectedClient?.id === client.id
                    ? 'bg-primary/10 border-primary'
                    : 'hover:bg-neutral-50 border-neutral-200'
                }`}
              >
                <p className="font-medium">{getClientDisplayName(client)}</p>
                <p className="text-sm text-neutral-600">{client.user?.email}</p>
                <p className="text-xs text-neutral-500 mt-1">{client.plan?.title}</p>
              </button>
            ))}
          </CardContent>
        </Card>

        {/* Meal Plans Display */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>
                {selectedClient ? `${getClientDisplayName(selectedClient)}'s Meals` : 'Select a Client'}
              </CardTitle>
              {selectedClient && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => fetchClientMealPlans(selectedClient)}
                >
                  <Filter className="h-4 w-4 mr-2" />
                  Refresh
                </Button>
              )}
            </div>
          </CardHeader>
          <CardContent>
            {!selectedClient ? (
              <div className="text-center py-12 text-neutral-500">
                <CalendarIcon className="h-12 w-12 mx-auto mb-3 text-neutral-300" />
                <p>Select a client to view their meal assignments</p>
              </div>
            ) : clientMealPlans.length === 0 ? (
              <div className="text-center py-12 text-neutral-500">
                <ChefHat className="h-12 w-12 mx-auto mb-3 text-neutral-300" />
                <p>No meals assigned in this date range</p>
              </div>
            ) : (
              <div className="space-y-6 max-h-[600px] overflow-y-auto">
                {groupByDate(clientMealPlans).map(([date, plans]) => (
                  <div key={date}>
                    <h3 className="font-semibold text-lg mb-3">
                      {format(new Date(date), 'EEEE, MMMM d, yyyy')}
                    </h3>
                    <div className="space-y-3">
                      {plans.map((plan) => (
                        <div
                          key={plan.id}
                          className="p-4 border rounded-lg bg-white hover:shadow-md transition-shadow"
                        >
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-2">
                                <span className="px-2 py-1 bg-primary/10 text-primary text-xs font-medium rounded">
                                  {plan.mealType}
                                </span>
                                {plan.isCompleted && (
                                  <span className="px-2 py-1 bg-green-100 text-green-700 text-xs font-medium rounded">
                                    Completed
                                  </span>
                                )}
                              </div>
                              <h4 className="font-medium text-lg">{plan.meal.name}</h4>
                              <p className="text-sm text-neutral-600 mt-1">{plan.meal.description}</p>
                              <div className="flex items-center gap-4 mt-2 text-sm text-neutral-500">
                                <span>{plan.meal.calories} cal</span>
                                <span>P: {plan.meal.protein}g</span>
                                <span>C: {plan.meal.carbs}g</span>
                                <span>F: {plan.meal.fats}g</span>
                              </div>
                            </div>
                            <div className="flex gap-2">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleOpenUpdateDialog(plan)}
                              >
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="destructive"
                                size="sm"
                                onClick={() => handleDeleteMeal(plan.id)}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Update Dialog */}
      <Dialog open={showUpdateDialog} onOpenChange={setShowUpdateDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Update Meal Assignment</DialogTitle>
            <DialogDescription>
              Change the meal or meal type for this assignment
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6">
            <div>
              <label className="text-sm font-medium mb-2 block">Meal Type</label>
              <Select value={newMealType} onValueChange={setNewMealType}>
                <SelectTrigger>
                  <SelectValue placeholder="Select meal type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="BREAKFAST">Breakfast</SelectItem>
                  <SelectItem value="LUNCH">Lunch</SelectItem>
                  <SelectItem value="DINNER">Dinner</SelectItem>
                  <SelectItem value="SNACK">Snack</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">Select New Meal</label>
              <div className="grid grid-cols-1 gap-3 max-h-96 overflow-y-auto">
                {meals.map((meal) => (
                  <button
                    key={meal.id}
                    onClick={() => setNewMealId(meal.id)}
                    className={`text-left p-3 rounded-lg border transition-all ${
                      newMealId === meal.id
                        ? 'bg-primary/10 border-primary'
                        : 'hover:bg-neutral-50 border-neutral-200'
                    }`}
                  >
                    <p className="font-medium">{meal.name}</p>
                    <p className="text-sm text-neutral-600">{meal.description}</p>
                    <p className="text-xs text-neutral-500 mt-1">
                      {meal.calories} cal • P: {meal.protein}g • C: {meal.carbs}g • F: {meal.fats}g
                    </p>
                  </button>
                ))}
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setShowUpdateDialog(false)}>
                Cancel
              </Button>
              <Button onClick={handleUpdateMeal}>Update Meal</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}