export interface AuthorityRequest {
  id: number;
  userId: number;
  username: string;
  email: string;
  requestedRole: 'TRAINER' | 'NUTRITIONIST';
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  experience: string;
  certificateUrl?: string;
  fitnessImageUrl?: string;
  workoutVideoUrl?: string;
  workLinks?: string;
  adminComment?: string;
  createdAt: string;
  reviewedAt?: string;
}

export interface CreateAuthorityRequest {
  requestedRole: 'TRAINER' | 'NUTRITIONIST';
  experience: string;
  certificateUrl?: string;
  fitnessImageUrl?: string;
  workoutVideoUrl?: string;
  workLinks?: string;
}