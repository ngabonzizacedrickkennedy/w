// src/types/program.ts
export interface GymSession {
  id: number;
  title: string;
  description: string;
  videoUrl: string;
  durationMinutes: number;
  sessionOrder: number;
  programId: number;
  createdAt: string;
  updatedAt: string;
}

export interface GymProgram {
  id: number;
  title: string;
  description: string;
  difficultyLevel: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';
  durationDays: number;
  price: number;
  category: string;
  imageUrl: string;
  isActive: boolean;
  tags: string[];
  targetGoals: string[];
  equipmentNeeded: string[];
  bodyFocus: string[];
  enrolledCount: number;
  totalSessions: number;
  createdAt: string;
  updatedAt: string;
}

export interface UserProgramEnrollment {
  id: number;
  userId: number;
  programId: number;
  purchaseDate: string;
  expiryDate: string;
  lastWatchedSessionId?: number;
  status: 'ACTIVE' | 'EXPIRED' | 'CANCELLED';
  program: GymProgram;
  createdAt: string;
  updatedAt: string;
}

export interface SessionProgress {
  sessionId: number;
  completed: boolean;
  lastWatchedAt?: string;
  watchDuration?: number;
}