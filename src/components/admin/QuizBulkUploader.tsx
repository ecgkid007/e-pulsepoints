import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Loader2, Upload, CheckCircle, XCircle } from 'lucide-react';
import { createQuiz } from '@/services/reelQuizService';
import { quizDatabase } from '@/data/quizDatabase';

export const QuizBulkUploader: React.FC = () => {
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState({ current: 0, total: 0, success: 0, failed: 0 });
  const [complete, setComplete] = useState(false);

  const uploadAllQuizzes = async () => {
    setUploading(true);
    setProgress({ current: 0, total: quizDatabase.length, success: 0, failed: 0 });
    setComplete(false);

    let successCount = 0;
    let failedCount = 0;

    for (let i = 0; i < quizDatabase.length; i++) {
      const quiz = quizDatabase[i];
      try {
        await createQuiz(quiz);
        successCount++;
        setProgress(prev => ({ ...prev, current: i + 1, success: successCount }));
        
        // Small delay to avoid overwhelming Firestore
        await new Promise(resolve => setTimeout(resolve, 100));
      } catch (error) {
        console.error(`Failed to upload quiz ${i + 1}:`, error);
        failedCount++;
        setProgress(prev => ({ ...prev, current: i + 1, failed: failedCount }));
      }
    }

    setComplete(true);
    setUploading(false);
  };

  const seriesCount: Record<string, number> = {};
  quizDatabase.forEach(q => {
    seriesCount[q.series] = (seriesCount[q.series] || 0) + 1;
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 p-8">
      <div className="max-w-4xl mx-auto">
        <Card className="p-8 bg-white/10 backdrop-blur-xl border border-white/20">
          <h1 className="text-3xl font-bold text-white mb-6">Quiz Bulk Uploader</h1>
          
          <div className="mb-6 space-y-2 text-white/80">
            <p>Total Quizzes: <span className="font-bold text-white">{quizDatabase.length}</span></p>
            <div className="grid grid-cols-2 gap-2 mt-4">
              {Object.entries(seriesCount).map(([series, count]) => (
                <div key={series} className="flex justify-between bg-white/5 p-2 rounded">
                  <span className="capitalize">{series.replace(/-/g, ' ')}</span>
                  <span className="font-bold">{count} quizzes</span>
                </div>
              ))}
            </div>
          </div>

          {!uploading && !complete && (
            <Button
              onClick={uploadAllQuizzes}
              className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white py-6 text-lg"
            >
              <Upload className="mr-2" />
              Upload All {quizDatabase.length} Quizzes to Firestore
            </Button>
          )}

          {uploading && (
            <div className="space-y-4">
              <div className="flex items-center justify-center space-x-3 text-white">
                <Loader2 className="animate-spin" size={24} />
                <span className="text-lg">Uploading quizzes...</span>
              </div>
              
              <div className="w-full bg-white/10 rounded-full h-4 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-blue-500 to-purple-500 transition-all duration-300"
                  style={{ width: `${(progress.current / progress.total) * 100}%` }}
                />
              </div>
              
              <div className="grid grid-cols-3 gap-4 text-center text-white">
                <div>
                  <div className="text-2xl font-bold">{progress.current}</div>
                  <div className="text-sm text-white/60">Total</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-green-400">{progress.success}</div>
                  <div className="text-sm text-white/60">Success</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-red-400">{progress.failed}</div>
                  <div className="text-sm text-white/60">Failed</div>
                </div>
              </div>
            </div>
          )}

          {complete && (
            <div className="space-y-4">
              <div className="flex items-center justify-center space-x-3 text-green-400">
                <CheckCircle size={48} />
                <span className="text-2xl font-bold">Upload Complete!</span>
              </div>
              
              <div className="grid grid-cols-3 gap-4 text-center text-white">
                <div>
                  <div className="text-3xl font-bold">{progress.total}</div>
                  <div className="text-sm text-white/60">Total Uploaded</div>
                </div>
                <div>
                  <div className="text-3xl font-bold text-green-400">{progress.success}</div>
                  <div className="text-sm text-white/60">Successful</div>
                </div>
                <div>
                  <div className="text-3xl font-bold text-red-400">{progress.failed}</div>
                  <div className="text-sm text-white/60">Failed</div>
                </div>
              </div>

              {progress.failed > 0 && (
                <div className="flex items-center space-x-2 text-yellow-400 bg-yellow-500/10 p-4 rounded">
                  <XCircle size={20} />
                  <span>Some quizzes failed to upload. Check console for details.</span>
                </div>
              )}

              <Button
                onClick={() => window.location.href = '/admin/quiz-upload'}
                className="w-full bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700 text-white py-4"
              >
                Go to Quiz Management
              </Button>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};

export default QuizBulkUploader;
