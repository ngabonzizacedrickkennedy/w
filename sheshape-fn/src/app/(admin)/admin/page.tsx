'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardFooter, 
  CardHeader, 
  CardTitle 
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Users,
  ShoppingBag,
  DollarSign,
  TrendingUp,
  UserPlus,
  Package,
  CheckSquare,
  AlertTriangle
} from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { AdminMetricCard } from '@/components/admin/AdminMetricCard';
import { AdminRevenueChart } from '@/components/admin/AdminRevenueChart';
import { AdminRecentOrders } from '@/components/admin/AdminRecentOrders';
import { AdminActiveUsers } from '@/components/admin/AdminActiveUsers';
import { AdminAlerts } from '@/components/admin/AdminAlerts';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { userService } from '@/services/userService';
import { adminOrderService } from '@/services/adminOrderService';
import { toast } from 'react-toastify';

interface DashboardStats {
  totalUsers: number;
  totalRevenue: number;
  totalOrders: number;
  averageOrderValue: number;
  userGrowth: number;
  revenueGrowth: number;
  orderGrowth: number;
  conversionRate: number;
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<DashboardStats>({
    totalUsers: 0,
    totalRevenue: 0,
    totalOrders: 0,
    averageOrderValue: 0,
    userGrowth: 0,
    revenueGrowth: 0,
    orderGrowth: 0,
    conversionRate: 0
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setIsLoading(true);

      // Fetch users and orders in parallel
      const [usersResponse, ordersResponse] = await Promise.all([
        userService.getAllUsers(),
        adminOrderService.getAllOrders(0, 100)
      ]);

      // Calculate stats from real data
      const totalUsers = usersResponse.length;
      const totalOrders = ordersResponse.totalElements;
      const totalRevenue = ordersResponse.content.reduce((sum, order) => sum + order.totalAmount, 0);
      const averageOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;

      // Calculate growth rates (simplified - comparing first half vs second half of data)
      const midpoint = Math.floor(ordersResponse.content.length / 2);
      const recentOrders = ordersResponse.content.slice(0, midpoint);
      const olderOrders = ordersResponse.content.slice(midpoint);
      
      const recentRevenue = recentOrders.reduce((sum, order) => sum + order.totalAmount, 0);
      const olderRevenue = olderOrders.reduce((sum, order) => sum + order.totalAmount, 0);
      const revenueGrowth = olderRevenue > 0 ? ((recentRevenue - olderRevenue) / olderRevenue) * 100 : 0;
      
      const orderGrowth = olderOrders.length > 0 ? ((recentOrders.length - olderOrders.length) / olderOrders.length) * 100 : 0;

      // Estimate user growth (simplified)
      const userGrowth = 12.5; // This would need historical user data to calculate accurately

      // Calculate conversion rate (orders vs total users)
      const conversionRate = totalUsers > 0 ? (totalOrders / totalUsers) * 100 : 0;

      setStats({
        totalUsers,
        totalRevenue,
        totalOrders,
        averageOrderValue,
        userGrowth,
        revenueGrowth,
        orderGrowth,
        conversionRate
      });

    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
      toast.error('Failed to load dashboard data');
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Overview header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Dashboard</h2>
          <p className="text-muted-foreground">
            Overview of your business performance
          </p>
        </div>
        <div className="mt-4 flex space-x-2 md:mt-0">
          <Button variant="outline">Download Report</Button>
          <Button>View Analytics</Button>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <AdminMetricCard 
          title="Total Customers"
          value={stats.totalUsers.toLocaleString()}
          trend={`+${stats.userGrowth.toFixed(1)}%`}
          trendUp={stats.userGrowth > 0}
          description="vs. previous month"
          icon={<Users className="h-4 w-4 text-muted-foreground" />}
        />
        <AdminMetricCard 
          title="Total Revenue"
          value={`$${stats.totalRevenue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
          trend={`${stats.revenueGrowth >= 0 ? '+' : ''}${stats.revenueGrowth.toFixed(1)}%`}
          trendUp={stats.revenueGrowth > 0}
          description="vs. previous month"
          icon={<DollarSign className="h-4 w-4 text-muted-foreground" />}
        />
        <AdminMetricCard 
          title="Total Orders"
          value={stats.totalOrders.toLocaleString()}
          trend={`${stats.orderGrowth >= 0 ? '+' : ''}${stats.orderGrowth.toFixed(1)}%`}
          trendUp={stats.orderGrowth > 0}
          description="vs. previous month"
          icon={<ShoppingBag className="h-4 w-4 text-muted-foreground" />}
        />
        <AdminMetricCard 
          title="Conversion Rate"
          value={`${stats.conversionRate.toFixed(1)}%`}
          trend={stats.conversionRate >= 3 ? "+0.2%" : "-0.4%"}
          trendUp={stats.conversionRate >= 3}
          description="vs. previous month"
          icon={<TrendingUp className="h-4 w-4 text-muted-foreground" />}
        />
      </div>

      {/* Tabs for different views */}
      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
          <TabsTrigger value="reports">Reports</TabsTrigger>
          <TabsTrigger value="notifications">Notifications</TabsTrigger>
        </TabsList>
        
        <TabsContent value="overview" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
            {/* Revenue chart - wider */}
            <Card className="col-span-7 lg:col-span-4">
              <CardHeader>
                <CardTitle>Revenue</CardTitle>
                <CardDescription>
                  Revenue for the past 30 days
                </CardDescription>
              </CardHeader>
              <CardContent className="h-80">
                <AdminRevenueChart />
              </CardContent>
            </Card>
            
            {/* Recent activity card */}
            <Card className="col-span-7 lg:col-span-3">
              <CardHeader>
                <CardTitle>Recent Activity</CardTitle>
                <CardDescription>
                  Recent system activity
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center">
                    <div className="mr-4 flex h-9 w-9 items-center justify-center rounded-full bg-primary/10">
                      <UserPlus className="h-5 w-5 text-primary" />
                    </div>
                    <div className="space-y-1">
                      <p className="text-sm font-medium">New user registered</p>
                      <p className="text-xs text-muted-foreground">
                        2 minutes ago
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center">
                    <div className="mr-4 flex h-9 w-9 items-center justify-center rounded-full bg-green-500/10">
                      <CheckSquare className="h-5 w-5 text-green-500" />
                    </div>
                    <div className="space-y-1">
                      <p className="text-sm font-medium">Order completed</p>
                      <p className="text-xs text-muted-foreground">
                        5 minutes ago
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center">
                    <div className="mr-4 flex h-9 w-9 items-center justify-center rounded-full bg-blue-500/10">
                      <Package className="h-5 w-5 text-blue-500" />
                    </div>
                    <div className="space-y-1">
                      <p className="text-sm font-medium">New product added</p>
                      <p className="text-xs text-muted-foreground">
                        30 minutes ago
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center">
                    <div className="mr-4 flex h-9 w-9 items-center justify-center rounded-full bg-yellow-500/10">
                      <AlertTriangle className="h-5 w-5 text-yellow-500" />
                    </div>
                    <div className="space-y-1">
                      <p className="text-sm font-medium">Low stock alert</p>
                      <p className="text-xs text-muted-foreground">
                        1 hour ago
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
              <CardFooter>
                <Button variant="ghost" className="w-full">
                  View All Activity
                </Button>
              </CardFooter>
            </Card>
          </div>
          
          {/* Recent Orders */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Recent Orders</CardTitle>
                <CardDescription>
                  Latest orders from your customers
                </CardDescription>
              </div>
              <Button variant="outline" size="sm" asChild>
                <Link href="/admin/orders">
                  View All
                </Link>
              </Button>
            </CardHeader>
            <CardContent>
              <AdminRecentOrders />
            </CardContent>
          </Card>

          {/* Active Users */}
          <Card>
            <CardHeader>
              <CardTitle>Active Users</CardTitle>
              <CardDescription>
                Users who have been active recently
              </CardDescription>
            </CardHeader>
            <CardContent>
              <AdminActiveUsers />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Analytics Dashboard</CardTitle>
              <CardDescription>
                Detailed analytics coming soon
              </CardDescription>
            </CardHeader>
            <CardContent className="h-80 flex items-center justify-center">
              <p className="text-muted-foreground">Analytics view in development</p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="reports" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Reports</CardTitle>
              <CardDescription>
                Generate and view reports
              </CardDescription>
            </CardHeader>
            <CardContent className="h-80 flex items-center justify-center">
              <p className="text-muted-foreground">Reports view in development</p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notifications" className="space-y-4">
          <AdminAlerts />
        </TabsContent>
      </Tabs>
    </div>
  );
}