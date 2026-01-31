import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Upload, Video, CheckCircle, AlertCircle, Play, Clock, Target } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/hooks/useAuth';
import { adminService } from '@/services/adminService';

interface VideoUploadResponse {
  token: string;
  uploadUrl: string;
  videoUrl: string;
  videoKey: string;
  expiresAt: string;
}

interface UploadResult {
  success: boolean;
  videoUrl: string;
  videoKey: string;
  procedureId: number;
  stepNumber: number;
}

interface ProcedureStep {
  stepNumber: number;
  title: string;
  hasVideo?: boolean;
  videoUrl?: string;
  isUploading?: boolean;
  uploadProgress?: number;
}

const PROCEDURE_STEPS: ProcedureStep[] = [
  { stepNumber: 1, title: "Patient Positioning" },
  { stepNumber: 2, title: "Sterile Preparation" },
  { stepNumber: 3, title: "Ultrasound Guidance" },
  { stepNumber: 4, title: "Local Anesthesia" },
  { stepNumber: 5, title: "Needle Insertion" },
  { stepNumber: 6, title: "Wire Insertion" },
  { stepNumber: 7, title: "Catheter Placement" }
];

const ICU_PROCEDURES = [
  { id: 1, name: "Central Line Insertion" },
  { id: 2, name: "Arterial Line Placement" },
  { id: 3, name: "Intubation Procedure" },
  { id: 4, name: "Chest Tube Insertion" },
  { id: 5, name: "Lumbar Puncture" },
  { id: 6, name: "Advanced Intubation" },
  { id: 7, name: "Paracentesis" },
  { id: 8, name: "Thoracentesis" },
  { id: 9, name: "Pericardiocentesis" },
  { id: 10, name: "Central Line Mastery" },
  { id: 11, name: "Defibrillation & Cardioversion" },
  { id: 12, name: "Ryles Tube Insertion" },
  { id: 13, name: "STEMI Recognition" }
];

