import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Users, 
  Download, 
  Mail, 
  TrendingUp, 
  Calendar,
  RefreshCw,
  Copy,
  CheckCircle
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { toast } from '@/components/ui/use-toast';
import { 
  emailSubscriptionService, 
  EmailSubscription,
  getSubscriptionStats,
  exportEmails 
} from '../services/emailSubscriptionService';

interface EmailSubscriptionsAdminProps {
  onClose?: () => void;
}

const EmailSubscriptionsAdmin: React.FC<EmailSubscriptionsAdminProps> = ({ onClose }) => {
  const [subscriptions, setSubscriptions] = useState<EmailSubscription[]>([]);
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    bySource: {} as Record<string, number>,
    recentCount: 0
  });
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [subscriptionsData, statsData] = await Promise.all([
        emailSubscriptionService.getActiveSubscriptions(50),
        getSubscriptionStats()
      ]);
      
      setSubscriptions(subscriptionsData);
      setStats(statsData);
    } catch (error) {
      console.error('Failed to load email data:', error);
      toast({
        title: 'Error',
        description: 'Failed to load subscription data',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleExportEmails = async () => {
    setExporting(true);
    try {
      const emails = await exportEmails();
      
      // Create downloadable text file
      const emailList = emails.join('\n');
      const blob = new Blob([emailList], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `email-subscriptions-${new Date().toISOString().split('T')[0]}.txt`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      toast({
        title: 'Exported!',
        description: `${emails.length} emails exported successfully`,
      });
    } catch (error) {
      console.error('Export failed:', error);
      toast({
        title: 'Export Failed',
        description: 'Could not export email list',
        variant: 'destructive'
      });
    } finally {
      setExporting(false);
    }
  };

  const copyEmailsToClipboard = async () => {
    try {
      const emails = await exportEmails();
      await navigator.clipboard.writeText(emails.join(', '));
      
      toast({
        title: 'Copied!',
        description: `${emails.length} emails copied to clipboard`,
      });
    } catch (error) {
      toast({
        title: 'Copy Failed',
        description: 'Could not copy emails to clipboard',
        variant: 'destructive'
      });
    }
  };

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date);
  };

  const getSourceBadgeColor = (source: string) => {
    const colors = {
      'secondary-menu': 'bg-blue-100 text-blue-800',
      'footer': 'bg-green-100 text-green-800',
      'popup': 'bg-purple-100 text-purple-800',
      'other': 'bg-gray-100 text-gray-800'
    };
    return colors[source as keyof typeof colors] || colors.other;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full"
        />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Email Subscriptions</h1>
          <p className="text-gray-600 mt-1">Manage newsletter subscriptions and email marketing</p>
        </div>
        <div className="flex gap-2">
          <Button onClick={loadData} variant="outline" size="sm">
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </Button>
          {onClose && (
            <Button onClick={onClose} variant="outline" size="sm">
              Close
            </Button>
          )}
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Subscriptions</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total}</div>
            <p className="text-xs text-muted-foreground">All time</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Subscribers</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{stats.active}</div>
            <p className="text-xs text-muted-foreground">Currently subscribed</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">This Week</CardTitle>
            <TrendingUp className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{stats.recentCount}</div>
            <p className="text-xs text-muted-foreground">New subscriptions</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Top Source</CardTitle>
            <Mail className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-600">
              {Object.keys(stats.bySource).length > 0 
                ? Object.entries(stats.bySource).sort(([,a], [,b]) => b - a)[0][1]
                : 0}
            </div>
            <p className="text-xs text-muted-foreground">
              {Object.keys(stats.bySource).length > 0 
                ? Object.entries(stats.bySource).sort(([,a], [,b]) => b - a)[0][0]
                : 'No data'}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Export Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Export & Marketing</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-3">
            <Button onClick={handleExportEmails} disabled={exporting}>
              <Download className="w-4 h-4 mr-2" />
              {exporting ? 'Exporting...' : 'Download Email List'}
            </Button>
            <Button onClick={copyEmailsToClipboard} variant="outline">
              <Copy className="w-4 h-4 mr-2" />
              Copy to Clipboard
            </Button>
          </div>
          <p className="text-sm text-gray-600 mt-2">
            Export email addresses for use in MailChimp, ConvertKit, or other email marketing platforms.
          </p>
        </CardContent>
      </Card>

      {/* Subscriptions List */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Subscriptions ({subscriptions.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {subscriptions.map((subscription) => (
              <motion.div
                key={subscription.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50"
              >
                <div className="flex-1">
                  <div className="font-medium">{subscription.email}</div>
                  <div className="text-sm text-gray-600">
                    {formatDate(subscription.subscribedAt)} • {subscription.metadata?.platform}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge className={getSourceBadgeColor(subscription.source)}>
                    {subscription.source.replace('-', ' ')}
                  </Badge>
                  {subscription.preferences?.newsletters && (
                    <Badge variant="outline">📧 Newsletter</Badge>
                  )}
                  {subscription.preferences?.lessonReminders && (
                    <Badge variant="outline">🔔 Reminders</Badge>
                  )}
                </div>
              </motion.div>
            ))}
            
            {subscriptions.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                No subscriptions found
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Instructions */}
      <Card className="border-blue-200 bg-blue-50">
        <CardHeader>
          <CardTitle className="text-blue-800">📧 Email Marketing Setup</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3 text-blue-700">
            <p><strong>1. Export Emails:</strong> Click "Download Email List" to get a text file of all subscriber emails.</p>
            <p><strong>2. MailChimp:</strong> Import the email list into your MailChimp audience for campaigns.</p>
            <p><strong>3. ConvertKit:</strong> Upload subscribers to ConvertKit forms or tags for automated sequences.</p>
            <p><strong>4. Direct Email:</strong> Use the email list for direct outreach or newsletters via your preferred platform.</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default EmailSubscriptionsAdmin;