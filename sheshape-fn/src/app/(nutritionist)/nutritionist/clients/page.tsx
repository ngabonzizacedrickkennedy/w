// src/app/(dashboard)/nutritionist/clients/page.tsx
'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { nutritionService, UserNutritionPlan } from '@/services/nutritionService';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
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
  Search, 
  Mail, 
  Calendar,
  CheckCircle2,
  Clock,
  XCircle,
  User
} from 'lucide-react';
import { formatDate, getInitials } from '@/lib/utils';
import { toast } from 'react-toastify';

export default function NutritionistClientsPage() {
  const { user } = useAuth();
  const [allClients, setAllClients] = useState<UserNutritionPlan[]>([]);
  const [filteredClients, setFilteredClients] = useState<UserNutritionPlan[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    if (user) {
      fetchAllClients();
    }
  }, [user]);

  useEffect(() => {
    filterClients();
  }, [allClients, searchQuery, statusFilter]);

  const fetchAllClients = async () => {
    setIsLoading(true);
    try {
      // Get all plans created by this nutritionist
      const plans = await nutritionService.getAllPlans();
      const myPlans = plans.filter(p => p.nutritionistId === user?.id);
      
      // Fetch subscribers for each plan
      const clientsPromises = myPlans.map(plan => 
        nutritionService.getPlanUsers(plan.id)
      );
      
      const clientsArrays = await Promise.all(clientsPromises);
      const allSubscribers = clientsArrays.flat();
      
      setAllClients(allSubscribers);
      setFilteredClients(allSubscribers);
    } catch (error) {
      console.error('Failed to fetch clients:', error);
      toast.error('Failed to load clients');
    } finally {
      setIsLoading(false);
    }
  };

  const filterClients = () => {
    let result = [...allClients];
    
    // Filter by search query
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        (client) => {
          // Guard against undefined user
          if (!client.user) return false;
          
          return client.user.username.toLowerCase().includes(query) || 
          client.user.email.toLowerCase().includes(query) ||
          (client.user.profile?.firstName?.toLowerCase().includes(query)) ||
          (client.user.profile?.lastName?.toLowerCase().includes(query));
        }
      );
    }
    
    // Filter by status
    if (statusFilter !== 'all') {
      result = result.filter(client => client.status === statusFilter);
    }
    
    setFilteredClients(result);
  };

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      ACTIVE: { variant: 'default' as const, icon: CheckCircle2, color: 'text-green-600' },
      EXPIRED: { variant: 'secondary' as const, icon: Clock, color: 'text-neutral-600' },
      CANCELLED: { variant: 'destructive' as const, icon: XCircle, color: 'text-red-600' },
    };

    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.ACTIVE;
    const Icon = config.icon;

    return (
      <Badge variant={config.variant} className="flex items-center gap-1 w-fit">
        <Icon className={`h-3 w-3 ${config.color}`} />
        {status}
      </Badge>
    );
  };

  const activeCount = allClients.filter(c => c.status === 'ACTIVE').length;
  const expiredCount = allClients.filter(c => c.status === 'EXPIRED').length;
  const cancelledCount = allClients.filter(c => c.status === 'CANCELLED').length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">My Clients</h1>
        <p className="text-neutral-600 mt-1">
          Monitor all clients subscribed to your nutrition plans
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-neutral-600">
              Active Clients
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-600">{activeCount}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-neutral-600">
              Expired Subscriptions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-neutral-600">{expiredCount}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-neutral-600">
              Cancelled
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-red-600">{cancelledCount}</div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader className="pb-4">
          <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
            <Tabs value={statusFilter} onValueChange={setStatusFilter} className="w-full md:w-auto">
              <TabsList>
                <TabsTrigger value="all">All ({allClients.length})</TabsTrigger>
                <TabsTrigger value="ACTIVE">Active ({activeCount})</TabsTrigger>
                <TabsTrigger value="EXPIRED">Expired ({expiredCount})</TabsTrigger>
                <TabsTrigger value="CANCELLED">Cancelled ({cancelledCount})</TabsTrigger>
              </TabsList>
            </Tabs>

            <div className="relative w-full md:w-80">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-neutral-500" />
              <Input
                type="text"
                placeholder="Search clients..."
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
          ) : filteredClients.length === 0 ? (
            <div className="text-center py-12">
              <User className="h-12 w-12 mx-auto text-neutral-400 mb-4" />
              <p className="text-neutral-600">
                {searchQuery || statusFilter !== 'all' 
                  ? 'No clients match your filters.' 
                  : 'No clients have subscribed to your plans yet.'}
              </p>
            </div>
          ) : (
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Client</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Plan</TableHead>
                    <TableHead>Purchase Date</TableHead>
                    <TableHead>Expiry Date</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredClients.map((client) => {
                    // Guard against undefined user
                    if (!client.user) return null;
                    
                    return (
                    <TableRow key={client.id}>
                      <TableCell>
                        <div className="flex items-center space-x-3">
                          <Avatar>
                            <AvatarImage src={client.user.profile?.profileImage} />
                            <AvatarFallback>
                              {getInitials(
                                client.user.profile?.firstName && client.user.profile.lastName
                                  ? `${client.user.profile.firstName} ${client.user.profile.lastName}`
                                  : client.user.username
                              )}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-medium">
                              {client.user.profile?.firstName && client.user.profile.lastName
                                ? `${client.user.profile.firstName} ${client.user.profile.lastName}`
                                : client.user.username}
                            </p>
                            <p className="text-xs text-neutral-500">ID: {client.userId}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center text-sm">
                          <Mail className="h-4 w-4 mr-2 text-neutral-500" />
                          {client.user.email}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm font-medium">
                          {client.plan?.title || 'Unknown Plan'}
                        </div>
                        <div className="text-xs text-neutral-500">
                          {client.plan?.durationDays} days
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center text-sm">
                          <Calendar className="h-4 w-4 mr-1 text-neutral-500" />
                          {formatDate(client.purchaseDate)}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center text-sm">
                          <Calendar className="h-4 w-4 mr-1 text-neutral-500" />
                          {formatDate(client.expiryDate)}
                        </div>
                      </TableCell>
                      <TableCell>
                        {getStatusBadge(client.status)}
                      </TableCell>
                    </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}