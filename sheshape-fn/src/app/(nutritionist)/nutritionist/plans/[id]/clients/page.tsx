// src/app/(nutritionist)/nutritionist/plans/[id]/clients/page.tsx
'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { nutritionService, NutritionPlan, UserNutritionPlan } from '@/services/nutritionService';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Skeleton } from '@/components/ui/skeleton';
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
  Mail,
  Calendar,
  CheckCircle2,
  Clock,
  XCircle,
  User
} from 'lucide-react';
import Link from 'next/link';
import { formatDate, getInitials } from '@/lib/utils';
import { toast } from 'react-toastify';

export default function PlanClientsPage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const planId = parseInt(params.id as string);
  
  const [plan, setPlan] = useState<NutritionPlan | null>(null);
  const [clients, setClients] = useState<UserNutritionPlan[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchPlanAndClients();
  }, [planId]);

  const fetchPlanAndClients = async () => {
    setIsLoading(true);
    try {
      // Fetch plan details
      const planData = await nutritionService.getPlanById(planId);
      
      // Check if current user is the owner
      if (planData.nutritionistId !== user?.id) {
        toast.error('You do not have access to this plan');
        router.push('/nutritionist/plans');
        return;
      }
      
      setPlan(planData);
      
      // Fetch clients subscribed to this plan
      const clientsData = await nutritionService.getPlanUsers(planId);
      setClients(clientsData);
    } catch (error) {
      console.error('Failed to fetch plan clients:', error);
      toast.error('Failed to load plan clients');
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      ACTIVE: { variant: 'default' as const, icon: CheckCircle2, color: 'text-green-600' },
      EXPIRED: { variant: 'secondary' as const, icon: Clock, color: 'text-gray-600' },
      CANCELLED: { variant: 'destructive' as const, icon: XCircle, color: 'text-red-600' },
    };

    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.EXPIRED;
    const Icon = config.icon;

    return (
      <Badge variant={config.variant} className="gap-1">
        <Icon className={`h-3 w-3 ${config.color}`} />
        {status}
      </Badge>
    );
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-12 w-64" />
        <Card>
          <CardHeader>
            <Skeleton className="h-6 w-32" />
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[...Array(5)].map((_, i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!plan) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">Plan not found</p>
        <Button asChild className="mt-4">
          <Link href="/nutritionist/plans">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Plans
          </Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <Button variant="ghost" size="sm" asChild className="mb-2">
            <Link href={`/nutritionist/plans/${planId}`}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Plan Details
            </Link>
          </Button>
          <h1 className="text-3xl font-bold">{plan.title} - Clients</h1>
          <p className="text-muted-foreground mt-1">
            {clients.length} {clients.length === 1 ? 'client' : 'clients'} subscribed
          </p>
        </div>
      </div>

      {/* Clients Table */}
      <Card>
        <CardHeader>
          <CardTitle>Subscribed Clients</CardTitle>
        </CardHeader>
        <CardContent>
          {clients.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <User className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No clients have subscribed to this plan yet.</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Client</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Purchase Date</TableHead>
                  <TableHead>Expiry Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {clients.map((client) => (
                  <TableRow key={client.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar className="h-10 w-10">
                          <AvatarImage 
                            src={client.user?.profile?.profileImage} 
                            alt={client.user?.username} 
                          />
                          <AvatarFallback>
                            {getInitials(
                              client.user?.profile?.firstName && client.user?.profile?.lastName
                                ? `${client.user.profile.firstName} ${client.user.profile.lastName}`
                                : client.user?.username || 'U'
                            )}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-medium">
                            {client.user?.profile?.firstName && client.user?.profile?.lastName
                              ? `${client.user.profile.firstName} ${client.user.profile.lastName}`
                              : client.user?.username}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            @{client.user?.username}
                          </p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Mail className="h-4 w-4" />
                        {client.user?.email}
                      </div>
                    </TableCell>
                    <TableCell>{getStatusBadge(client.status)}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2 text-sm">
                        <Calendar className="h-4 w-4 text-muted-foreground" />
                        {formatDate(client.purchaseDate)}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2 text-sm">
                        <Calendar className="h-4 w-4 text-muted-foreground" />
                        {formatDate(client.expiryDate)}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}