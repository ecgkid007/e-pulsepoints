import jsPDF from 'jspdf';
import { Capacitor } from '@capacitor/core';
import { Filesystem, Directory } from '@capacitor/filesystem';

interface AlgorithmStep {
  question: string;
  correctAnswer?: string;
  options?: string[];
  feedback?: string;
}

interface AlgorithmData {
  name: string;
  description?: string;
  difficulty?: string;
  steps: AlgorithmStep[];
  category?: string;
}

/**
 * Export algorithm interactive flow to PDF
 * Optimized for minimal bundle size - uses only core jsPDF features
 */
export class AlgorithmPDFExporter {
  private pdf: jsPDF;
  private pageWidth: number;
  private pageHeight: number;
  private margin: number = 20;
  private currentY: number = 20;
  private algorithm!: AlgorithmData;

  constructor() {
    this.pdf = new jsPDF();
    this.pageWidth = this.pdf.internal.pageSize.getWidth();
    this.pageHeight = this.pdf.internal.pageSize.getHeight();
  }

  /**
   * Main export function
   */
  async exportAlgorithm(algorithm: AlgorithmData): Promise<void> {
    try {
      // Store algorithm reference
      this.algorithm = algorithm;
      
      // Header with branding
      this.addHeader();

      // Algorithm title and metadata
      this.addTitle(algorithm.name);
      this.addMetadata(algorithm);

      // Steps in zig-zag pattern
      this.addStepsZigZag(algorithm.steps);

      // Footer with branding
      this.addFooter();

      // Download/Save the PDF
      const fileName = `${algorithm.name.replace(/[^a-z0-9]/gi, '_')}_Algorithm.pdf`;
      
      if (Capacitor.isNativePlatform()) {
        // Android: Enhanced save using Capacitor Filesystem with better error handling
        try {
          // 100% RELIABLE: Use Filesystem + Share API
          const { Share } = await import('@capacitor/share');
          
          const pdfOutput = this.pdf.output('datauristring');
          const base64Data = pdfOutput.split(',')[1];
          
          // Save to Cache directory (always works)
          const result = await Filesystem.writeFile({
            path: fileName,
            data: base64Data,
            directory: Directory.Cache
          });
          
          console.log('✅ PDF saved to cache:', result.uri);
          
          // Use Share API to let user choose where to save
          await Share.share({
            title: this.algorithm.name,
            text: 'Algorithm PDF from E-Pulsepoints',
            url: result.uri,
            dialogTitle: 'Save PDF'
          });
          
          console.log('✅ PDF shared successfully');
        } catch (androidError) {
          console.warn('⚠️ Share failed, using browser download fallback:', androidError);
          
          // Fallback: Browser download
          try {
            const pdfBlob = this.pdf.output('blob');
            const downloadUrl = URL.createObjectURL(pdfBlob);
            const link = document.createElement('a');
            link.href = downloadUrl;
            link.download = fileName;
            link.style.display = 'none';
            
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(downloadUrl);
            
            console.log('📄 PDF download triggered via browser fallback');
          } catch (browserError) {
            console.error('❌ Browser download fallback also failed:', browserError);
            // Last resort: use jsPDF save method
            this.pdf.save(fileName);
          }
        }
      } else {
        // Web: Traditional download
        this.pdf.save(fileName);
      }

      return Promise.resolve();
    } catch (error) {
      console.error('❌ PDF export failed:', error);
      return Promise.reject(error);
    }
  }

  /**
   * Add header with E-pulsepoints branding
   */
  private addHeader(): void {
    // Background gradient effect (simulated with rectangles)
    this.pdf.setFillColor(124, 75, 255); // Purple
    this.pdf.rect(0, 0, this.pageWidth, 35, 'F');
    
    this.pdf.setFillColor(138, 90, 255); // Lighter purple
    this.pdf.rect(0, 0, this.pageWidth, 25, 'F');

    // Title
    this.pdf.setTextColor(255, 255, 255);
    this.pdf.setFontSize(20);
    this.pdf.setFont('helvetica', 'bold');
    this.pdf.text('🫀 E-pulsepoints', this.pageWidth / 2, 15, { align: 'center' });

    // Subtitle
    this.pdf.setFontSize(10);
    this.pdf.setFont('helvetica', 'normal');
    this.pdf.text('Algorithm Export - Master ECGs Daily', this.pageWidth / 2, 23, { align: 'center' });

    // Reset text color
    this.pdf.setTextColor(0, 0, 0);
    this.currentY = 45;
  }

