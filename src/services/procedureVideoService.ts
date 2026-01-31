// Service for managing ICU procedure videos
import { db } from '@/firebase';
import { collection, doc, setDoc, getDoc, updateDoc, query, where, getDocs } from 'firebase/firestore';

interface ProcedureVideo {
  id: string;
  procedureId: number;
  stepNumber: number;
  videoUrl: string;
  videoKey: string;
  title: string;
  duration?: number;
  uploadedAt: string;
  uploadedBy?: string;
  status: 'active' | 'inactive';
}

interface VideoUploadData {
  procedureId: number;
  stepNumber: number;
  videoUrl: string;
  videoKey: string;
  title: string;
  duration?: number;
}

class ProcedureVideoService {
  private readonly COLLECTION_NAME = 'procedureVideos';

  /**
   * Save video metadata to Firestore after successful upload
   */
  async saveVideoMetadata(data: VideoUploadData): Promise<string> {
    try {
      const videoId = `proc-${data.procedureId}-step-${data.stepNumber}`;
      const videoDoc: ProcedureVideo = {
        id: videoId,
        procedureId: data.procedureId,
        stepNumber: data.stepNumber,
        videoUrl: data.videoUrl,
        videoKey: data.videoKey,
        title: data.title,
        duration: data.duration,
        uploadedAt: new Date().toISOString(),
        status: 'active'
      };

      await setDoc(doc(db, this.COLLECTION_NAME, videoId), videoDoc);
      return videoId;
    } catch (error) {
      console.error('Error saving video metadata:', error);
      throw new Error('Failed to save video metadata');
    }
  }

  /**
   * Get video for a specific procedure step
   */
  async getVideoForStep(procedureId: number, stepNumber: number): Promise<ProcedureVideo | null> {
    try {
      const videoId = `proc-${procedureId}-step-${stepNumber}`;
      const docRef = doc(db, this.COLLECTION_NAME, videoId);
      const docSnap = await getDoc(docRef);
      
      if (docSnap.exists()) {
        return docSnap.data() as ProcedureVideo;
      }
      return null;
    } catch (error) {
      console.error('Error getting video for step:', error);
      return null;
    }
  }

  /**
   * Get all videos for a specific procedure
   */
  async getVideosForProcedure(procedureId: number): Promise<ProcedureVideo[]> {
    try {
      const q = query(
        collection(db, this.COLLECTION_NAME),
        where('procedureId', '==', procedureId),
        where('status', '==', 'active')
      );
      
      const querySnapshot = await getDocs(q);
      const videos: ProcedureVideo[] = [];
      
      querySnapshot.forEach((doc) => {
        videos.push(doc.data() as ProcedureVideo);
      });
      
      // Sort by step number
      return videos.sort((a, b) => a.stepNumber - b.stepNumber);
    } catch (error) {
      console.error('Error getting videos for procedure:', error);
      return [];
    }
  }

  /**
   * Update video status (active/inactive)
   */
  async updateVideoStatus(procedureId: number, stepNumber: number, status: 'active' | 'inactive'): Promise<void> {
    try {
      const videoId = `proc-${procedureId}-step-${stepNumber}`;
      const docRef = doc(db, this.COLLECTION_NAME, videoId);
      
      await updateDoc(docRef, {
        status,
        updatedAt: new Date().toISOString()
      });
    } catch (error) {
      console.error('Error updating video status:', error);
      throw new Error('Failed to update video status');
    }
  }

  /**
   * Get video URLs for all steps of a procedure (for dynamic loading)
   */
  async getVideoUrlsForProcedure(procedureId: number): Promise<{ [stepNumber: number]: string }> {
    try {
      const videos = await this.getVideosForProcedure(procedureId);
      const videoUrls: { [stepNumber: number]: string } = {};
      
      videos.forEach(video => {
        videoUrls[video.stepNumber] = video.videoUrl;
      });
      
      return videoUrls;
    } catch (error) {
      console.error('Error getting video URLs:', error);
      return {};
    }
  }

  /**
   * Check if all steps have videos for a procedure
   */
  async checkProcedureVideoCompleteness(procedureId: number): Promise<{
    isComplete: boolean;
    missingSteps: number[];
    totalSteps: number;
    completedSteps: number;
  }> {
    try {
      const videos = await this.getVideosForProcedure(procedureId);
      const totalSteps = 7; // All procedures have 7 steps
      const completedSteps = videos.length;
      const existingSteps = videos.map(v => v.stepNumber);
      const missingSteps = Array.from({length: totalSteps}, (_, i) => i + 1)
        .filter(step => !existingSteps.includes(step));
      
      return {
        isComplete: completedSteps === totalSteps,
        missingSteps,
        totalSteps,
        completedSteps
      };
    } catch (error) {
      console.error('Error checking procedure completeness:', error);
      return {
        isComplete: false,
        missingSteps: [1, 2, 3, 4, 5, 6, 7],
        totalSteps: 7,
        completedSteps: 0
      };
    }
  }

  /**
   * Delete video metadata (for admin cleanup)
   */
  async deleteVideo(procedureId: number, stepNumber: number): Promise<void> {
    try {
      const videoId = `proc-${procedureId}-step-${stepNumber}`;
      await updateDoc(doc(db, this.COLLECTION_NAME, videoId), {
        status: 'inactive',
        deletedAt: new Date().toISOString()
      });
    } catch (error) {
      console.error('Error deleting video:', error);
      throw new Error('Failed to delete video');
    }
  }

  /**
   * Get upload statistics for admin dashboard
   */
  async getUploadStatistics(): Promise<{
    totalVideos: number;
    proceduresWithVideos: number;
    completeProcedures: number;
    averageCompletionRate: number;
  }> {
    try {
      // Get all active videos
      const q = query(
        collection(db, this.COLLECTION_NAME),
        where('status', '==', 'active')
      );
      
      const querySnapshot = await getDocs(q);
      const videos: ProcedureVideo[] = [];
      
      querySnapshot.forEach((doc) => {
        videos.push(doc.data() as ProcedureVideo);
      });
      
      const totalVideos = videos.length;
      const procedureGroups = videos.reduce((acc, video) => {
        if (!acc[video.procedureId]) {
          acc[video.procedureId] = [];
        }
        acc[video.procedureId].push(video);
        return acc;
      }, {} as { [procedureId: number]: ProcedureVideo[] });
      
      const proceduresWithVideos = Object.keys(procedureGroups).length;
      const completeProcedures = Object.values(procedureGroups)
        .filter(procVideos => procVideos.length === 7).length;
      
      const totalProcedures = 13; // Total ICU procedures
      const averageCompletionRate = totalProcedures > 0 
        ? (completeProcedures / totalProcedures) * 100 
        : 0;
      
      return {
        totalVideos,
        proceduresWithVideos,
        completeProcedures,
        averageCompletionRate: Math.round(averageCompletionRate * 100) / 100
      };
    } catch (error) {
      console.error('Error getting upload statistics:', error);
      return {
        totalVideos: 0,
        proceduresWithVideos: 0,
        completeProcedures: 0,
        averageCompletionRate: 0
      };
    }
  }
}

// Export singleton instance
export const procedureVideoService = new ProcedureVideoService();
export type { ProcedureVideo, VideoUploadData };
