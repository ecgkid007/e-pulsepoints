import React, { useState } from 'react';

// Test Firebase URLs from simpleEventsData
const testUrls = [
  'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232596793_normal-p-wave-detailed.png?alt=media&token=384f1fba-cc5e-4d4c-b624-2dc13e0e9d9a',
  'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232556039_rate-calculation-methods.png?alt=media&token=2df8b166-7269-4014-b527-cfa7ef8111cf',
  'https://firebasestorage.googleapis.com/v0/b/ecgkid-pulsepoint.firebasestorage.app/o/lesson-images%2F1762232568509_p-wave-systematic-analysis.png?alt=media&token=5ff60f7a-40b3-4ea3-be09-b663f99e5dd6'
];

export const EventImageTest: React.FC = () => {
  const [loadedStatus, setLoadedStatus] = useState<Record<number, string>>({});

  const handleImageLoad = (index: number) => {
    setLoadedStatus(prev => ({ ...prev, [index]: 'loaded' }));
    console.log(`Image ${index} loaded successfully`);
  };

  const handleImageError = (index: number, error: any) => {
    setLoadedStatus(prev => ({ ...prev, [index]: 'error' }));
    console.error(`Image ${index} failed to load:`, error);
  };

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">Firebase Storage Image Test</h1>
      <p className="text-gray-600 mb-8">Testing Firebase Storage URLs from Events data</p>
      
      <div className="space-y-8">
        {testUrls.map((url, index) => (
          <div key={index} className="border rounded-lg p-4">
            <div className="mb-4">
              <h3 className="font-semibold">Test Image {index + 1}</h3>
              <p className="text-sm text-gray-500 break-all">{url}</p>
              <p className="mt-2">
                Status: <span className={`font-semibold ${
                  loadedStatus[index] === 'loaded' ? 'text-green-600' : 
                  loadedStatus[index] === 'error' ? 'text-red-600' : 
                  'text-yellow-600'
                }`}>
                  {loadedStatus[index] || 'loading...'}
                </span>
              </p>
            </div>
            
            <div className="border-2 border-gray-200 rounded-lg p-4 bg-gray-50">
              <img
                src={url}
                alt={`Test image ${index + 1}`}
                className="max-w-full h-auto max-h-64 object-contain mx-auto"
                onLoad={() => handleImageLoad(index)}
                onError={(e) => handleImageError(index, e)}
              />
            </div>
            
            {loadedStatus[index] === 'error' && (
              <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-red-700 font-semibold">❌ Image failed to load</p>
                <p className="text-sm text-red-600 mt-1">
                  This could be due to:
                </p>
                <ul className="text-sm text-red-600 mt-2 ml-4 list-disc">
                  <li>Expired Firebase Storage token</li>
                  <li>CORS issues</li>
                  <li>File not found in Firebase Storage</li>
                  <li>Network connectivity issues</li>
                </ul>
              </div>
            )}
          </div>
        ))}
      </div>
      
      <div className="mt-8 p-4 bg-blue-50 border border-blue-200 rounded-lg">
        <h3 className="font-semibold text-blue-800">Debug Information</h3>
        <p className="text-sm text-blue-700 mt-2">
          Open browser DevTools → Network tab to see failed requests.
          Check Console for any CORS or other error messages.
        </p>
      </div>
    </div>
  );
};