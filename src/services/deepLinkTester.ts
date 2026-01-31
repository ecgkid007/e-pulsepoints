import { DeepLinkService } from '@/services/deepLinkService';
import { DeepLinkAnalyticsService } from '@/services/deepLinkAnalyticsService';

/**
 * Deep Link Testing Suite
 * 
 * Run this to verify all deep link paths are properly configured
 */

interface TestResult {
  path: string;
  customScheme: string;
  https: string;
  validation: boolean;
  status: 'PASS' | 'FAIL';
  error?: string;
}

export class DeepLinkTester {
  private results: TestResult[] = [];
  
  /**
   * Run all deep link tests
   */
  async runAllTests(): Promise<{
    passed: number;
    failed: number;
    total: number;
    results: TestResult[];
  }> {
    console.log('🧪 Starting Deep Link Tests...\n');
    
    this.results = [];
    
    // Test all content types
    await this.testLesson();
    await this.testModule();
    await this.testQuiz();
    await this.testAlgorithm();
    await this.testReel();
    await this.testProfile();
    await this.testPost();
    await this.testAnnouncement();
    await this.testProduct();
    await this.testComboOffer();
    await this.testShop();
    await this.testInvite();
    await this.testCommunity();
    
    // Calculate results
    const passed = this.results.filter(r => r.status === 'PASS').length;
    const failed = this.results.filter(r => r.status === 'FAIL').length;
    const total = this.results.length;
    
    // Print summary
    console.log('\n📊 Test Summary:');
    console.log(`✅ Passed: ${passed}/${total}`);
    console.log(`❌ Failed: ${failed}/${total}`);
    console.log(`📈 Success Rate: ${((passed / total) * 100).toFixed(1)}%\n`);
    
    return { passed, failed, total, results: this.results };
  }
  
  /**
   * Test lesson deep link
   */
  private async testLesson(): Promise<void> {
    const lessonNumber = 5;
    const path = `/lesson/${lessonNumber}`;
    
    try {
      const links = DeepLinkService.generateLink(path);
      const validation = DeepLinkService.isValidLessonNumber(lessonNumber);
      
      this.results.push({
        path,
        customScheme: links.customScheme,
        https: links.https,
        validation,
        status: validation ? 'PASS' : 'FAIL',
        error: validation ? undefined : 'Invalid lesson number'
      });
      
      console.log(`✅ Lesson Test: ${links.https}`);
    } catch (error) {
      this.results.push({
        path,
        customScheme: '',
        https: '',
        validation: false,
        status: 'FAIL',
        error: String(error)
      });
      console.log(`❌ Lesson Test Failed: ${error}`);
    }
  }
  
  /**
   * Test module deep link
   */
  private async testModule(): Promise<void> {
    const moduleId = 2;
    const path = `/module/${moduleId}`;
    
    try {
      const links = DeepLinkService.generateLink(path);
      const validation = DeepLinkService.validateParameter(String(moduleId), 'number');
      
      this.results.push({
        path,
        customScheme: links.customScheme,
        https: links.https,
        validation,
        status: validation ? 'PASS' : 'FAIL'
      });
      
      console.log(`✅ Module Test: ${links.https}`);
    } catch (error) {
      this.results.push({
        path,
        customScheme: '',
        https: '',
        validation: false,
        status: 'FAIL',
        error: String(error)
      });
      console.log(`❌ Module Test Failed: ${error}`);
    }
  }
  
  /**
   * Test quiz deep link
   */
  private async testQuiz(): Promise<void> {
    const quizId = 'ecg-basics-quiz-1';
    const path = `/quiz/${quizId}`;
    
    try {
      const links = DeepLinkService.generateLink(path);
      const validation = DeepLinkService.validateParameter(quizId, 'alphanumeric');
      
      this.results.push({
        path,
        customScheme: links.customScheme,
        https: links.https,
        validation,
        status: validation ? 'PASS' : 'FAIL'
      });
      
      console.log(`✅ Quiz Test: ${links.https}`);
    } catch (error) {
      this.results.push({
        path,
        customScheme: '',
        https: '',
        validation: false,
        status: 'FAIL',
        error: String(error)
      });
      console.log(`❌ Quiz Test Failed: ${error}`);
    }
  }
  
  /**
   * Test algorithm deep link
   */
  private async testAlgorithm(): Promise<void> {
    const algorithmName = 'acls';
    const path = `/algorithm/${algorithmName}`;
    
    try {
      const links = DeepLinkService.generateLink(path);
      const validation = DeepLinkService.validateParameter(algorithmName, 'alphanumeric');
      
      this.results.push({
        path,
        customScheme: links.customScheme,
        https: links.https,
        validation,
        status: validation ? 'PASS' : 'FAIL'
      });
      
      console.log(`✅ Algorithm Test: ${links.https}`);
    } catch (error) {
      this.results.push({
        path,
        customScheme: '',
        https: '',
        validation: false,
        status: 'FAIL',
        error: String(error)
      });
      console.log(`❌ Algorithm Test Failed: ${error}`);
    }
  }
  