  /**
   * Add algorithm title
   */
  private addTitle(name: string): void {
    this.pdf.setFontSize(18);
    this.pdf.setFont('helvetica', 'bold');
    this.pdf.setTextColor(26, 33, 66); // Dark blue
    
    // Wrap long titles
    const lines = this.pdf.splitTextToSize(name, this.pageWidth - (this.margin * 2));
    this.pdf.text(lines, this.pageWidth / 2, this.currentY, { align: 'center' });
    
    this.currentY += lines.length * 8 + 5;

    // Decorative line
    this.pdf.setDrawColor(124, 75, 255);
    this.pdf.setLineWidth(1);
    this.pdf.line(this.margin, this.currentY, this.pageWidth - this.margin, this.currentY);
    this.currentY += 10;
  }

  /**
   * Add metadata (difficulty, category, etc.)
   */
  private addMetadata(algorithm: AlgorithmData): void {
    this.pdf.setFontSize(9);
    this.pdf.setFont('helvetica', 'normal');
    this.pdf.setTextColor(100, 100, 100);

    const metadata: string[] = [];
    if (algorithm.difficulty) metadata.push(`Difficulty: ${algorithm.difficulty}`);
    if (algorithm.category) metadata.push(`Category: ${algorithm.category}`);
    metadata.push(`Steps: ${algorithm.steps.length}`);

    this.pdf.text(metadata.join(' | '), this.pageWidth / 2, this.currentY, { align: 'center' });
    this.currentY += 8;

    if (algorithm.description) {
      this.pdf.setFontSize(9);
      this.pdf.setTextColor(80, 80, 80);
      const descLines = this.pdf.splitTextToSize(algorithm.description, this.pageWidth - (this.margin * 2));
      this.pdf.text(descLines, this.pageWidth / 2, this.currentY, { align: 'center' });
      this.currentY += descLines.length * 5 + 10;
    } else {
      this.currentY += 5;
    }
  }

