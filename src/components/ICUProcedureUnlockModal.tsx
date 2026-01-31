import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  Crown, 
  Lock, 
  CheckCircle, 
  IndianRupee,
  Sparkles,
  Gift,
  Star,
  Zap
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { icuProcedureService } from '@/services/icuProcedureService';
import { useAuth } from '@/hooks/useAuth';
import { toast } from '@/components/ui/use-toast';

interface ICUProcedureUnlockModalProps {
  isOpen: boolean;
  onClose: () => void;
  procedureId?: number; // If provided, show single unlock option
  procedureName?: string;
  onPurchaseSuccess: (type: 'single' | 'all', procedureId?: number) => void;
}

export const ICUProcedureUnlockModal: React.FC<ICUProcedureUnlockModalProps> = ({
  isOpen,
  onClose,
  procedureId,
  procedureName,
  onPurchaseSuccess
}) => {
  const { user } = useAuth();
  const [isProcessing, setIsProcessing] = useState(false);
  const [selectedOption, setSelectedOption] = useState<'single' | 'all'>('single');

  const handlePurchase = async (purchaseType: 'single' | 'all') => {
    if (!user) {
      toast({
        title: 'Authentication Required',
        description: 'Please login to purchase procedure unlocks.',
        variant: 'destructive'
      });
      return;
    }

    setIsProcessing(true);

    try {
      // In a real implementation, you would integrate with Google Play Billing
      // For now, we'll simulate the purchase process
      const mockTransactionId = `txn_${Date.now()}`;
      
      const result = await icuProcedureService.processPurchase(
        user.uid,
        purchaseType,
        purchaseType === 'single' ? procedureId : undefined,
        mockTransactionId
      );

      if (result.success) {
        toast({
          title: 'Purchase Successful!',
          description: result.message,
          duration: 5000
        });
        
        onPurchaseSuccess(purchaseType, procedureId);
        onClose();
      } else {
        toast({
          title: 'Purchase Failed',
          description: result.message,
          variant: 'destructive'
        });
      }
    } catch (error) {
      console.error('Purchase error:', error);
      toast({
        title: 'Purchase Failed',
        description: 'An unexpected error occurred. Please try again.',
        variant: 'destructive'
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const singleUnlockPrice = icuProcedureService.getUnlockCost(procedureId || 1);
  const allUnlockPrice = icuProcedureService.getAllUnlockCost();

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md mx-auto bg-gradient-to-br from-white via-purple-50/30 to-blue-50/30">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-lg font-bold bg-gradient-to-r from-purple-700 to-blue-600 bg-clip-text text-transparent">
            <Crown className="w-5 h-5 text-yellow-500 drop-shadow-sm" />
            Unlock ICU Procedures
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Single Procedure Unlock */}
          {procedureId && (
            <Card 
              className={cn(
                "border-2 cursor-pointer transition-all duration-300 hover:scale-[1.02]",
                selectedOption === 'single' 
                  ? "border-blue-500 bg-gradient-to-br from-blue-50 to-cyan-50 shadow-lg shadow-blue-200/50" 
                  : "border-gray-200 hover:border-blue-300 bg-white"
              )}
              onClick={() => setSelectedOption('single')}
            >
              <CardContent className="p-4">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <Lock className="w-5 h-5 text-blue-600" />
                    <h3 className="font-semibold text-gray-900">Single Procedure</h3>
                  </div>
                  <Badge variant="outline" className="bg-blue-100 text-blue-700 border-blue-300">
                    Unlock Now
                  </Badge>
                </div>
                
                <p className="text-sm text-gray-600 mb-3">
                  Unlock "{procedureName}" and continue your ICU training journey
                </p>
                
                <div className="flex items-center gap-2 mb-3">
                  <IndianRupee className="w-5 h-5 text-green-600" />
                  <span className="text-2xl font-bold text-green-600">{singleUnlockPrice}</span>
                  <span className="text-sm text-gray-500">one-time payment</span>
                </div>

                <div className="flex items-center gap-2 text-xs text-gray-500">
                  <CheckCircle className="w-3 h-3" />
                  <span>Instant access</span>
                  <CheckCircle className="w-3 h-3" />
                  <span>High-quality video</span>
                </div>
              </CardContent>
            </Card>
          )}

          {/* All Procedures Unlock */}
          <Card 
            className={cn(
              "border-2 cursor-pointer transition-all duration-300 hover:scale-[1.02] relative overflow-hidden",
              selectedOption === 'all' 
                ? "border-purple-500 bg-gradient-to-br from-purple-50 via-pink-50 to-purple-50 shadow-lg shadow-purple-300/50" 
                : "border-purple-200 hover:border-purple-400 bg-gradient-to-br from-white to-purple-50/30"
            )}
            onClick={() => setSelectedOption('all')}
          >
            {/* Animated gradient background */}
            <div className="absolute inset-0 bg-gradient-to-r from-purple-400/10 via-pink-400/10 to-purple-400/10 animate-gradient-x" />
            
            {/* Best Value Badge */}
            <div className="absolute top-2 right-2 z-10">
              <Badge className="bg-gradient-to-r from-purple-600 via-pink-600 to-purple-600 text-white border-0 shadow-lg animate-pulse">
                <Sparkles className="w-3 h-3 mr-1" />
                Best Value
              </Badge>
            </div>

            <CardContent className="p-4 relative z-10">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Crown className="w-5 h-5 text-purple-600" />
                  <h3 className="font-semibold text-gray-900">All Procedures</h3>
                </div>
              </div>
              
              <p className="text-sm text-gray-600 mb-3">
                Unlock all 13 ICU procedures and become a complete ICU specialist
              </p>
              
              <div className="flex items-center gap-2 mb-3">
                <div className="flex items-center gap-1">
                  <IndianRupee className="w-5 h-5 text-purple-600" />
                  <span className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">{allUnlockPrice}</span>
                </div>
                <div className="flex items-center gap-1 text-xs text-gray-500">
                  <span className="line-through">₹377</span>
                  <Badge variant="outline" className="bg-green-100 text-green-700 border-green-300 px-1.5 py-0.5 font-bold">
                    Save 47%
                  </Badge>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs text-gray-600 mb-3">
                <div className="flex items-center gap-1">
                  <CheckCircle className="w-3 h-3 text-green-500" />
                  <span>13 procedures</span>
                </div>
                <div className="flex items-center gap-1">
                  <CheckCircle className="w-3 h-3 text-green-500" />
                  <span>Lifetime access</span>
                </div>
                <div className="flex items-center gap-1">
                  <CheckCircle className="w-3 h-3 text-green-500" />
                  <span>No waiting</span>
                </div>
                <div className="flex items-center gap-1">
                  <CheckCircle className="w-3 h-3 text-green-500" />
                  <span>Premium content</span>
                </div>
              </div>

              {/* Savings Highlight */}
              <div className="bg-gradient-to-r from-purple-100 via-pink-100 to-purple-100 p-2.5 rounded-lg border border-purple-200">
                <div className="flex items-center gap-2">
                  <Gift className="w-4 h-4 text-purple-600" />
                  <span className="text-sm font-semibold text-purple-700">
                    Save ₹178 compared to individual purchases
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* What You Get */}
          <div className="bg-gradient-to-br from-gray-50 to-blue-50/50 p-4 rounded-lg border border-gray-200">
            <h4 className="font-semibold text-gray-900 mb-2 flex items-center gap-2">
              <Star className="w-4 h-4 text-yellow-500" />
              What You Get
            </h4>
            <div className="space-y-1 text-sm text-gray-600">
              <div className="flex items-center gap-2">
                <Zap className="w-3 h-3 text-blue-500" />
                <span>High-definition procedure videos</span>
              </div>
              <div className="flex items-center gap-2">
                <Zap className="w-3 h-3 text-blue-500" />
                <span>Step-by-step guided learning</span>
              </div>
              <div className="flex items-center gap-2">
                <Zap className="w-3 h-3 text-blue-500" />
                <span>Clinical pearls and tips</span>
              </div>
              <div className="flex items-center gap-2">
                <Zap className="w-3 h-3 text-blue-500" />
                <span>Progress tracking and achievements</span>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 pt-2">
            <Button
              variant="outline"
              onClick={onClose}
              className="flex-1 hover:bg-gray-100"
              disabled={isProcessing}
            >
              Maybe Later
            </Button>
            
            <Button
              onClick={() => handlePurchase(selectedOption)}
              disabled={isProcessing}
              className={cn(
                "flex-1 font-semibold shadow-lg transition-all",
                selectedOption === 'all'
                  ? "bg-gradient-to-r from-purple-600 via-pink-600 to-purple-600 hover:from-purple-700 hover:via-pink-700 hover:to-purple-700 bg-[length:200%_100%] animate-gradient-x"
                  : "bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700"
              )}
            >
              {isProcessing ? (
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Processing...
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <IndianRupee className="w-4 h-4" />
                  Unlock {selectedOption === 'all' ? 'All' : 'Now'}
                </div>
              )}
            </Button>
          </div>

          {/* Security Note */}
          <p className="text-xs text-center text-gray-500 pt-2">
            🔒 Secure payment via Google Play Store • No recurring charges
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
};