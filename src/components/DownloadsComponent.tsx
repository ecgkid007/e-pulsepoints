import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Download, 
  FileText, 
  Calendar, 
  Clock, 
  Search, 
  Filter,
  ExternalLink,
  RefreshCw,
  Archive,
  Star,
  Eye
} from 'lucide-react';
import { toast } from '@/components/ui/use-toast';
import { useGameState } from '@/hooks/useGameState';
import { purchaseHistoryService } from '@/services/purchaseHistoryService';

interface DownloadItem {
  id: string;
  name: string;
  type: 'digital' | 'pdf' | 'audio' | 'video';
  downloadUrl?: string;
  purchaseDate: string;
  downloadDate?: string;
  downloadCount: number;
  fileSize?: string;
  description?: string;
  category?: string;
  price: number;
  currency: string;
  status: 'purchased' | 'downloaded' | 'expired';
  thumbnail?: string;
}

interface DownloadsComponentProps {
  onBack?: () => void;
  onOpenShop?: () => void;
}

const DownloadsComponent: React.FC<DownloadsComponentProps> = ({ onBack, onOpenShop }) => {
  const { gameState } = useGameState();
  const [downloads, setDownloads] = useState<DownloadItem[]>([]);
  const [filteredDownloads, setFilteredDownloads] = useState<DownloadItem[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'digital' | 'pdf' | 'audio' | 'video'>('all');
  const [sortBy, setSortBy] = useState<'date' | 'name' | 'type'>('date');
  const [loading, setLoading] = useState(true);

  // Load downloads from localStorage on component mount
  useEffect(() => {
    loadDownloads();
  }, [gameState.user?.id]);

  // Filter and search downloads
  useEffect(() => {
    let filtered = downloads;

    // Filter by type
    if (filterType !== 'all') {
      filtered = filtered.filter(item => item.type === filterType);
    }

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(item => 
        item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.category?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Sort
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'name':
          return a.name.localeCompare(b.name);
        case 'type':
          return a.type.localeCompare(b.type);
        case 'date':
        default:
          return new Date(b.purchaseDate).getTime() - new Date(a.purchaseDate).getTime();
      }
    });

    setFilteredDownloads(filtered);
  }, [downloads, searchTerm, filterType, sortBy]);

  const loadDownloads = async () => {
    setLoading(true);
    try {
      const userId = gameState.user?.id;
      if (!userId) {
        setDownloads([]);
        setLoading(false);
        return;
      }

      // First, load from localStorage (where addToDownloadHistory saves)
      const localDownloads = localStorage.getItem(`user-downloads-${userId}`);
      let downloadItems: DownloadItem[] = localDownloads ? JSON.parse(localDownloads) : [];

      // Also load from download tracking service (includes algorithm PDFs and other downloads)
      try {
        const { downloadTrackingService } = await import('@/services/downloadTrackingService');
        const trackedDownloads = await downloadTrackingService.getUserDownloads(userId);
        
        // Convert tracked downloads to DownloadItem format
        const trackedItems: DownloadItem[] = trackedDownloads.map(download => ({
          id: download.id,
          name: download.productName || download.fileName,
          type: download.fileType === 'algorithm-pdf' ? 'pdf' : 'digital',
          downloadUrl: download.downloadUrl,
          purchaseDate: download.downloadDate.toISOString(),
          downloadDate: download.downloadDate.toISOString(),
          downloadCount: 1,
          fileSize: download.fileSize || 'N/A',
          description: download.fileType === 'algorithm-pdf' ? 'Algorithm PDF Export' : 'Digital Product',
          category: download.fileType === 'algorithm-pdf' ? 'Algorithm' : 'Product',
          price: 0,
          currency: 'gems',
          status: 'downloaded',
          thumbnail: undefined
        }));

        // Merge tracked items that aren't already in localStorage
        trackedItems.forEach(trackedItem => {
          if (!downloadItems.some(item => item.id === trackedItem.id)) {
            downloadItems.push(trackedItem);
          }
        });
      } catch (error) {
        console.error('Failed to load from download tracking service:', error);
      }

      // Also load from purchase history service for digital products
      try {
        const purchases = await purchaseHistoryService.getUserDigitalProducts(userId);
        
        // Convert purchase items that aren't already tracked
        const purchaseItems: DownloadItem[] = purchases
          .filter(p => !downloadItems.some(d => d.id === p.id || d.name === p.productName))
          .map(purchase => ({
            id: purchase.id,
            name: purchase.productName,
            type: (purchase.fileFormat?.toLowerCase() as any) || 'digital',
            downloadUrl: purchase.downloadUrl,
            purchaseDate: purchase.purchaseDate.toISOString(),
            downloadDate: purchase.lastDownloadedAt?.toISOString(),
            downloadCount: purchase.downloadCount,
            fileSize: purchase.fileSize,
            description: 'Digital Product',
            category: purchase.purchaseType,
            price: purchase.amountPaid,
            currency: purchase.currency,
            status: purchase.downloadCount > 0 ? 'downloaded' : 'purchased',
            thumbnail: undefined
          }));

        downloadItems = [...downloadItems, ...purchaseItems];
      } catch (error) {
        console.error('Failed to load from purchase history service:', error);
      }

      setDownloads(downloadItems);

      // Update localStorage with merged data
      localStorage.setItem(`user-downloads-${userId}`, JSON.stringify(downloadItems));
    } catch (error) {
      console.error('Error loading downloads:', error);
      toast({
        title: 'Error',
        description: 'Failed to load download history',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleRedownload = async (item: DownloadItem) => {
    try {
      if (item.downloadUrl) {
        // Import Capacitor for platform detection
        const { Capacitor } = await import('@capacitor/core');
        const { Browser } = await import('@capacitor/browser');
        
        // For local digital products and direct URLs, use direct download
        if (item.downloadUrl.startsWith('/digital-products/')) {
          // Local file - trigger direct download
          const link = document.createElement('a');
          link.href = item.downloadUrl;
          link.download = item.name.replace(/[^a-zA-Z0-9\s-]/g, '').replace(/\s+/g, '-') + '.pdf';
          link.style.display = 'none';
          document.body.appendChild(link);
          link.click();
          setTimeout(() => {
            document.body.removeChild(link);
          }, 100);
        } else if (Capacitor.isNativePlatform()) {
          // Android: Use Browser to trigger native download manager
          await Browser.open({ 
            url: item.downloadUrl,
            presentationStyle: 'popover',
            toolbarColor: '#3B82F6'
          });
          
          toast({
            title: "Download Started",
            description: `${item.name} will be saved to your Downloads folder`,
            duration: 3000,
          });
        } else {
          // Web: Try download service first, fallback to direct download
          try {
            const { DownloadService } = await import('@/services/downloadService');
            if (item.id) {
              await DownloadService.downloadFile(item.id);
            } else {
              throw new Error('No item ID');
            }
          } catch (serviceError) {
            // Fallback direct download
            const link = document.createElement('a');
            link.href = item.downloadUrl;
            link.download = item.name;
            link.style.display = 'none';
            document.body.appendChild(link);
            link.click();
            setTimeout(() => {
              document.body.removeChild(link);
            }, 100);
          }
        }
        
        // Update download count in Firestore
        try {
          await purchaseHistoryService.recordDownload(item.id);
        } catch (error) {
          console.error('Failed to update download count in Firestore:', error);
        }
        
        // Update local state
        const updatedDownloads = downloads.map(download => 
          download.id === item.id 
            ? { 
                ...download, 
                downloadCount: download.downloadCount + 1,
                downloadDate: new Date().toISOString(),
                status: 'downloaded' as const
              }
            : download
        );
        
        setDownloads(updatedDownloads);
        
        // Save to localStorage for backwards compatibility
        const userId = gameState.user?.id;
        if (userId) {
          localStorage.setItem(`user-downloads-${userId}`, JSON.stringify(updatedDownloads));
        }

        toast({
          title: '📁 Download Started',
          description: `Re-downloading ${item.name}`,
          duration: 3000
        });
      }
    } catch (error) {
      console.error('Redownload failed:', error);
      toast({
        title: 'Download Failed',
        description: 'Failed to re-download the file',
        variant: 'destructive'
      });
    }
  };

  const getFileIcon = (type: string) => {
    switch (type) {
      case 'pdf':
        return <FileText className="h-5 w-5 text-red-500" />;
      case 'audio':
        return <Clock className="h-5 w-5 text-green-500" />;
      case 'video':
        return <Eye className="h-5 w-5 text-blue-500" />;
      default:
        return <Download className="h-5 w-5 text-purple-500" />;
    }
  };

  const getStatusBadge = (status: string, downloadCount: number) => {
    switch (status) {
      case 'downloaded':
        return (
          <Badge variant="default" className="bg-green-100 text-green-800">
            Downloaded {downloadCount > 1 ? `(${downloadCount}x)` : ''}
          </Badge>
        );
      case 'purchased':
        return (
          <Badge variant="secondary" className="bg-blue-100 text-blue-800">
            Purchased
          </Badge>
        );
      case 'expired':
        return (
          <Badge variant="destructive">
            Expired
          </Badge>
        );
      default:
        return (
          <Badge variant="outline">
            Unknown
          </Badge>
        );
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center justify-center h-64">
            <RefreshCw className="h-8 w-8 animate-spin text-indigo-600" />
            <span className="ml-3 text-lg text-gray-600">Loading downloads...</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6"
        >
          <div className="flex items-center gap-4 mb-4">
            {onBack && (
              <Button onClick={onBack} variant="ghost" size="sm">
                ← Back
              </Button>
            )}
            <div>
              <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
                <Archive className="h-8 w-8 text-indigo-600" />
                My Downloads
              </h1>
              <p className="text-gray-600 mt-1">
                {downloads.length > 0 
                  ? `${downloads.length} digital products purchased`
                  : 'No downloads yet - purchase some digital products to get started!'
                }
              </p>
            </div>
          </div>
        </motion.div>

        {/* Search and Filter Bar */}
        {downloads.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-2xl shadow-lg p-4 mb-6"
          >
            <div className="flex flex-col sm:flex-row gap-4">
              {/* Search */}
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search downloads..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                />
              </div>

              {/* Filter */}
              <div className="flex gap-2">
                <select
                  value={filterType}
                  onChange={(e) => setFilterType(e.target.value as any)}
                  className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="all">All Types</option>
                  <option value="digital">Digital</option>
                  <option value="pdf">PDF</option>
                  <option value="audio">Audio</option>
                  <option value="video">Video</option>
                </select>

                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="date">Sort by Date</option>
                  <option value="name">Sort by Name</option>
                  <option value="type">Sort by Type</option>
                </select>
              </div>
            </div>
          </motion.div>
        )}

        {/* Downloads Grid */}
        <AnimatePresence>
          {filteredDownloads.length > 0 ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filteredDownloads.map((item, index) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Card className="hover:shadow-xl transition-shadow duration-300">
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-2">
                          {getFileIcon(item.type)}
                          <CardTitle className="text-lg leading-tight">{item.name}</CardTitle>
                        </div>
                        {getStatusBadge(item.status, item.downloadCount)}
                      </div>
                      {item.description && (
                        <p className="text-sm text-gray-600 line-clamp-2">{item.description}</p>
                      )}
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        {/* Purchase Info */}
                        <div className="flex items-center justify-between text-sm text-gray-500">
                          <span className="flex items-center gap-1">
                            <Calendar className="h-4 w-4" />
                            {new Date(item.purchaseDate).toLocaleDateString()}
                          </span>
                          <span className="font-medium">
                            {item.price} {item.currency.toUpperCase()}
                          </span>
                        </div>

                        {/* File Details */}
                        <div className="flex items-center justify-between text-sm text-gray-500">
                          <span className="capitalize">{item.type} File</span>
                          {item.fileSize && <span>{item.fileSize}</span>}
                        </div>

                        {/* Download Button */}
                        <Button 
                          onClick={() => handleRedownload(item)}
                          className="w-full"
                          size="sm"
                          disabled={item.status === 'expired'}
                        >
                          <Download className="h-4 w-4 mr-2" />
                          {item.downloadCount > 0 ? 'Download Again' : 'Download'}
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          ) : (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white rounded-2xl shadow-lg p-8 text-center"
            >
              <Archive className="h-16 w-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                {searchTerm || filterType !== 'all' 
                  ? 'No downloads match your search'
                  : 'No downloads yet'
                }
              </h3>
              <p className="text-gray-600 mb-4">
                {searchTerm || filterType !== 'all'
                  ? 'Try adjusting your search terms or filters'
                  : 'Purchase some digital products to start building your library!'
                }
              </p>
              {(!searchTerm && filterType === 'all') && (onOpenShop || onBack) && (
                <Button onClick={onOpenShop || onBack} variant="outline">
                  Browse Digital Products
                </Button>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

// Export function to add a download to user's history
export const addToDownloadHistory = (downloadItem: Omit<DownloadItem, 'downloadDate' | 'downloadCount' | 'status'>) => {
  try {
    const userId = localStorage.getItem('current-user-id'); // Get current user ID
    if (!userId) return;

    const existingDownloads = localStorage.getItem(`user-downloads-${userId}`);
    const downloads: DownloadItem[] = existingDownloads ? JSON.parse(existingDownloads) : [];

    // Check if item already exists
    const existingIndex = downloads.findIndex(d => d.id === downloadItem.id);
    
    if (existingIndex >= 0) {
      // Update existing item
      downloads[existingIndex] = {
        ...downloads[existingIndex],
        downloadDate: new Date().toISOString(),
        downloadCount: downloads[existingIndex].downloadCount + 1,
        status: 'downloaded'
      };
    } else {
      // Add new item
      const newDownload: DownloadItem = {
        ...downloadItem,
        downloadDate: new Date().toISOString(),
        downloadCount: 1,
        status: 'downloaded'
      };
      downloads.unshift(newDownload); // Add to beginning
    }

    localStorage.setItem(`user-downloads-${userId}`, JSON.stringify(downloads));
    console.log('✅ Download added to history:', downloadItem.name);
  } catch (error) {
    console.error('❌ Failed to add download to history:', error);
  }
};

export default DownloadsComponent;