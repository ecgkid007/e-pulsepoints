import { Capacitor } from '@capacitor/core';
import { getFunctions, httpsCallable } from 'firebase/functions';
import { auth } from '@/firebase';
import { FirebaseStorageUrlHelper } from '@/utils/firebaseStorageUrlHelper';

export interface EmailOptions {
  to: string;
  subject: string;
  body: string;
  productName: string;
  productId: string;
  downloadUrl: string;
}

export class EmailService {
  /**
   * Send product via email with beautiful HTML template using Cloud Function
   */
  static async sendProductEmail(options: EmailOptions): Promise<{ success: boolean; message: string }> {
    console.log('📧 Starting email send process...', options);
    
    try {
      const { to, productName, body, downloadUrl } = options;
      const user = auth.currentUser;

      if (!user) {
        console.error('❌ No authenticated user');
        return {
          success: false,
          message: 'User must be authenticated'
        };
      }

      console.log('✅ User authenticated:', user.email);

      // Call Cloud Function to send email
      // Explicitly specify the region (us-central1 is default)
      const functions = getFunctions(undefined, 'us-central1');
      
      // Check if functions are properly initialized
      if (!functions) {
        console.error('❌ Firebase Functions not initialized');
        return {
          success: false,
          message: 'Firebase configuration error. Please contact support.'
        };
      }
      
      console.log('📞 Calling Cloud Function: sendProductPurchaseEmail');
      console.log('📞 Function region: us-central1');
      
      const sendEmail = httpsCallable(functions, 'sendProductPurchaseEmail');

      const now = new Date();
      const transactionId = `TXN-${now.getTime()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;

      // Normalize Firebase Storage URL (handles storage.googleapis.com and adds alt=media)
      const fullDownloadUrl = FirebaseStorageUrlHelper.normalizeStorageUrl(downloadUrl);

      console.log('📤 Calling Cloud Function with:', {
        userEmail: to,
        userName: user.displayName || 'there',
        productName,
        originalUrl: downloadUrl,
        normalizedUrl: fullDownloadUrl,
        transactionId
      });

      const result = await sendEmail({
        userEmail: to,
        userName: user.displayName || 'there',
        productName,
        productDescription: body,
        downloadUrl: fullDownloadUrl,
        purchaseDate: now.toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'long',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit'
        }),
        transactionId
      });

      console.log('✅ Email sent via Cloud Function:', result);

      return {
        success: true,
        message: 'Email sent successfully! Check your inbox (may take a few minutes).'
      };
    } catch (error: any) {
      console.error('❌ Failed to send email:', error);
      
      // Detailed error logging
      if (error.code) {
        console.error('Error code:', error.code);
      }
      if (error.message) {
        console.error('Error message:', error.message);
      }
      if (error.details) {
        console.error('Error details:', error.details);
      }
      
      // User-friendly error messages
      let errorMessage = 'Failed to send email.';
      
      if (error.code === 'functions/not-found') {
        errorMessage = 'Email service is being configured. Please download the file instead.';
        console.error('❌ Cloud Function not deployed. Run: firebase deploy --only functions');
      } else if (error.code === 'functions/unauthenticated') {
        errorMessage = 'Please sign in to receive emails.';
      } else if (error.code === 'functions/internal') {
        errorMessage = 'Email system error. Your purchase is saved in Downloads.';
        console.error('❌ Check Firebase Functions logs for details');
      }
      
      return {
        success: false,
        message: errorMessage
      };
    }
  }

  /**
   * Create beautiful HTML email template
   */
  private static createEmailTemplate(productName: string, message: string, downloadUrl: string): string {
    return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${productName} - E-Pulsepoints</title>
</head>
<body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background: linear-gradient(135deg, #E0F2FE 0%, #F5F3FF 50%, #FECACA 100%);">
  <table width="100%" cellpadding="0" cellspacing="0" style="max-width: 600px; margin: 40px auto; background: white; border-radius: 20px; overflow: hidden; box-shadow: 0 10px 40px rgba(0,0,0,0.1);">
    <!-- Header -->
    <tr>
      <td style="background: linear-gradient(135deg, #3B82F6 0%, #8B5CF6 100%); padding: 40px 30px; text-align: center;">
        <h1 style="margin: 0; color: white; font-size: 32px; font-weight: 900; text-shadow: 0 2px 10px rgba(0,0,0,0.2);">
          ⚡ E-Pulsepoints
        </h1>
        <p style="margin: 10px 0 0 0; color: rgba(255,255,255,0.9); font-size: 16px; font-weight: 600;">
          Your Medical Learning Companion
        </p>
      </td>
    </tr>
    
    <!-- Body -->
    <tr>
      <td style="padding: 40px 30px;">
        <div style="text-align: center; margin-bottom: 30px;">
          <div style="display: inline-block; background: linear-gradient(135deg, #10B981 0%, #3B82F6 100%); color: white; padding: 10px 25px; border-radius: 50px; font-weight: 700; font-size: 14px; margin-bottom: 20px;">
            🎉 Purchase Successful
          </div>
        </div>
        
        <h2 style="margin: 0 0 20px 0; color: #1F2937; font-size: 24px; font-weight: 800; text-align: center;">
          ${productName}
        </h2>
        
        <p style="margin: 0 0 30px 0; color: #6B7280; font-size: 16px; line-height: 1.6; text-align: center;">
          ${message}
        </p>
        
        <!-- Download Button -->
        <div style="text-align: center; margin: 40px 0;">
          <a href="${downloadUrl}" style="display: inline-block; background: linear-gradient(135deg, #3B82F6 0%, #8B5CF6 100%); color: white; text-decoration: none; padding: 18px 40px; border-radius: 50px; font-weight: 700; font-size: 18px; box-shadow: 0 4px 20px rgba(59,130,246,0.4); transition: transform 0.2s;">
            📥 Download Now
          </a>
        </div>
        
        <!-- Features -->
        <div style="background: linear-gradient(135deg, #F0F9FF 0%, #F5F3FF 100%); border-radius: 15px; padding: 25px; margin: 30px 0;">
          <h3 style="margin: 0 0 15px 0; color: #1F2937; font-size: 18px; font-weight: 700;">
            ✨ What's Included
          </h3>
          <ul style="margin: 0; padding-left: 20px; color: #6B7280; line-height: 1.8;">
            <li>High-quality PDF format</li>
            <li>Instant download access</li>
            <li>Lifetime access to your purchase</li>
            <li>Regular content updates</li>
          </ul>
        </div>
        
        <!-- Support -->
        <div style="background: #FEF3C7; border-left: 4px solid #F59E0B; padding: 20px; border-radius: 10px; margin: 30px 0;">
          <p style="margin: 0; color: #92400E; font-size: 14px; line-height: 1.6;">
            <strong style="font-weight: 700;">💡 Need Help?</strong><br>
            If you have any questions or need assistance, feel free to reach out to our support team.
          </p>
        </div>
      </td>
    </tr>
    
    <!-- Footer -->
    <tr>
      <td style="background: #F9FAFB; padding: 30px; text-align: center; border-top: 1px solid #E5E7EB;">
        <p style="margin: 0 0 10px 0; color: #9CA3AF; font-size: 14px;">
          Thank you for choosing E-Pulsepoints!
        </p>
        <p style="margin: 0; color: #D1D5DB; font-size: 12px;">
          © ${new Date().getFullYear()} E-Pulsepoints. All rights reserved.
        </p>
        <div style="margin-top: 20px;">
          <span style="margin: 0 10px; color: #9CA3AF; font-size: 24px;">❤️</span>
          <span style="margin: 0 10px; color: #9CA3AF; font-size: 24px;">💎</span>
          <span style="margin: 0 10px; color: #9CA3AF; font-size: 24px;">⚡</span>
        </div>
      </td>
    </tr>
  </table>
</body>
</html>
    `;
  }

  /**
   * Send feedback request email
   */
  static async sendFeedbackEmail(
    userEmail: string,
    productName: string
  ): Promise<{ success: boolean; message: string }> {
    try {
      const subject = `How was your experience with ${productName}?`;
      const body = `Hi there!\n\nWe'd love to hear your feedback on ${productName}!\n\nPlease rate your experience:\n⭐⭐⭐⭐⭐ (1-5 stars)\n\nWhat did you like?\n\nWhat could we improve?\n\nThank you for your feedback!\n\nBest regards,\nE-Pulsepoints Team`;

      const mailtoLink = `mailto:support@epulsepoints.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

      if (Capacitor.isNativePlatform()) {
        const { Browser } = await import('@capacitor/browser');
        await Browser.open({ url: mailtoLink });
      } else {
        window.location.href = mailtoLink;
      }

      return {
        success: true,
        message: 'Feedback email opened'
      };
    } catch (error) {
      console.error('❌ Failed to send feedback email:', error);
      return {
        success: false,
        message: 'Failed to open feedback email'
      };
    }
  }
}

export const emailService = new EmailService();
