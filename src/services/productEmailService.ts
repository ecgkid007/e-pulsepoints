import { getFunctions, httpsCallable } from 'firebase/functions';

interface SendProductEmailData {
  userEmail: string;
  userName: string;
  productName: string;
  productDescription: string;
  downloadUrl: string;
  purchaseDate: string;
  transactionId: string;
}

interface SendEmailResponse {
  success: boolean;
  message: string;
}

export class ProductEmailService {
  private static functions = getFunctions();

  /**
   * Send product purchase confirmation email with download link
   */
  static async sendPurchaseEmail(data: SendProductEmailData): Promise<SendEmailResponse> {
    try {
      const sendEmail = httpsCallable<SendProductEmailData, SendEmailResponse>(
        this.functions,
        'sendProductPurchaseEmail'
      );

      const result = await sendEmail(data);
      console.log('✅ Email sent successfully:', result.data);
      
      return result.data;
    } catch (error) {
      console.error('❌ Error sending email:', error);
      throw new Error('Failed to send email. Please check your downloads section.');
    }
  }

  /**
   * Format purchase data for email
   */
  static formatPurchaseData(
    userEmail: string,
    userName: string,
    productName: string,
    productDescription: string,
    downloadUrl: string
  ): SendProductEmailData {
    const now = new Date();
    const transactionId = `TXN-${now.getTime()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
    
    return {
      userEmail,
      userName,
      productName,
      productDescription,
      downloadUrl: this.getFullDownloadUrl(downloadUrl),
      purchaseDate: now.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      }),
      transactionId
    };
  }

  /**
   * Convert relative URL to full Firebase Storage URL
   */
  private static getFullDownloadUrl(url: string): string {
    // If it's already a full URL, return as is
    if (url.startsWith('http://') || url.startsWith('https://')) {
      return url;
    }

    // Convert local path to Firebase Storage URL
    // You'll need to update this based on your actual Firebase Storage structure
    const fileName = url.split('/').pop();
    return `https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/digital-products%2F${fileName}?alt=media`;
  }
}
