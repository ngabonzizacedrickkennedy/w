// src/services/programService.ts
import { api } from '@/lib/api';
import { GymProgram, PaginatedPrograms, ProgramFilters, GymSession, UserGymProgram } from '@/types/models';

// Define purchase response type
interface ProgramPurchaseResponse {
  id: number;
  userId: number;
  programId: number;
  purchaseDate: string;
  expiryDate: string;
  status: 'ACTIVE' | 'COMPLETED' | 'EXPIRED' | 'CANCELLED';
  message?: string;
}

export const programService = {
  async getPrograms(filters: ProgramFilters = {}): Promise<PaginatedPrograms> {
    try {
      // Fetch all programs from backend
      const response = await api.get<GymProgram[]>('/api/gym/programs');
      let programs = Array.isArray(response.data) ? response.data : [];
      
      // Apply search filter
      if (filters.search) {
        const searchLower = filters.search.toLowerCase();
        programs = programs.filter(p => 
          p.title.toLowerCase().includes(searchLower) ||
          p.description?.toLowerCase().includes(searchLower)
        );
      }
      
      // Apply difficulty filter
      if (filters.difficultyLevel) {
        programs = programs.filter(p => p.difficultyLevel === filters.difficultyLevel);
      }
      
      // Apply price filters
      if (filters.minPrice !== undefined) {
        programs = programs.filter(p => p.price >= filters.minPrice!);
      }
      if (filters.maxPrice !== undefined) {
        programs = programs.filter(p => p.price <= filters.maxPrice!);
      }
      
      // Apply duration filter
      if (filters.maxDuration !== undefined) {
        programs = programs.filter(p => p.durationDays <= filters.maxDuration!);
      }
      
      // Apply trainer filter
      if (filters.trainerId !== undefined) {
        programs = programs.filter(p => p.trainerId === filters.trainerId);
      }
      
      // Apply sorting
      if (filters.sort) {
        programs = programs.sort((a, b) => {
          switch (filters.sort) {
            case 'price_asc':
              return a.price - b.price;
            case 'price_desc':
              return b.price - a.price;
            case 'duration_asc':
              return a.durationDays - b.durationDays;
            case 'duration_desc':
              return b.durationDays - a.durationDays;
            case 'newest':
              return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
            case 'popular':
              return (b.enrolledCount || 0) - (a.enrolledCount || 0);
            default:
              return 0;
          }
        });
      }
      
      // Apply pagination
      const page = filters.page || 1;
      const limit = filters.limit || 12;
      const startIndex = (page - 1) * limit;
      const endIndex = startIndex + limit;
      const paginatedPrograms = programs.slice(startIndex, endIndex);
      
      return {
        programs: paginatedPrograms,
        totalCount: programs.length,
        currentPage: page,
        totalPages: Math.ceil(programs.length / limit),
        hasMore: endIndex < programs.length,
      };
    } catch (error) {
      console.error('Error fetching programs:', error);
      throw error;
    }
  },
  
  // Get a single program by ID
  async getProgramById(id: number): Promise<GymProgram> {
    const response = await api.get<GymProgram>(`/api/gym/programs/${id}`);
    return response.data;
  },
  
  // Get program sessions
  async getProgramSessions(programId: number): Promise<GymSession[]> {
    const response = await api.get<GymSession[]>(`/api/gym/programs/${programId}/sessions`);
    return response.data;
  },
  
  // Purchase/enroll in a program (uses current user endpoint)
  async purchaseProgram(programId: number): Promise<ProgramPurchaseResponse> {
    const response = await api.post<ProgramPurchaseResponse>(`/api/gym/programs/${programId}/purchase`);
    return response.data;
  },
  
  // Get programs by trainer
  async getProgramsByTrainer(trainerId: number): Promise<GymProgram[]> {
    const response = await api.get<GymProgram[]>(`/api/gym/trainer/${trainerId}/programs`);
    return response.data;
  },
  
  // Get featured programs (limit to 6 most popular)
  async getFeaturedPrograms(): Promise<GymProgram[]> {
    const response = await api.get<GymProgram[]>('/api/gym/programs');
    const programs = Array.isArray(response.data) ? response.data : [];
    
    // Return first 6 programs as "featured" for now
    // You might want to add a backend endpoint for this later
    return programs.slice(0, 6);
  },

  // Get user's enrolled programs (uses current user endpoint)
  async getUserPrograms(): Promise<UserGymProgram[]> {
    const response = await api.get<UserGymProgram[]>('/api/gym/my-programs');
    return response.data;
  },

  // Update user program progress (uses current user endpoint)
  async updateProgramProgress(programId: number, sessionId: number): Promise<UserGymProgram> {
    const response = await api.put<UserGymProgram>(
      `/api/gym/programs/${programId}/last-watched?sessionId=${sessionId}`
    );
    return response.data;
  }
};