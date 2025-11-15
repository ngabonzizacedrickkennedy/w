'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Clock, CheckCircle, XCircle, LogOut } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { authorityRequestService } from '@/services/authorityRequestService';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { toast } from 'react-toastify';

export default function WaitResponsePage() {
  const router = useRouter();
  const { user, logout } = useAuth();
  const [requestStatus, setRequestStatus] = useState<'PENDING' | 'APPROVED' | 'REJECTED' | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    checkRequestStatus();
    // Poll every 10 seconds
    const interval = setInterval(checkRequestStatus, 10000);
    return () => clearInterval(interval);
  }, []);

  const checkRequestStatus = async () => {
    try {
      const request = await authorityRequestService.getMyRequest();
      
      if (request) {
        setRequestStatus(request.status);
        
        if (request.status === 'APPROVED') {
          toast.success('Your authority request has been approved!');
          // Refresh page to get new role
          window.location.href = user?.role === 'TRAINER' ? '/trainer/dashboard' : '/nutritionist/dashboard';
        } else if (request.status === 'REJECTED') {
          toast.error('Your authority request was rejected. Please contact support.');
        }
      }
    } catch (error) {
      console.error('Failed to check request status:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-neutral-50 px-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center space-y-2">
          <div className="mx-auto w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center">
            {requestStatus === 'PENDING' && <Clock className="h-6 w-6 text-yellow-600" />}
            {requestStatus === 'APPROVED' && <CheckCircle className="h-6 w-6 text-green-600" />}
            {requestStatus === 'REJECTED' && <XCircle className="h-6 w-6 text-red-600" />}
          </div>
          <CardTitle className="text-2xl">
            {requestStatus === 'PENDING' && 'Authority Request Pending'}
            {requestStatus === 'APPROVED' && 'Request Approved!'}
            {requestStatus === 'REJECTED' && 'Request Rejected'}
          </CardTitle>
          <CardDescription>
            {requestStatus === 'PENDING' && 'Your authority request is being reviewed by our admin team. You will be notified once a decision is made.'}
            {requestStatus === 'APPROVED' && 'Congratulations! Your account has been approved. Redirecting to your dashboard...'}
            {requestStatus === 'REJECTED' && 'Unfortunately, your request was not approved. Please contact support for more information.'}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {requestStatus === 'PENDING' && (
            <div className="text-center text-sm text-neutral-600">
              <p>This page will automatically refresh when your request status changes.</p>
              <p className="mt-2">Average review time: 24-48 hours</p>
            </div>
          )}
          
          <Button
            onClick={handleLogout}
            variant="outline"
            className="w-full"
          >
            <LogOut className="mr-2 h-4 w-4" />
            Logout
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}