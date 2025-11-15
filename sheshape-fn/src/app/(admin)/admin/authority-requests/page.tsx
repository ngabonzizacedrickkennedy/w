'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { toast } from 'react-toastify';
import { authorityRequestService } from '@/services/authorityRequestService';
import { AuthorityRequest } from '@/types/authorityRequest';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { 
  CheckCircle, 
  XCircle, 
  Clock, 
  ExternalLink,
  User,
  Mail,
  Calendar,
  FileText,
  Image as ImageIcon,
  Video
} from 'lucide-react';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';

export default function AuthorityRequestsPage() {
  const [requests, setRequests] = useState<AuthorityRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<number | null>(null);
  const [rejectDialogOpen, setRejectDialogOpen] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<AuthorityRequest | null>(null);
  const [rejectComment, setRejectComment] = useState('');

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    setIsLoading(true);
    try {
      const data = await authorityRequestService.getAllRequests();
      setRequests(data);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to fetch requests');
    } finally {
      setIsLoading(false);
    }
  };

  const handleApprove = async (id: number) => {
    setActionLoading(id);
    try {
      await authorityRequestService.approveRequest(id);
      toast.success('Request approved successfully');
      fetchRequests();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to approve request');
    } finally {
      setActionLoading(null);
    }
  };

  const handleRejectClick = (request: AuthorityRequest) => {
    setSelectedRequest(request);
    setRejectComment('');
    setRejectDialogOpen(true);
  };

  const handleRejectConfirm = async () => {
    if (!selectedRequest) return;

    setActionLoading(selectedRequest.id);
    try {
      await authorityRequestService.rejectRequest(selectedRequest.id, rejectComment);
      toast.success('Request rejected');
      setRejectDialogOpen(false);
      fetchRequests();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to reject request');
    } finally {
      setActionLoading(null);
    }
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, string> = {
      PENDING: 'bg-yellow-100 text-yellow-800',
      APPROVED: 'bg-green-100 text-green-800',
      REJECTED: 'bg-red-100 text-red-800',
    };
    return (
      <Badge className={variants[status] || 'bg-gray-100 text-gray-800'}>
        {status}
      </Badge>
    );
  };

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-neutral-900">Authority Requests</h1>
        <p className="text-neutral-600 mt-2">Review and manage trainer and nutritionist applications</p>
      </div>

      {requests.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <Clock className="h-12 w-12 text-neutral-400 mx-auto mb-4" />
            <p className="text-neutral-600">No authority requests found</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6">
          {requests.map((request) => (
            <Card key={request.id}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="flex items-center gap-3">
                      <span>{request.username}</span>
                      <Badge className="bg-pink-100 text-pink-800">
                        {request.requestedRole}
                      </Badge>
                      {getStatusBadge(request.status)}
                    </CardTitle>
                    <div className="mt-2 space-y-1 text-sm text-neutral-600">
                      <div className="flex items-center gap-2">
                        <Mail className="h-4 w-4" />
                        {request.email}
                      </div>
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4" />
                        Applied: {new Date(request.createdAt).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                  
                  {request.status === 'PENDING' && (
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        className="text-green-600 hover:bg-green-50"
                        onClick={() => handleApprove(request.id)}
                        disabled={actionLoading === request.id}
                      >
                        <CheckCircle className="h-4 w-4 mr-1" />
                        {actionLoading === request.id ? 'Processing...' : 'Approve'}
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="text-red-600 hover:bg-red-50"
                        onClick={() => handleRejectClick(request)}
                        disabled={actionLoading === request.id}
                      >
                        <XCircle className="h-4 w-4 mr-1" />
                        Reject
                      </Button>
                    </div>
                  )}
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h4 className="font-semibold text-sm text-neutral-700 mb-2">Experience</h4>
                  <p className="text-sm text-neutral-600 whitespace-pre-wrap">{request.experience}</p>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  {request.certificateUrl && (
                    <div>
                      <h4 className="font-semibold text-sm text-neutral-700 mb-2 flex items-center gap-2">
                        <FileText className="h-4 w-4" />
                        Certificate
                      </h4>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => window.open(request.certificateUrl, '_blank')}
                      >
                        <ExternalLink className="h-4 w-4 mr-1" />
                        View Certificate
                      </Button>
                    </div>
                  )}

                  {request.fitnessImageUrl && (
                    <div>
                      <h4 className="font-semibold text-sm text-neutral-700 mb-2 flex items-center gap-2">
                        <ImageIcon className="h-4 w-4" />
                        Fitness Image
                      </h4>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => window.open(request.fitnessImageUrl, '_blank')}
                      >
                        <ExternalLink className="h-4 w-4 mr-1" />
                        View Image
                      </Button>
                    </div>
                  )}

                  {request.workoutVideoUrl && (
                    <div>
                      <h4 className="font-semibold text-sm text-neutral-700 mb-2 flex items-center gap-2">
                        <Video className="h-4 w-4" />
                        Workout Video
                      </h4>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => window.open(request.workoutVideoUrl, '_blank')}
                      >
                        <ExternalLink className="h-4 w-4 mr-1" />
                        Watch Video
                      </Button>
                    </div>
                  )}

                  {request.workLinks && (
                    <div className="md:col-span-2">
                      <h4 className="font-semibold text-sm text-neutral-700 mb-2">Work Links</h4>
                      <p className="text-sm text-neutral-600 whitespace-pre-wrap">{request.workLinks}</p>
                    </div>
                  )}
                </div>

                {request.adminComment && (
                  <div className="bg-red-50 p-3 rounded-md">
                    <h4 className="font-semibold text-sm text-red-900 mb-1">Admin Comment</h4>
                    <p className="text-sm text-red-700">{request.adminComment}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Reject Dialog */}
      <Dialog open={rejectDialogOpen} onOpenChange={setRejectDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reject Request</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium">Reason for rejection (optional)</label>
              <Textarea
                placeholder="Provide feedback to the applicant..."
                value={rejectComment}
                onChange={(e) => setRejectComment(e.target.value)}
                rows={4}
                className="mt-2"
              />
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={() => setRejectDialogOpen(false)}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button
                onClick={handleRejectConfirm}
                className="flex-1 bg-red-600 hover:bg-red-700"
                disabled={!!actionLoading}
              >
                {actionLoading ? 'Processing...' : 'Confirm Rejection'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}