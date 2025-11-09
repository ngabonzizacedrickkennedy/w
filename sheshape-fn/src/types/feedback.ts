export interface Feedback {
  id: number;
  userId: number;
  userName: string;
  userProfileImage?: string;
  programId?: number;
  programTitle?: string;
  isTransformed: boolean;
  rating?: number;
  story?: string;
  beforeImageUrl?: string;
  afterImageUrl?: string;
  createdAt: string;
}

export interface FeedbackStats {
  transformedCount: number;
  averageRating: number;
}

export interface HomeSettings {
  id: number;
  heroImageUrl?: string;
  ctaBackgroundUrl?: string;
}