'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import * as nutritionistServiceExport from '@/services/nutritionistService';
import * as mealServiceExport from '@/services/mealService';
import { Meal } from '@/types/meal';
import { UserNutritionPlan } from '@/services/nutritionService';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Skeleton } from '@/components/ui/skeleton';
import { Calendar } from '@/components/ui/Calendar';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { 
  Search,
  Calendar as CalendarIcon,
  User,
  CheckCircle2,
  CalendarPlus,
  Utensils,
  ChefHat
} from 'lucide-react';
import { toast } from 'react-toastify';
import { getInitials, formatDate } from '@/lib/utils';

const nutritionistService = nutritionistServiceExport.nutritionistService;
const mealService = mealServiceExport.mealService;

export default function PlanMealsPage() {
  const { user } = useAuth();
  const [clients, setClients] = useState<UserNutritionPlan[]>([]);
  const [filteredClients, setFilteredClients] = useState<UserNutritionPlan[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [selectedClient, setSelectedClient] = useState<UserNutritionPlan | null>(null);
  const [showAssignDialog, setShowAssignDialog] = useState(false);
  const [meals, setMeals] = useState<Meal[]>([]);
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [selectedMealType, setSelectedMealType] = useState<string>('');
  const [selectedMeal, setSelectedMeal] = useState<number | null>(null);

  useEffect(() => {
    if (user) {
      fetchClients();
      fetchMeals();
    }
  }, [user]);

  useEffect(() => {
    filterClients();
  }, [clients, searchQuery]);

  const fetchClients = async () => {
    setIsLoading(true);
    try {
      const clientsData = await nutritionistService.getMyClients(user!.id);
      const activeClients = clientsData.filter((c: UserNutritionPlan) => c.status === 'ACTIVE');
      setClients(activeClients);
      setFilteredClients(activeClients);
    } catch (error) {
      console.error('Failed to fetch clients:', error);
      toast.error('Failed to load clients');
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

  const handleAssignMeal = async () => {
  if (!selectedClient || !selectedMeal || !selectedMealType) {
    toast.error('Please select a meal and meal type');
    return;
  }

  try {
    const dateStr = selectedDate.toISOString().split('T')[0];
    await nutritionistService.assignMealToClient(
      selectedClient.userId,
      selectedMeal,
      dateStr,
      selectedClient.planId,
      selectedMealType // ✅ Pass the selected meal type
    );
    toast.success('Meal assigned successfully!');
    setShowAssignDialog(false);
    setSelectedMeal(null);
    setSelectedMealType('');
  } catch (error) {
    console.error('Failed to assign meal:', error);
    toast.error('Failed to assign meal');
  }
};
  const getDaysArray = (client: UserNutritionPlan) => {
    if (!client.plan) return [];
    
    const days = [];
    const purchaseDate = new Date(client.purchaseDate);
    for (let i = 0; i < client.plan.durationDays; i++) {
      const date = new Date(purchaseDate);
      date.setDate(date.getDate() + i);
      days.push(date);
    }
    return days;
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
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Plan Meals for Clients</h1>
          <p className="text-neutral-600 mt-1">
            Assign meals to your clients' nutrition plans
          </p>
        </div>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-neutral-400 h-4 w-4" />
        <Input
          type="text"
          placeholder="Search clients by name, email..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Clients Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredClients.map((client) => (
          <Card key={client.id} className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-center gap-4">
                <Avatar className="h-12 w-12">
                  <AvatarImage src={client.user?.profile?.profileImage} />
                  <AvatarFallback>
                    {getInitials(getClientDisplayName(client))}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <CardTitle className="text-lg">
                    {getClientDisplayName(client)}
                  </CardTitle>
                  <p className="text-sm text-neutral-600">{client.user?.email || 'No email'}</p>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-2 text-sm">
                <Utensils className="h-4 w-4 text-neutral-500" />
                <span className="font-medium">{client.plan?.title || 'Unknown Plan'}</span>
              </div>

              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <CalendarIcon className="h-4 w-4 text-neutral-500" />
                  <span>{client.plan?.durationDays || 0} days</span>
                </div>
                <Badge variant={client.status === 'ACTIVE' ? 'default' : 'secondary'}>
                  {client.status}
                </Badge>
              </div>

              <div className="pt-2 border-t">
                <p className="text-xs text-neutral-500 mb-2">
                  Purchased: {formatDate(client.purchaseDate)}
                </p>
                <Dialog open={showAssignDialog && selectedClient?.id === client.id} 
                        onOpenChange={(open) => {
                          setShowAssignDialog(open);
                          if (open) setSelectedClient(client);
                        }}>
                  <DialogTrigger asChild>
                    <Button 
                      className="w-full" 
                      size="sm"
                      onClick={() => setSelectedClient(client)}
                    >
                      <CalendarPlus className="mr-2 h-4 w-4" />
                      Assign Meals
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                    <DialogHeader>
                      <DialogTitle>
                        Assign Meal to {selectedClient ? getClientDisplayName(selectedClient) : 'Client'}
                      </DialogTitle>
                      <DialogDescription>
                        Select a date and meal to add to the client's nutrition plan
                      </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-6">
                      {/* Date Selection */}
                      <div>
                        <label className="text-sm font-medium mb-2 block">
                          Select Date
                        </label>
                        <Calendar
                          mode="single"
                          selected={selectedDate}
                          onSelect={(date) => date && setSelectedDate(date)}
                          className="rounded-md border"
                          disabled={(date) => {
                            if (!selectedClient?.plan) return true;
                            const purchaseDate = new Date(selectedClient.purchaseDate);
                            const expiryDate = new Date(selectedClient.expiryDate);
                            return date < purchaseDate || date > expiryDate;
                          }}
                        />
                      </div>

                      {/* Meal Type Selection */}
                      <div>
                        <label className="text-sm font-medium mb-2 block">
                          Meal Type
                        </label>
                        <Select value={selectedMealType} onValueChange={setSelectedMealType}>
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

                      {/* Meal Selection */}
                      <div>
                        <label className="text-sm font-medium mb-2 block">
                          Select Meal
                        </label>
                        <div className="grid grid-cols-1 gap-3 max-h-64 overflow-y-auto">
                          {meals.length === 0 ? (
                            <p className="text-sm text-neutral-500 text-center py-4">
                              No meals available. Create meals first.
                            </p>
                          ) : (
                            meals.map((meal) => (
                              <div
                                key={meal.id}
                                onClick={() => setSelectedMeal(meal.id)}
                                className={`p-3 border rounded-lg cursor-pointer transition-all ${
                                  selectedMeal === meal.id
                                    ? 'border-pink-500 bg-pink-50'
                                    : 'border-neutral-200 hover:border-neutral-300'
                                }`}
                              >
                                <div className="flex items-center justify-between">
                                  <div className="flex-1">
                                    <p className="font-medium">{meal.name}</p>
                                    <p className="text-sm text-neutral-600">
                                      {meal.calories} cal • {meal.protein}g protein
                                    </p>
                                  </div>
                                  {selectedMeal === meal.id && (
                                    <CheckCircle2 className="h-5 w-5 text-pink-500" />
                                  )}
                                </div>
                              </div>
                            ))
                          )}
                        </div>
                      </div>

                      {/* Action Buttons */}
                      <div className="flex gap-3 pt-4">
                        <Button
                          variant="outline"
                          className="flex-1"
                          onClick={() => {
                            setShowAssignDialog(false);
                            setSelectedMeal(null);
                            setSelectedMealType('');
                          }}
                        >
                          Cancel
                        </Button>
                        <Button
                          className="flex-1"
                          onClick={handleAssignMeal}
                          disabled={!selectedMeal || !selectedMealType}
                        >
                          Assign Meal
                        </Button>
                      </div>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredClients.length === 0 && searchQuery && (
        <div className="text-center py-12">
          <User className="h-12 w-12 text-neutral-300 mx-auto mb-4" />
          <p className="text-neutral-600">No clients found matching "{searchQuery}"</p>
        </div>
      )}
    </div>
  );
}