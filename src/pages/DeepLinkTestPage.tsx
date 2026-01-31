import React, { useState } from 'react';
import { deepLinkTester } from '@/services/deepLinkTester';
import { DeepLinkService } from '@/services/deepLinkService';
import { Button } from '@/components/ui/button';
import { Copy, ExternalLink, Share2 } from 'lucide-react';
import { toast } from '@/components/ui/use-toast';
import { Share } from '@capacitor/share';
import { Capacitor } from '@capacitor/core';

interface TestResult {
  path: string;
  customScheme: string;
  https: string;
  validation: boolean;
  status: 'PASS' | 'FAIL';
  error?: string;
}

const DeepLinkTestPage: React.FC = () => {
  const [testing, setTesting] = useState(false);
  const [results, setResults] = useState<TestResult[]>([]);
  const [summary, setSummary] = useState<{
    passed: number;
    failed: number;
    total: number;
  } | null>(null);

  const runTests = async () => {
    setTesting(true);
    setResults([]);
    setSummary(null);

    try {
      const testResults = await deepLinkTester.runAllTests();
      setResults(testResults.results);
      setSummary({
        passed: testResults.passed,
        failed: testResults.failed,
        total: testResults.total,
      });

      // Also test UTM parameters
      await deepLinkTester.testUTMParameters();

      toast({
        title: 'Tests Complete!',
        description: `${testResults.passed}/${testResults.total} tests passed`,
      });
    } catch (error) {
      console.error('Test error:', error);
      toast({
        title: 'Test Failed',
        description: String(error),
        variant: 'destructive',
      });
    } finally {
      setTesting(false);
    }
  };

  const copyLink = async (link: string) => {
    try {
      await navigator.clipboard.writeText(link);
      toast({
        title: 'Copied!',
        description: 'Link copied to clipboard',
      });
    } catch (error) {
      console.error('Copy failed:', error);
    }
  };

  const shareLink = async (link: string, title: string) => {
    if (Capacitor.isNativePlatform()) {
      try {
        await Share.share({
          title,
          text: `Test deep link: ${title}`,
          url: link,
          dialogTitle: 'Share Test Link',
        });
      } catch (error) {
        console.error('Share failed:', error);
      }
    } else {
      await copyLink(link);
    }
  };

  const openLink = (link: string) => {
    window.open(link, '_blank');
  };

  const generateQuickLinks = () => {
    return [
      {
        title: 'Lesson 5',
        url: DeepLinkService.shareLesson(5),
        icon: '📚',
      },
      {
        title: 'Reel Demo',
        url: DeepLinkService.shareReel('reel-001-1735000000'),
        icon: '🎬',
      },
      {
        title: 'Quiz',
        url: 'https://links.ecgkid.com/quiz/ecg-basics-1',
        icon: '❓',
      },
      {
        title: 'Community',
        url: 'https://links.ecgkid.com/community',
        icon: '👥',
      },
      {
        title: 'Shop',
        url: 'https://links.ecgkid.com/shop',
        icon: '🛒',
      },
      {
        title: 'Referral',
        url: DeepLinkService.generateReferralLink('TEST2026', 'testuser'),
        icon: '🎁',
      },
    ];
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 p-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-2xl shadow-xl p-6 mb-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            🔗 Deep Link Testing Suite
          </h1>
          <p className="text-gray-600 mb-4">
            Verify all deep link paths are properly configured before production
          </p>

          <Button
            onClick={runTests}
            disabled={testing}
            className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-3 rounded-lg font-semibold"
          >
            {testing ? '⏳ Running Tests...' : '▶️ Run All Tests'}
          </Button>
        </div>

        {/* Summary */}
        {summary && (
          <div className="bg-white rounded-2xl shadow-xl p-6 mb-6">
            <h2 className="text-xl font-bold mb-4">📊 Test Summary</h2>
            <div className="grid grid-cols-3 gap-4">
              <div className="bg-gray-50 rounded-lg p-4 text-center">
                <div className="text-3xl font-bold text-gray-900">
                  {summary.total}
                </div>
                <div className="text-sm text-gray-600">Total Tests</div>
              </div>
              <div className="bg-green-50 rounded-lg p-4 text-center">
                <div className="text-3xl font-bold text-green-600">
                  {summary.passed}
                </div>
                <div className="text-sm text-green-600">Passed</div>
              </div>
              <div className="bg-red-50 rounded-lg p-4 text-center">
                <div className="text-3xl font-bold text-red-600">
                  {summary.failed}
                </div>
                <div className="text-sm text-red-600">Failed</div>
              </div>
            </div>
            <div className="mt-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-600">Success Rate</span>
                <span className="text-sm font-semibold">
                  {((summary.passed / summary.total) * 100).toFixed(1)}%
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-gradient-to-r from-green-500 to-green-600 h-2 rounded-full"
                  style={{
                    width: `${(summary.passed / summary.total) * 100}%`,
                  }}
                />
              </div>
            </div>
          </div>
        )}

        {/* Quick Test Links */}
        <div className="bg-white rounded-2xl shadow-xl p-6 mb-6">
          <h2 className="text-xl font-bold mb-4">🚀 Quick Test Links</h2>
          <p className="text-sm text-gray-600 mb-4">
            Tap to open, long-press to share or copy
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {generateQuickLinks().map((link, index) => (
              <div
                key={index}
                className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">{link.icon}</span>
                    <span className="font-semibold text-gray-900">
                      {link.title}
                    </span>
                  </div>
                </div>
                <div className="text-xs text-gray-500 mb-3 break-all">
                  {link.url}
                </div>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => openLink(link.url)}
                    className="flex-1"
                  >
                    <ExternalLink className="w-3 h-3 mr-1" />
                    Open
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => copyLink(link.url)}
                  >
                    <Copy className="w-3 h-3" />
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => shareLink(link.url, link.title)}
                  >
                    <Share2 className="w-3 h-3" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Test Results */}
        {results.length > 0 && (
          <div className="bg-white rounded-2xl shadow-xl p-6">
            <h2 className="text-xl font-bold mb-4">📋 Detailed Results</h2>
            <div className="space-y-4">
              {results.map((result, index) => (
                <div
                  key={index}
                  className={`border rounded-lg p-4 ${
                    result.status === 'PASS'
                      ? 'border-green-200 bg-green-50'
                      : 'border-red-200 bg-red-50'
                  }`}
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className="text-2xl">
                        {result.status === 'PASS' ? '✅' : '❌'}
                      </span>
                      <span className="font-semibold text-gray-900">
                        {result.path}
                      </span>
                    </div>
                    <span
                      className={`text-xs px-2 py-1 rounded ${
                        result.status === 'PASS'
                          ? 'bg-green-100 text-green-700'
                          : 'bg-red-100 text-red-700'
                      }`}
                    >
                      {result.status}
                    </span>
                  </div>

                  <div className="space-y-2 text-sm">
                    <div className="flex items-start gap-2">
                      <span className="text-gray-500 w-32 flex-shrink-0">
                        Custom Scheme:
                      </span>
                      <code className="text-xs bg-gray-100 px-2 py-1 rounded break-all flex-1">
                        {result.customScheme}
                      </code>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => copyLink(result.customScheme)}
                      >
                        <Copy className="w-3 h-3" />
                      </Button>
                    </div>

                    <div className="flex items-start gap-2">
                      <span className="text-gray-500 w-32 flex-shrink-0">
                        HTTPS:
                      </span>
                      <code className="text-xs bg-gray-100 px-2 py-1 rounded break-all flex-1">
                        {result.https}
                      </code>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => copyLink(result.https)}
                      >
                        <Copy className="w-3 h-3" />
                      </Button>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-gray-500 w-32 flex-shrink-0">
                        Validation:
                      </span>
                      <span
                        className={
                          result.validation ? 'text-green-600' : 'text-red-600'
                        }
                      >
                        {result.validation ? '✓ Valid' : '✗ Invalid'}
                      </span>
                    </div>

                    {result.error && (
                      <div className="flex items-start gap-2">
                        <span className="text-gray-500 w-32 flex-shrink-0">
                          Error:
                        </span>
                        <span className="text-red-600 text-xs">
                          {result.error}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default DeepLinkTestPage;
