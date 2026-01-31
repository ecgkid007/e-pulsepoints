/**
 * Quiz Bulk Upload Component
 * 
 * Uploads all 60 quizzes from quizDatabase.ts to Firestore
 * Admin-only component for one-time bulk upload
 */

import React, { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Upload, CheckCircle, XCircle, Loader2, Database, Trash2 } from 'lucide-react';
import { quizDatabase } from '@/data/quizDatabase';
import { collection, addDoc, getDocs, deleteDoc, doc, Timestamp } from 'firebase/firestore';
import { db } from '@/firebase';
import { toast } from '@/components/ui/use-toast';

interface UploadProgress {
  total: number;
  uploaded: number;
  failed: number;
  current: string;
}

export default function QuizBulkUpload() {
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState<UploadProgress | null>(null);
  const [completed, setCompleted] = useState(false);
  const [existingCount, setExistingCount] = useState<number | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Check how many quizzes exist
  const checkExistingQuizzes = async () => {
    try {
      const querySnapshot = await getDocs(collection(db, 'reelQuizzes'));
      const count = querySnapshot.size;
      setExistingCount(count);
      toast({
        title: '📊 Quiz Count',
        description: `Found ${count} existing quizzes in Firestore`,
      });
    } catch (error) {
      console.error('Error checking quizzes:', error);
      toast({
        title: '❌ Error',
        description: 'Failed to check existing quizzes',
        variant: 'destructive',
      });
    }
  };

  // Delete all existing quizzes
  const deleteAllQuizzes = async () => {
    if (!confirm('⚠️ Are you sure you want to DELETE ALL quizzes? This cannot be undone!')) {
      return;
    }

    setDeleting(true);
    try {
      const querySnapshot = await getDocs(collection(db, 'reelQuizzes'));
      const deletePromises = querySnapshot.docs.map(docSnap => 
        deleteDoc(doc(db, 'reelQuizzes', docSnap.id))
      );
      
      await Promise.all(deletePromises);
      
      setExistingCount(0);
      toast({
        title: '🗑️ Deleted',
        description: `Successfully deleted ${querySnapshot.size} quizzes`,
      });
    } catch (error) {
      console.error('Error deleting quizzes:', error);
      toast({
        title: '❌ Error',
        description: 'Failed to delete quizzes',
        variant: 'destructive',
      });
    } finally {
      setDeleting(false);
    }
  };

  // Upload all quizzes
  const uploadQuizzes = async () => {
    setUploading(true);
    setCompleted(false);
    setProgress({
      total: quizDatabase.length,
      uploaded: 0,
      failed: 0,
      current: '',
    });

    const reelQuizzesCollection = collection(db, 'reelQuizzes');
    let uploadedCount = 0;
    let failedCount = 0;

    for (const quiz of quizDatabase) {
      try {
        setProgress(prev => prev ? {
          ...prev,
          current: `${quiz.series} - ${quiz.question.substring(0, 50)}...`,
        } : null);

        // Add timestamps
        const quizWithTimestamps = {
          ...quiz,
          createdAt: Timestamp.now(),
          updatedAt: Timestamp.now(),
        };

        await addDoc(reelQuizzesCollection, quizWithTimestamps);
        uploadedCount++;

        setProgress(prev => prev ? {
          ...prev,
          uploaded: uploadedCount,
        } : null);

        // Small delay to avoid rate limiting
        await new Promise(resolve => setTimeout(resolve, 100));

      } catch (error) {
        console.error(`Failed to upload quiz: ${quiz.question}`, error);
        failedCount++;
        setProgress(prev => prev ? {
          ...prev,
          failed: failedCount,
        } : null);
      }
    }

    setUploading(false);
    setCompleted(true);
    setExistingCount((existingCount || 0) + uploadedCount);

    toast({
      title: uploadedCount === quizDatabase.length ? '✅ Upload Complete!' : '⚠️ Upload Finished with Errors',
      description: `Uploaded: ${uploadedCount}/${quizDatabase.length} quizzes${failedCount > 0 ? `, Failed: ${failedCount}` : ''}`,
      variant: uploadedCount === quizDatabase.length ? 'default' : 'destructive',
    });
  };

  // Calculate stats by series
  const getSeriesStats = () => {
    const stats: Record<string, number> = {};
    quizDatabase.forEach(quiz => {
      stats[quiz.series] = (stats[quiz.series] || 0) + 1;
    });
    return stats;
  };

  const seriesStats = getSeriesStats();

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 p-4 md:p-8">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-bold text-white flex items-center justify-center gap-3">
            <Database className="w-10 h-10" />
            Quiz Bulk Upload
          </h1>
          <p className="text-white/70">
            Upload 60 curated ECG quizzes to Firestore (5 per series × 12 series)
          </p>
        </div>

        {/* Stats Card */}
        <Card className="p-6 bg-white/10 backdrop-blur-lg border-white/20">
          <h2 className="text-xl font-bold text-white mb-4">📊 Quiz Statistics</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {Object.entries(seriesStats).map(([series, count]) => (
              <div key={series} className="bg-white/5 rounded-lg p-3">
                <div className="text-white/60 text-sm">{series}</div>
                <div className="text-white text-xl font-bold">{count} quizzes</div>
              </div>
            ))}
          </div>
          <div className="mt-4 pt-4 border-t border-white/10">
            <div className="text-white text-2xl font-bold">
              Total: {quizDatabase.length} quizzes
            </div>
            {existingCount !== null && (
              <div className="text-white/70 mt-2">
                Currently in Firestore: {existingCount} quizzes
              </div>
            )}
          </div>
        </Card>

        {/* Controls Card */}
        <Card className="p-6 bg-white/10 backdrop-blur-lg border-white/20">
          <div className="space-y-4">
            {/* Check Button */}
            <Button
              onClick={checkExistingQuizzes}
              disabled={uploading || deleting}
              className="w-full bg-blue-600 hover:bg-blue-700"
            >
              <Database className="w-5 h-5 mr-2" />
              Check Existing Quizzes
            </Button>

            {/* Delete Button */}
            {existingCount !== null && existingCount > 0 && (
              <Button
                onClick={deleteAllQuizzes}
                disabled={uploading || deleting}
                variant="destructive"
                className="w-full"
              >
                {deleting ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    Deleting...
                  </>
                ) : (
                  <>
                    <Trash2 className="w-5 h-5 mr-2" />
                    Delete All Quizzes ({existingCount})
                  </>
                )}
              </Button>
            )}

            {/* Upload Button */}
            <Button
              onClick={uploadQuizzes}
              disabled={uploading || deleting}
              className="w-full bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700"
            >
              {uploading ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  Uploading...
                </>
              ) : (
                <>
                  <Upload className="w-5 h-5 mr-2" />
                  Upload All Quizzes
                </>
              )}
            </Button>
          </div>
        </Card>

        {/* Progress Card */}
        {progress && (
          <Card className="p-6 bg-white/10 backdrop-blur-lg border-white/20">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-bold text-white">Upload Progress</h3>
                <span className="text-white/70">
                  {progress.uploaded} / {progress.total}
                </span>
              </div>

              {/* Progress Bar */}
              <div className="w-full bg-white/10 rounded-full h-4 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-green-500 to-emerald-500 transition-all duration-300"
                  style={{ width: `${(progress.uploaded / progress.total) * 100}%` }}
                />
              </div>

              {/* Stats */}
              <div className="grid grid-cols-3 gap-4">
                <div className="text-center">
                  <CheckCircle className="w-6 h-6 text-green-400 mx-auto mb-1" />
                  <div className="text-white text-lg font-bold">{progress.uploaded}</div>
                  <div className="text-white/60 text-sm">Uploaded</div>
                </div>
                <div className="text-center">
                  <XCircle className="w-6 h-6 text-red-400 mx-auto mb-1" />
                  <div className="text-white text-lg font-bold">{progress.failed}</div>
                  <div className="text-white/60 text-sm">Failed</div>
                </div>
                <div className="text-center">
                  <Loader2 className="w-6 h-6 text-blue-400 mx-auto mb-1 animate-spin" />
                  <div className="text-white text-lg font-bold">
                    {progress.total - progress.uploaded - progress.failed}
                  </div>
                  <div className="text-white/60 text-sm">Remaining</div>
                </div>
              </div>

              {/* Current Quiz */}
              {progress.current && (
                <div className="bg-white/5 rounded-lg p-3">
                  <div className="text-white/60 text-sm mb-1">Currently uploading:</div>
                  <div className="text-white font-medium">{progress.current}</div>
                </div>
              )}
            </div>
          </Card>
        )}

        {/* Completion Message */}
        {completed && progress && (
          <Card className="p-6 bg-gradient-to-r from-green-600 to-emerald-600 border-green-400">
            <div className="text-center space-y-2">
              <CheckCircle className="w-16 h-16 text-white mx-auto" />
              <h3 className="text-2xl font-bold text-white">Upload Complete!</h3>
              <p className="text-white/90">
                Successfully uploaded {progress.uploaded} out of {progress.total} quizzes
                {progress.failed > 0 && ` (${progress.failed} failed)`}
              </p>
              <div className="pt-4">
                <Button
                  onClick={() => window.location.reload()}
                  className="bg-white text-green-600 hover:bg-white/90"
                >
                  Refresh Page
                </Button>
              </div>
            </div>
          </Card>
        )}

        {/* Instructions */}
        <Card className="p-6 bg-white/10 backdrop-blur-lg border-white/20">
          <h3 className="text-lg font-bold text-white mb-3">📝 Instructions</h3>
          <ol className="text-white/80 space-y-2 list-decimal list-inside">
            <li>Click "Check Existing Quizzes" to see current count in Firestore</li>
            <li>If quizzes exist, use "Delete All Quizzes" to clear them (optional)</li>
            <li>Click "Upload All Quizzes" to bulk upload all 60 quizzes</li>
            <li>Monitor progress in real-time</li>
            <li>Once complete, quizzes will appear in ReelsFeed after every 3 reels</li>
          </ol>
          <div className="mt-4 p-3 bg-yellow-500/20 border border-yellow-500/30 rounded-lg">
            <p className="text-yellow-200 text-sm">
              <strong>⚠️ Note:</strong> This is a one-time operation. Quizzes have timestamps and will persist in Firestore.
              Re-uploading will create duplicates unless you delete first.
            </p>
          </div>
        </Card>
      </div>
    </div>
  );
}
