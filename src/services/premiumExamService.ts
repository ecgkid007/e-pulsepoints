import { 
  collection, 
  doc, 
  getDocs, 
  addDoc, 
  updateDoc, 
  getDoc,
  query,
  where,
  orderBy,
  limit,
  serverTimestamp,
  onSnapshot
} from 'firebase/firestore';
import { db } from '../firebase';
import { 
  ExamQuestion, 
  ExamAnswer, 
  ExamResult, 
  ExamReward, 
  ExamEvent,
  ExamSession 
} from '../types/examTypes';

export class PremiumExamService {
  private static readonly EXAM_QUESTIONS = 'examQuestions';
  private static readonly EXAM_ANSWERS = 'examAnswers';
  private static readonly EXAM_RESULTS = 'examResults';
  private static readonly EXAM_REWARDS = 'examRewards';
  private static readonly EXAM_EVENTS = 'examEvents';
  private static readonly EXAM_SESSIONS = 'examSessions';

  /**
   * Get all questions for an exam (20 questions)
   */
  static async getExamQuestions(examId: string): Promise<ExamQuestion[]> {
    try {
      const questionsRef = collection(db, this.EXAM_QUESTIONS);
      const q = query(
        questionsRef,
        where('examId', '==', examId),
        limit(20)
      );
      const snapshot = await getDocs(q);
      
      return snapshot.docs.map(doc => {
        const data = doc.data();
        return {
          id: doc.id,
          ...data,
          created: data.created instanceof Date ? data.created :
                   typeof data.created === 'string' ? new Date(data.created) :
                   data.created?.toDate ? data.created.toDate() : undefined
        };
      }) as ExamQuestion[];
    } catch (error) {
      console.error('❌ Failed to fetch exam questions:', error);
      throw error;
    }
  }

  /**
   * Start a new exam session
   */
  static async startExamSession(
    uid: string, 
    examId: string
  ): Promise<{ sessionId: string; questions: ExamQuestion[] }> {
    try {
      // Get questions
      const questions = await this.getExamQuestions(examId);
      
      // Create session document
      const sessionRef = collection(db, this.EXAM_SESSIONS);
      const sessionDoc = await addDoc(sessionRef, {
        uid,
        examId,
        currentQuestion: 0,
        startedAt: serverTimestamp(),
        isFullscreen: true,
        answers: [],
        status: 'in-progress'
      });

      return {
        sessionId: sessionDoc.id,
        questions
      };
    } catch (error) {
      console.error('❌ Failed to start exam session:', error);
      throw error;
    }
  }

  /**
   * Submit answer for a question
   */
  static async submitAnswer(
    sessionId: string,
    questionId: string,
    selectedOption: number,
    timeTakenSec: number,
    correctAnswer: number
  ): Promise<boolean> {
    try {
      const sessionRef = doc(db, this.EXAM_SESSIONS, sessionId);
      const sessionDoc = await getDoc(sessionRef);
      
      if (!sessionDoc.exists()) {
        throw new Error('Session not found');
      }

      const sessionData = sessionDoc.data();
      const isCorrect = selectedOption === correctAnswer;
      
      const answer: ExamAnswer = {
        questionId,
        selectedOption,
        isCorrect,
        timeTakenSec,
        timestamp: new Date()
      };

      // Update session with new answer
      await updateDoc(sessionRef, {
        answers: [...(sessionData.answers || []), answer],
        currentQuestion: sessionData.currentQuestion + 1
      });

      return isCorrect;
    } catch (error) {
      console.error('❌ Failed to submit answer:', error);
      throw error;
    }
  }

  /**
   * Complete exam and calculate final score
   */
  static async completeExam(
    sessionId: string,
    uid: string,
    examId: string
  ): Promise<ExamResult> {
    try {
      const sessionRef = doc(db, this.EXAM_SESSIONS, sessionId);
      const sessionDoc = await getDoc(sessionRef);
      
      if (!sessionDoc.exists()) {
        throw new Error('Session not found');
      }

      const sessionData = sessionDoc.data() as ExamSession;
      const answers = sessionData.answers || [];
      
      // Calculate score
      const totalCorrect = answers.filter(a => a.isCorrect).length;
      const score = totalCorrect * 5; // 5 marks per question

      const examResult: Omit<ExamResult, 'id'> = {
        uid,
        examId,
        score,
        totalCorrect,
        totalQuestions: 20,
        completedAt: new Date(),
        answers,
        rewardGenerated: false,
        rewardClaimed: false
      };

      // Save result to Firebase (flat collection for easier querying)
      const resultRef = collection(db, this.EXAM_RESULTS);
      const resultDoc = await addDoc(resultRef, {
        ...examResult,
        examId, // Ensure examId is stored for filtering
        completedAt: serverTimestamp()
      });

      // Update session status
      await updateDoc(sessionRef, {
        status: 'completed'
      });

      return {
        id: resultDoc.id,
        ...examResult
      };
    } catch (error) {
      console.error('❌ Failed to complete exam:', error);
      throw error;
    }
  }