  /**
   * Add steps in detailed format with full quiz information
   * Optimized spacing with bold Helvetica for better readability
   */
  private addStepsZigZag(steps: AlgorithmStep[]): void {
    this.pdf.setFontSize(16);
    this.pdf.setFont('helvetica', 'bold');
    this.pdf.setTextColor(0, 0, 0);
    this.pdf.text('Clinical Decision Steps:', this.margin, this.currentY);
    this.currentY += 10;

    steps.forEach((step, index) => {
      // Check if we need a new page
      if (this.currentY + 60 > this.pageHeight - 40) {
        this.pdf.addPage();
        this.currentY = 20;
      }

      // Zig-zag pattern: Alternate left/right positioning
      const isLeft = index % 2 === 0;
      const boxWidth = (this.pageWidth - (this.margin * 2.5)) / 1.3;
      const xPos = isLeft ? this.margin : this.pageWidth - this.margin - boxWidth;

      // Step header with number - Bold with shadow effect
      this.pdf.setFillColor(124, 75, 255);
      this.pdf.roundedRect(xPos, this.currentY, boxWidth, 10, 2, 2, 'F');
      
      this.pdf.setTextColor(255, 255, 255);
      this.pdf.setFontSize(13);
      this.pdf.setFont('helvetica', 'bold');
      this.pdf.text(`STEP ${index + 1}`, xPos + 5, this.currentY + 7);
      
      this.currentY += 12;

      // Question/Scenario box - Compact but readable
      this.pdf.setFillColor(245, 247, 255);
      const questionLines = this.pdf.splitTextToSize(step.question, boxWidth - 8);
      const questionHeight = Math.max(20, Math.min(questionLines.length * 5 + 8, 32));
      this.pdf.roundedRect(xPos, this.currentY, boxWidth, questionHeight, 2, 2, 'F');
      
      this.pdf.setDrawColor(124, 75, 255);
      this.pdf.setLineWidth(0.8);
      this.pdf.roundedRect(xPos, this.currentY, boxWidth, questionHeight, 2, 2, 'S');

      // Question text - Bold and readable
      this.pdf.setTextColor(20, 20, 50);
      this.pdf.setFontSize(12);
      this.pdf.setFont('helvetica', 'bold');
      this.pdf.text(questionLines.slice(0, 5), xPos + 4, this.currentY + 6);
      
      this.currentY += questionHeight + 3;

      // Options (if available) - Compact with bold
      if (step.options && step.options.length > 0) {
        this.pdf.setFontSize(11);
        this.pdf.setFont('helvetica', 'bold');
        this.pdf.setTextColor(30, 30, 30);
        
        step.options.forEach((option, optIndex) => {
          const optionText = `${String.fromCharCode(65 + optIndex)}. ${option}`;
          const optionLines = this.pdf.splitTextToSize(optionText, boxWidth - 12);
          this.pdf.text(optionLines, xPos + 6, this.currentY);
          this.currentY += optionLines.length * 4.5 + 1;
        });
        
        this.currentY += 2;
      }

      // Correct answer - Bold with strong green
      if (step.correctAnswer) {
        this.pdf.setFillColor(220, 255, 220);
        const answerLines = this.pdf.splitTextToSize(`✓ ${step.correctAnswer}`, boxWidth - 8);
        const answerHeight = Math.max(10, answerLines.length * 4.5 + 4);
        this.pdf.roundedRect(xPos, this.currentY, boxWidth, answerHeight, 2, 2, 'F');
        
        this.pdf.setDrawColor(0, 180, 0);
        this.pdf.setLineWidth(0.8);
        this.pdf.roundedRect(xPos, this.currentY, boxWidth, answerHeight, 2, 2, 'S');

        this.pdf.setFontSize(11);
        this.pdf.setFont('helvetica', 'bold');
        this.pdf.setTextColor(0, 120, 0);
        this.pdf.text(answerLines, xPos + 4, this.currentY + 7);
        
        this.currentY += answerHeight + 2;
      }

      // Feedback/Explanation (if available) - Compact italic
      if (step.feedback) {
        this.pdf.setFontSize(10);
        this.pdf.setFont('helvetica', 'italic');
        this.pdf.setTextColor(70, 70, 70);
        const feedbackLines = this.pdf.splitTextToSize(`💡 ${step.feedback}`, boxWidth - 8);
        this.pdf.text(feedbackLines.slice(0, 3), xPos + 4, this.currentY);
        this.currentY += feedbackLines.slice(0, 3).length * 4 + 3;
      }

      // Compact separator
      if (index < steps.length - 1) {
        this.pdf.setDrawColor(200, 200, 200);
        this.pdf.setLineWidth(0.3);
        this.pdf.line(this.margin, this.currentY, this.pageWidth - this.margin, this.currentY);
        this.currentY += 8;
      }
    });

    this.currentY += 8;
  }

  /**
   * Add footer with branding
   */
  private addFooter(): void {
    const footerY = this.pageHeight - 20;

    // Decorative line
    this.pdf.setDrawColor(200, 200, 200);
    this.pdf.setLineWidth(0.5);
    this.pdf.line(this.margin, footerY - 5, this.pageWidth - this.margin, footerY - 5);

    // Footer text
    this.pdf.setFontSize(9);
    this.pdf.setFont('helvetica', 'italic');
    this.pdf.setTextColor(100, 100, 100);
    this.pdf.text('🫀 E-pulsepoints', this.pageWidth / 2, footerY, { align: 'center' });

    this.pdf.setFontSize(8);
    this.pdf.text('Master ECGs Daily, Earn PulsePoints, Excel in Cardiology', this.pageWidth / 2, footerY + 5, { align: 'center' });

    // URL
    this.pdf.setTextColor(124, 75, 255);
    this.pdf.text('ecgkid-pulsepoint.web.app', this.pageWidth / 2, footerY + 10, { align: 'center' });
  }
}

/**
 * Convenience function to export algorithm
 */
export async function exportAlgorithmToPDF(algorithm: AlgorithmData): Promise<void> {
  const exporter = new AlgorithmPDFExporter();
  return exporter.exportAlgorithm(algorithm);
}
