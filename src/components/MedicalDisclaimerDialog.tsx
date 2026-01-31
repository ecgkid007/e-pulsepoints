import { useState, useEffect } from 'react';
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogFooter,
  AlertDialogAction,
} from './ui/alert-dialog';
import { AlertTriangle } from 'lucide-react';

export function MedicalDisclaimerDialog() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const hasAccepted = localStorage.getItem('ecg-medical-disclaimer-accepted');
    if (!hasAccepted) {
      setOpen(true);
    }
  }, []);

  const handleAccept = () => {
    localStorage.setItem('ecg-medical-disclaimer-accepted', 'true');
    setOpen(false);
  };

  return (
    <AlertDialog open={open}>
      <AlertDialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <AlertDialogHeader>
          <AlertDialogTitle className="flex items-center gap-2 text-2xl">
            <AlertTriangle className="h-8 w-8 text-red-600" />
            Medical Disclaimer
          </AlertDialogTitle>
          <div className="text-left space-y-4 text-base text-gray-700">
            <p className="font-semibold text-gray-900 text-lg">
              ECG Kid is an educational tool designed exclusively for healthcare 
              professionals and medical students to practice and enhance their 
              ECG interpretation skills.
            </p>
            
            <div className="bg-red-50 border-2 border-red-300 rounded-lg p-5 space-y-3">
              <p className="font-bold text-red-900 text-lg flex items-center gap-2">
                <AlertTriangle className="h-5 w-5" />
                IMPORTANT - READ CAREFULLY:
              </p>
              <ul className="list-disc list-inside space-y-2 text-red-900">
                <li className="leading-relaxed">
                  <strong>NOT for Patient Care:</strong> This app is NOT a substitute 
                  for professional medical judgment, diagnosis, or treatment
                </li>
                <li className="leading-relaxed">
                  <strong>Educational Only:</strong> All content is for training and 
                  skill development purposes exclusively
                </li>
                <li className="leading-relaxed">
                  <strong>No Medical Advice:</strong> Do NOT use this app to diagnose 
                  or treat actual patients
                </li>
                <li className="leading-relaxed">
                  <strong>Consult Professionals:</strong> Always seek advice from qualified 
                  healthcare providers for real patient care decisions
                </li>
                <li className="leading-relaxed">
                  <strong>Not FDA Approved:</strong> This app is not approved as a medical 
                  device by the FDA or any regulatory body
                </li>
                <li className="leading-relaxed">
                  <strong>No Liability:</strong> The developers assume no responsibility for 
                  any consequences resulting from use of this educational tool
                </li>
              </ul>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <p className="font-semibold text-blue-900 mb-2">
                ✓ Appropriate Use:
              </p>
              <ul className="list-disc list-inside space-y-1 text-blue-800 text-sm">
                <li>Learning ECG interpretation skills</li>
                <li>Practicing with simulated clinical scenarios</li>
                <li>Medical education and training</li>
                <li>Continuing professional development</li>
                <li>Exam preparation and self-assessment</li>
              </ul>
            </div>

            <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
              <p className="font-semibold text-amber-900 mb-2">
                ✗ Inappropriate Use:
              </p>
              <ul className="list-disc list-inside space-y-1 text-amber-800 text-sm">
                <li>Diagnosing real patients</li>
                <li>Making treatment decisions</li>
                <li>Emergency medical situations</li>
                <li>Replacing professional consultation</li>
                <li>Clinical documentation or reporting</li>
              </ul>
            </div>

            <p className="text-sm text-gray-600 pt-4 border-t">
              <strong>By clicking "I Understand and Accept"</strong>, you acknowledge 
              that you have read, understood, and agree to use ECG Kid solely for 
              educational purposes. You confirm that you will not use this app for 
              actual patient care or medical decision-making.
            </p>

            <p className="text-xs text-gray-500 italic">
              This disclaimer must be accepted before accessing the app. If you do not 
              agree with these terms, please do not use this application.
            </p>
          </div>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogAction 
            onClick={handleAccept}
            className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3"
          >
            I Understand and Accept - Continue to App
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
