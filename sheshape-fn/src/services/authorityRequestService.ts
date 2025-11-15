import { api } from '@/lib/api';
import { AuthorityRequest, CreateAuthorityRequest } from '@/types/authorityRequest';

export const authorityRequestService = {
  async submitRequest(data: CreateAuthorityRequest): Promise<AuthorityRequest> {
    const response = await api.post<AuthorityRequest>('/api/authority-requests', data);
    return response.data;
  },

  async getMyRequest(): Promise<AuthorityRequest | null> {
    const response = await api.get<AuthorityRequest>('/api/authority-requests/my-request');
    return response.data;
  },

  async getAllPendingRequests(): Promise<AuthorityRequest[]> {
    const response = await api.get<AuthorityRequest[]>('/api/authority-requests/pending');
    return response.data;
  },

  async getAllRequests(): Promise<AuthorityRequest[]> {
    const response = await api.get<AuthorityRequest[]>('/api/authority-requests');
    return response.data;
  },

  async approveRequest(id: number): Promise<AuthorityRequest> {
    const response = await api.put<AuthorityRequest>(`/api/authority-requests/${id}/approve`);
    return response.data;
  },

  async rejectRequest(id: number, comment: string): Promise<AuthorityRequest> {
    const response = await api.put<AuthorityRequest>(
      `/api/authority-requests/${id}/reject`,
      { comment }
    );
    return response.data;
  },
};