  /**
   * Get exam leaderboard
   */
  static async getLeaderboard(examId: string, limitCount: number = 100): Promise<ExamResult[]> {
    try {
      const resultsRef = collection(db, this.EXAM_RESULTS);
      const q = query(
        resultsRef,
        where('examId', '==', examId),
        orderBy('score', 'desc'),
        orderBy('completedAt', 'asc'),
        limit(limitCount)
      );
      
      const snapshot = await getDocs(q);
      
      return snapshot.docs.map((doc, index) => ({
        id: doc.id,
        ...doc.data(),
        rank: index + 1,
        completedAt: doc.data().completedAt?.toDate()
      })) as ExamResult[];
    } catch (error) {
      console.error('❌ Failed to fetch leaderboard:', error);
      throw error;
    }
  }

  /**
   * Get enrollment count for exam
   */
  static async getEnrollmentCount(examId: string): Promise<number> {
    try {
      const resultsRef = collection(db, this.EXAM_RESULTS);
      const q = query(resultsRef, where('examId', '==', examId));
      const snapshot = await getDocs(q);
      return snapshot.size;
    } catch (error) {
      console.error('❌ Failed to fetch enrollment count:', error);
      return 0;
    }
  }

  /**
   * Get user's exam result
   */
  static async getUserResult(examId: string, uid: string): Promise<ExamResult | null> {
    try {
      // Return null if no uid provided (unauthenticated user)
      if (!uid) return null;

      const resultsRef = collection(db, this.EXAM_RESULTS);
      const q = query(
        resultsRef,
        where('examId', '==', examId),
        where('uid', '==', uid),
        limit(1)
      );
      
      const snapshot = await getDocs(q);
      
      if (snapshot.empty) return null;
      
      const doc = snapshot.docs[0];
      const data = doc.data();
      return {
        id: doc.id,
        ...data,
        completedAt: data.completedAt instanceof Date ? data.completedAt :
                     typeof data.completedAt === 'string' ? new Date(data.completedAt) :
                     data.completedAt?.toDate ? data.completedAt.toDate() : new Date()
      } as ExamResult;
    } catch (error) {
      console.error('❌ Failed to fetch user result:', error);
      return null;
    }
  }

  /**
   * Get user's exam result (old implementation - keeping for backward compatibility)
   */
  static async getUserResultOld(examId: string, uid: string): Promise<ExamResult | null> {
    try {
      const resultsRef = collection(db, `${this.EXAM_RESULTS}/${examId}/results`);
      const q = query(resultsRef, where('uid', '==', uid), limit(1));
      const snapshot = await getDocs(q);
      
      if (snapshot.empty) return null;
      
      const doc = snapshot.docs[0];
      return {
        id: doc.id,
        ...doc.data(),
        completedAt: doc.data().completedAt?.toDate()
      } as ExamResult;
    } catch (error) {
      console.error('❌ Failed to fetch user result:', error);
      throw error;
    }
  }

  /**
   * Get current active exam event
   */
  static async getCurrentExamEvent(): Promise<ExamEvent | null> {
    try {
      const eventsRef = collection(db, this.EXAM_EVENTS);
      const q = query(
        eventsRef,
        where('isActive', '==', true),
        limit(1)
      );
      
      const snapshot = await getDocs(q);
      
      if (snapshot.empty) return null;
      
      const doc = snapshot.docs[0];
      const data = doc.data();
      return {
        id: doc.id,
        ...data,
        startDate: data.startDate instanceof Date ? data.startDate : 
                   typeof data.startDate === 'string' ? new Date(data.startDate) : 
                   data.startDate?.toDate ? data.startDate.toDate() : new Date(),
        endDate: data.endDate instanceof Date ? data.endDate : 
                 typeof data.endDate === 'string' ? new Date(data.endDate) : 
                 data.endDate?.toDate ? data.endDate.toDate() : new Date()
      } as ExamEvent;
    } catch (error) {
      console.error('❌ Failed to fetch current exam event:', error);
      throw error;
    }
  }

  /**
   * Listen to exam session updates
   */
  static onSessionUpdate(
    sessionId: string,
    callback: (session: ExamSession | null) => void
  ): () => void {
    const sessionRef = doc(db, this.EXAM_SESSIONS, sessionId);
    
    return onSnapshot(sessionRef, (doc) => {
      if (doc.exists()) {
        callback({
          id: doc.id,
          ...doc.data(),
          startedAt: doc.data().startedAt?.toDate()
        } as ExamSession);
      } else {
        callback(null);
      }
    });
  }
}