  /**
   * Test reel deep link
   */
  private async testReel(): Promise<void> {
    const reelId = 'reel-001-1735000000';
    const path = `/reel/${reelId}`;
    
    try {
      const links = DeepLinkService.generateLink(path);
      const validation = DeepLinkService.isValidReelId(reelId);
      
      this.results.push({
        path,
        customScheme: links.customScheme,
        https: links.https,
        validation,
        status: validation ? 'PASS' : 'FAIL'
      });
      
      console.log(`✅ Reel Test: ${links.https}`);
    } catch (error) {
      this.results.push({
        path,
        customScheme: '',
        https: '',
        validation: false,
        status: 'FAIL',
        error: String(error)
      });
      console.log(`❌ Reel Test Failed: ${error}`);
    }
  }
  
  /**
   * Test profile deep link
   */
  private async testProfile(): Promise<void> {
    const userId = 'testuser123';
    const path = `/profile/${userId}`;
    
    try {
      const links = DeepLinkService.generateLink(path);
      const validation = DeepLinkService.validateParameter(userId, 'alphanumeric');
      
      this.results.push({
        path,
        customScheme: links.customScheme,
        https: links.https,
        validation,
        status: validation ? 'PASS' : 'FAIL'
      });
      
      console.log(`✅ Profile Test: ${links.https}`);
    } catch (error) {
      this.results.push({
        path,
        customScheme: '',
        https: '',
        validation: false,
        status: 'FAIL',
        error: String(error)
      });
      console.log(`❌ Profile Test Failed: ${error}`);
    }
  }
  
  /**
   * Test post deep link
   */
  private async testPost(): Promise<void> {
    const postId = 'post456';
    const path = `/post/${postId}`;
    
    try {
      const links = DeepLinkService.generateLink(path);
      const validation = DeepLinkService.validateParameter(postId, 'alphanumeric');
      
      this.results.push({
        path,
        customScheme: links.customScheme,
        https: links.https,
        validation,
        status: validation ? 'PASS' : 'FAIL'
      });
      
      console.log(`✅ Post Test: ${links.https}`);
    } catch (error) {
      this.results.push({
        path,
        customScheme: '',
        https: '',
        validation: false,
        status: 'FAIL',
        error: String(error)
      });
      console.log(`❌ Post Test Failed: ${error}`);
    }
  }
  
  /**
   * Test announcement deep link
   */
  private async testAnnouncement(): Promise<void> {
    const announcementId = 'announcement789';
    const path = `/announcement/${announcementId}`;
    
    try {
      const links = DeepLinkService.generateLink(path);
      const validation = DeepLinkService.validateParameter(announcementId, 'alphanumeric');
      
      this.results.push({
        path,
        customScheme: links.customScheme,
        https: links.https,
        validation,
        status: validation ? 'PASS' : 'FAIL'
      });
      
      console.log(`✅ Announcement Test: ${links.https}`);
    } catch (error) {
      this.results.push({
        path,
        customScheme: '',
        https: '',
        validation: false,
        status: 'FAIL',
        error: String(error)
      });
      console.log(`❌ Announcement Test Failed: ${error}`);
    }
  }
  
  /**
   * Test product deep link
   */
  private async testProduct(): Promise<void> {
    const productId = 'premium-bundle';
    const path = `/product/${productId}`;
    
    try {
      const links = DeepLinkService.generateLink(path, { promo: 'TEST50' });
      const validation = DeepLinkService.validateParameter(productId, 'alphanumeric');
      
      this.results.push({
        path: `${path}?promo=TEST50`,
        customScheme: links.customScheme,
        https: links.https,
        validation,
        status: validation ? 'PASS' : 'FAIL'
      });
      
      console.log(`✅ Product Test: ${links.https}`);
    } catch (error) {
      this.results.push({
        path,
        customScheme: '',
        https: '',
        validation: false,
        status: 'FAIL',
        error: String(error)
      });
      console.log(`❌ Product Test Failed: ${error}`);
    }
  }
  
