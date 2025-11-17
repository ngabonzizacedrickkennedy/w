import api from '@/lib/api';

export interface LiveSession {
  id: number;
  trainerId: number;
  trainerName: string;
  trainerProfilePicture?: string;
  sessionTitle: string;
  streamKey: string;
  status: 'LIVE' | 'ENDED';
  startTime: string;
  endTime?: string;
  viewerCount: number;
}

class LiveSessionService {
  async startLiveSession(sessionTitle: string): Promise<LiveSession> {
    const response = await api.post('/api/live/start', null, {
      params: { sessionTitle }
    });
    return response.data;
  }

  async endLiveSession(sessionId: number): Promise<void> {
    await api.post(`/api/live/end/${sessionId}`);
  }

  async getAllLiveSessions(): Promise<LiveSession[]> {
    const response = await api.get('/api/live/all');
    return response.data;
  }

  async getCurrentTrainerSession(): Promise<LiveSession | null> {
    try {
      const response = await api.get('/api/live/my-session');
      return response.data;
    } catch (error: any) {
      if (error.response?.status === 204) {
        return null;
      }
      throw error;
    }
  }

  async joinSession(sessionId: number): Promise<void> {
    await api.post(`/api/live/${sessionId}/join`);
  }

  async leaveSession(sessionId: number): Promise<void> {
    await api.post(`/api/live/${sessionId}/leave`);
  }
}

export default new LiveSessionService();