const AdminProcedureVideoUpload: React.FC = () => {
  const { user } = useAuth();
  const [selectedProcedure, setSelectedProcedure] = useState<number>(1);
  const [steps, setSteps] = useState<ProcedureStep[]>(PROCEDURE_STEPS);
  const [adminKey, setAdminKey] = useState<string>('');
  const [uploadError, setUploadError] = useState<string>('');
  const [uploadSuccess, setUploadSuccess] = useState<string>('');

  // Pre-authenticate admin users
  useEffect(() => {
    const userEmail = user?.email;
    if (userEmail && adminService.isAdmin(undefined, userEmail)) {
      setAdminKey('XamFbeiVSQLwpOg5MDKRzcu1P2N6sBJ7');
    }
  }, [user]);

  // Upload video for a specific step
  const handleVideoUpload = async (stepNumber: number, file: File) => {
    if (!adminKey) {
      setUploadError('Admin key is required');
      return;
    }

    if (!file.type.startsWith('video/')) {
      setUploadError('Please select a video file');
      return;
    }

    if (file.size > 50 * 1024 * 1024) { // 50MB limit
      setUploadError('Video file must be under 50MB');
      return;
    }

    // Update step status to uploading
    setSteps(prev => prev.map(step => 
      step.stepNumber === stepNumber 
        ? { ...step, isUploading: true, uploadProgress: 0 }
        : step
    ));

    try {
      // Step 1: Generate upload token
      const response = await fetch('https://procedure-video-upload.rajkalalereddy.workers.dev/generate-upload', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-key': adminKey
        },
        body: JSON.stringify({
          procedureId: selectedProcedure,
          stepNumber,
          adminKey
        })
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to generate upload token');
      }

      const uploadData: VideoUploadResponse = await response.json();
      
      // Step 2: Upload video file
      const uploadResponse = await fetch(uploadData.uploadUrl, {
        method: 'PUT',
        headers: {
          'Content-Type': file.type,
          'Content-Length': file.size.toString()
        },
        body: file
      });

      if (!uploadResponse.ok) {
        const error = await uploadResponse.json();
        throw new Error(error.error || 'Failed to upload video');
      }

      const result: UploadResult = await uploadResponse.json();
      
      // Update step status to completed
      setSteps(prev => prev.map(step => 
        step.stepNumber === stepNumber 
          ? { 
              ...step, 
              isUploading: false, 
              hasVideo: true,
              videoUrl: result.videoUrl,
              uploadProgress: 100 
            }
          : step
      ));

      setUploadSuccess(`Successfully uploaded video for Step ${stepNumber}`);
      setUploadError('');
      
      // Clear success message after 3 seconds
      setTimeout(() => setUploadSuccess(''), 3000);

    } catch (error) {
      console.error('Upload error:', error);
      setUploadError(error instanceof Error ? error.message : 'Upload failed');
      
      // Reset step status
      setSteps(prev => prev.map(step => 
        step.stepNumber === stepNumber 
          ? { ...step, isUploading: false, uploadProgress: 0 }
          : step
      ));
    }
  };

  // Handle file selection
  const handleFileSelect = (stepNumber: number, event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      handleVideoUpload(stepNumber, file);
    }
  };

  const selectedProcedureName = ICU_PROCEDURES.find(p => p.id === selectedProcedure)?.name || '';
  const completedSteps = steps.filter(step => step.hasVideo).length;
  const totalSteps = steps.length;
  const overallProgress = (completedSteps / totalSteps) * 100;

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">ICU Procedure Video Upload</h1>
        <p className="text-gray-600">Upload instructional videos for ICU procedure steps</p>
        <p className="text-sm text-blue-600 mt-1">Admin Access: ecgkidportal@gmail.com, epulsepoints@gmail.com, rajkalalereddy@gmail.com</p>
      </div>

      {/* Admin Authentication */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Upload className="w-5 h-5" />
            Admin Authentication
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4 items-center">
            <input
              type="password"
              placeholder={adminKey ? "Auto-authenticated as admin" : "Enter admin key"}
              value={adminKey ? "••••••••••••••••••••••••••••••••" : adminKey}
              onChange={(e) => setAdminKey(e.target.value)}
              className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              disabled={!!adminKey}
            />
            <Badge variant={adminKey ? "default" : "secondary"}>
              {adminKey ? "✅ Authenticated" : "⚠️ Not Authenticated"}
            </Badge>
            {user?.email && adminService.isAdmin(undefined, user.email) && (
              <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                Auto-Login: {user.email}
              </Badge>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Procedure Selection */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="w-5 h-5" />
            Select ICU Procedure
          </CardTitle>
          <p className="text-sm text-gray-600">Choose the procedure to upload videos for (each procedure has 7 steps)</p>
        </CardHeader>
        <CardContent>
          <div className="mb-4">
            <label htmlFor="procedure-select" className="block text-sm font-medium text-gray-700 mb-2">
              Procedure:
            </label>
            <select
              id="procedure-select"
              value={selectedProcedure}
              onChange={(e) => setSelectedProcedure(parseInt(e.target.value))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
            >
              {ICU_PROCEDURES.map((procedure) => (
                <option key={procedure.id} value={procedure.id}>
                  {procedure.id}. {procedure.name} - {procedure.difficulty}
                </option>
              ))}
            </select>
          </div>
          
          {/* Selected Procedure Info */}
          {selectedProcedure && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <div className="flex-1">
                  <h3 className="font-semibold text-blue-900">
                    {ICU_PROCEDURES.find(p => p.id === selectedProcedure)?.name}
                  </h3>
                  <p className="text-sm text-blue-700 mb-2">
                    {ICU_PROCEDURES.find(p => p.id === selectedProcedure)?.description}
                  </p>
                  <div className="flex gap-2">
                    <Badge variant="secondary">
                      {ICU_PROCEDURES.find(p => p.id === selectedProcedure)?.category}
                    </Badge>
                    <Badge variant={ICU_PROCEDURES.find(p => p.id === selectedProcedure)?.difficulty === 'Advanced' ? 'destructive' : 'default'}>
                      {ICU_PROCEDURES.find(p => p.id === selectedProcedure)?.difficulty}
                    </Badge>
                  </div>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Overall Progress */}
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-semibold">{selectedProcedureName} - Video Upload Progress</h3>
            <span className="text-sm text-gray-600">{completedSteps}/{totalSteps} videos uploaded</span>
          </div>
          <Progress value={overallProgress} className="h-3" />
        </CardContent>
      </Card>

      {/* Steps Grid with Enhanced Selection */}
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Video className="w-5 h-5" />
              Procedure Steps - Upload Videos
            </CardTitle>
            <p className="text-sm text-gray-600">
              Upload MP4 videos for each step of {ICU_PROCEDURES.find(p => p.id === selectedProcedure)?.name}
            </p>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {steps.map((step) => (
                <Card key={step.stepNumber} className={cn(
                  "relative transition-all duration-200",
                  step.hasVideo && "ring-2 ring-green-500",
                  step.isUploading && "ring-2 ring-blue-500 animate-pulse"
                )}>
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className={cn(
                          "w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold",
                          step.hasVideo 
                            ? "bg-green-100 text-green-800" 
                            : step.isUploading 
                            ? "bg-blue-100 text-blue-800" 
                            : "bg-gray-100 text-gray-600"
                        )}>
                          {step.stepNumber}
                        </div>
                        <div>
                          <p className="font-medium text-sm leading-tight">{step.title}</p>
                          <p className="text-xs text-gray-500">Step {step.stepNumber} of 7</p>
                        </div>
                      </div>
                      {step.hasVideo ? (
                        <CheckCircle className="w-5 h-5 text-green-600" />
                      ) : step.isUploading ? (
                        <Clock className="w-5 h-5 text-blue-600 animate-spin" />
                      ) : (
                        <Upload className="w-5 h-5 text-gray-400" />
                      )}
                    </div>
                  </CardHeader>
                  
                  <CardContent className="pt-0 space-y-3">
                    {step.isUploading ? (
                      <div className="space-y-2">
                        <div className="flex justify-between text-xs text-gray-600">
                          <span>Uploading...</span>
                          <span>{Math.round(step.uploadProgress || 0)}%</span>
                        </div>
                        <Progress value={step.uploadProgress || 0} className="h-2" />
                      </div>
                    ) : step.hasVideo ? (
                      <div className="space-y-2">
                        <Badge className="w-full justify-center bg-green-100 text-green-800 border-green-200">
                          ✓ Video Ready
                        </Badge>
                        <div className="flex gap-2">
                          {step.videoUrl && (
                            <a 
                              href={step.videoUrl} 
                              target="_blank" 
                              rel="noopener noreferrer"
                              className="flex items-center gap-1 text-xs text-blue-600 hover:underline flex-1 justify-center py-1 px-2 bg-blue-50 rounded border border-blue-200"
                            >
                              <Play className="w-3 h-3" />
                              Preview
                            </a>
                          )}
                          <button
                            onClick={() => {
                              // Replace video functionality
                              const input = document.getElementById(`video-upload-${step.stepNumber}`) as HTMLInputElement;
                              if (input) input.click();
                            }}
                            className="flex items-center gap-1 text-xs text-orange-600 hover:underline flex-1 justify-center py-1 px-2 bg-orange-50 rounded border border-orange-200"
                          >
                            <Upload className="w-3 h-3" />
                            Replace
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <div className="text-center">
                          <div className={cn(
                            "inline-flex items-center gap-2 px-3 py-2 rounded-lg border-2 border-dashed transition-colors text-sm",
                            adminKey 
                              ? "border-blue-300 text-blue-700 bg-blue-50 hover:border-blue-500 hover:bg-blue-100 cursor-pointer"
                              : "border-gray-200 text-gray-400 bg-gray-50 cursor-not-allowed"
                          )}
                          onClick={() => {
                            if (adminKey) {
                              const input = document.getElementById(`video-upload-${step.stepNumber}`) as HTMLInputElement;
                              if (input) input.click();
                            }
                          }}
                          >
                            <Upload className="w-4 h-4" />
                            {adminKey ? 'Upload Video' : 'Auth Required'}
                          </div>
                        </div>
                        <input
                          type="file"
                          accept="video/mp4,video/mov,video/avi"
                          onChange={(e) => handleFileSelect(step.stepNumber, e)}
                          className="hidden"
                          id={`video-upload-${step.stepNumber}`}
                          disabled={!adminKey}
                        />
                      </div>
                    )}
                    
                    {/* File size indicator */}
                    <div className="text-xs text-gray-500 text-center border-t pt-2">
                      Max: 50MB • Format: MP4 recommended
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Status Messages */}
      {uploadError && (
        <Card className="border-red-200 bg-red-50">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-red-800">
              <AlertCircle className="w-5 h-5" />
              <span className="font-medium">Upload Error</span>
            </div>
            <p className="text-sm text-red-700 mt-1">{uploadError}</p>
          </CardContent>
        </Card>
      )}

      {uploadSuccess && (
        <Card className="border-green-200 bg-green-50">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-green-800">
              <CheckCircle className="w-5 h-5" />
              <span className="font-medium">Success</span>
            </div>
            <p className="text-sm text-green-700 mt-1">{uploadSuccess}</p>
          </CardContent>
        </Card>
      )}

      {/* Instructions */}
      <Card>
        <CardHeader>
          <CardTitle>Upload Guidelines</CardTitle>
        </CardHeader>
        <CardContent className="prose prose-sm">
          <ul className="space-y-2">
            <li><strong>File Format:</strong> MP4 recommended for best compatibility</li>
            <li><strong>Duration:</strong> No time limit - make videos as long as needed for thorough instruction</li>
            <li><strong>Size Limit:</strong> Maximum 50MB per video</li>
            <li><strong>Quality:</strong> 1080p preferred, minimum 720p</li>
            <li><strong>Audio:</strong> Clear narration with minimal background noise</li>
            <li><strong>Content:</strong> Comprehensive step-by-step instruction with detailed explanations</li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminProcedureVideoUpload;