  /**
   * Test combo offer deep link
   */
  private async testComboOffer(): Promise<void> {
    const offerId = 'winter-sale';
    const path = `/combo/${offerId}`;
    
    try {
      const links = DeepLinkService.generateLink(path);
      const validation = DeepLinkService.validateParameter(offerId, 'alphanumeric');
      
      this.results.push({
        path,
        customScheme: links.customScheme,
        https: links.https,
        validation,
        status: validation ? 'PASS' : 'FAIL'
      });
      
      console.log(`✅ Combo Offer Test: ${links.https}`);
    } catch (error) {
      this.results.push({
        path,
        customScheme: '',
        https: '',
        validation: false,
        status: 'FAIL',
        error: String(error)
      });
      console.log(`❌ Combo Offer Test Failed: ${error}`);
    }
  }
  
  /**
   * Test shop deep link
   */
  private async testShop(): Promise<void> {
    const path = '/shop';
    
    try {
      const links = DeepLinkService.generateLink(path);
      
      this.results.push({
        path,
        customScheme: links.customScheme,
        https: links.https,
        validation: true,
        status: 'PASS'
      });
      
      console.log(`✅ Shop Test: ${links.https}`);
    } catch (error) {
      this.results.push({
        path,
        customScheme: '',
        https: '',
        validation: false,
        status: 'FAIL',
        error: String(error)
      });
      console.log(`❌ Shop Test Failed: ${error}`);
    }
  }
  
  /**
   * Test invite/referral deep link
   */
  private async testInvite(): Promise<void> {
    const referralCode = 'FRIEND2026';
    const path = `/invite/${referralCode}`;
    
    try {
      const links = DeepLinkService.generateLink(path, { referrer: 'user123' });
      const validation = DeepLinkService.validateParameter(referralCode, 'alphanumeric');
      
      this.results.push({
        path: `${path}?referrer=user123`,
        customScheme: links.customScheme,
        https: links.https,
        validation,
        status: validation ? 'PASS' : 'FAIL'
      });
      
      console.log(`✅ Invite Test: ${links.https}`);
    } catch (error) {
      this.results.push({
        path,
        customScheme: '',
        https: '',
        validation: false,
        status: 'FAIL',
        error: String(error)
      });
      console.log(`❌ Invite Test Failed: ${error}`);
    }
  }
  
  /**
   * Test community deep link
   */
  private async testCommunity(): Promise<void> {
    const path = '/community';
    
    try {
      const links = DeepLinkService.generateLink(path);
      
      this.results.push({
        path,
        customScheme: links.customScheme,
        https: links.https,
        validation: true,
        status: 'PASS'
      });
      
      console.log(`✅ Community Test: ${links.https}`);
    } catch (error) {
      this.results.push({
        path,
        customScheme: '',
        https: '',
        validation: false,
        status: 'FAIL',
        error: String(error)
      });
      console.log(`❌ Community Test Failed: ${error}`);
    }
  }
  
  /**
   * Test UTM parameter generation
   */
  async testUTMParameters(): Promise<boolean> {
    console.log('\n🧪 Testing UTM Parameters...');
    
    try {
      const link = DeepLinkService.generateTrackedLink('/lesson/5', {
        source: 'email',
        medium: 'campaign',
        campaign: 'test2026',
        content: 'button'
      });
      
      const utmParams = DeepLinkService.parseUTMParams(link);
      
      const allPresent = 
        utmParams.source === 'email' &&
        utmParams.medium === 'campaign' &&
        utmParams.campaign === 'test2026' &&
        utmParams.content === 'button';
      
      if (allPresent) {
        console.log(`✅ UTM Test: ${link}`);
        return true;
      } else {
        console.log(`❌ UTM Test Failed: Missing parameters`);
        return false;
      }
    } catch (error) {
      console.log(`❌ UTM Test Failed: ${error}`);
      return false;
    }
  }
  
  /**
   * Generate test report
   */
  generateReport(): string {
    const header = '# Deep Link Test Report\n\n';
    const date = `**Date:** ${new Date().toISOString()}\n\n`;
    
    const summary = `## Summary\n\n` +
      `- Total Tests: ${this.results.length}\n` +
      `- Passed: ${this.results.filter(r => r.status === 'PASS').length}\n` +
      `- Failed: ${this.results.filter(r => r.status === 'FAIL').length}\n\n`;
    
    const details = `## Test Results\n\n` +
      this.results.map(r => {
        const status = r.status === 'PASS' ? '✅' : '❌';
        return `### ${status} ${r.path}\n\n` +
          `- **Custom Scheme:** \`${r.customScheme}\`\n` +
          `- **HTTPS:** \`${r.https}\`\n` +
          `- **Validation:** ${r.validation ? '✅' : '❌'}\n` +
          (r.error ? `- **Error:** ${r.error}\n` : '') +
          '\n';
      }).join('');
    
    return header + date + summary + details;
  }
}

// Export test runner
export const deepLinkTester = new DeepLinkTester();
