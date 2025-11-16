import { api } from '@/lib/api';
import { AuthorityRequest, CreateAuthorityRequest } from '@/types/authorityRequest';

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export const authorityRequestService = {
  async submitRequest(data: CreateAuthorityRequest): Promise<AuthorityRequest> {
    const response = await api.post<ApiResponse<AuthorityRequest>>('/api/authority-requests', data);
    return response.data.data;
  },

  async getMyRequest(): Promise<AuthorityRequest | null> {
    const response = await api.get<ApiResponse<AuthorityRequest>>('/api/authority-requests/my-request');
    return response.data.data;
  },

  async getAllPendingRequests(): Promise<AuthorityRequest[]> {
    const response = await api.get<ApiResponse<AuthorityRequest[]>>('/api/authority-requests/pending');
    return response.data.data;
  },

  async getAllRequests(): Promise<AuthorityRequest[]> {
    const response = await api.get<ApiResponse<AuthorityRequest[]>>('/api/authority-requests');
    return response.data.data;
  },

  async approveRequest(id: number): Promise<AuthorityRequest> {
    const response = await api.put<ApiResponse<AuthorityRequest>>(`/api/authority-requests/${id}/approve`);
    return response.data.data;
  },

  async rejectRequest(id: number, comment: string): Promise<AuthorityRequest> {
    const response = await api.put<ApiResponse<AuthorityRequest>>(
      `/api/authority-requests/${id}/reject`,
      { comment }
    );
    return response.data.data;
  },
};