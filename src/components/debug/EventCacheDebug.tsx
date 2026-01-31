import React, { useState, useEffect } from 'react';
import { simpleEventsService } from '@/services/simpleEventsService';

export const EventCacheDebug: React.FC = () => {
  const [cacheInfo, setCacheInfo] = useState<any>({});
  const [events, setEvents] = useState<any[]>([]);

  useEffect(() => {
    // Check localStorage cache
    const version = localStorage.getItem('simple_events_version');
    const eventsData = localStorage.getItem('simple_events_data');
    
    setCacheInfo({
      version,
      hasEventsData: !!eventsData,
      eventDataSize: eventsData ? eventsData.length : 0
    });

    // Get events from service
    const serviceEvents = simpleEventsService.getEvents();
    setEvents(serviceEvents);
  }, []);

  const clearCacheAndReload = () => {
    console.log('Clearing cache and reloading...');
    simpleEventsService.clearCacheAndReload();
    window.location.reload();
  };

  const checkDayImages = (eventId: string) => {
    const event = events.find(e => e.id === eventId);
    if (!event) return [];
    
    return event.days.map((day: any) => ({
      dayNumber: day.dayNumber,
      hasImage: !!day.dayImage,
      imageUrl: day.dayImage || 'NO IMAGE'
    }));
  };

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">Events Cache Debug</h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Cache Information */}
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h2 className="text-xl font-semibold mb-4">Cache Information</h2>
          <div className="space-y-2">
            <p><strong>Version:</strong> {cacheInfo.version || 'Not set'}</p>
            <p><strong>Has Events Data:</strong> {cacheInfo.hasEventsData ? '✅' : '❌'}</p>
            <p><strong>Data Size:</strong> {cacheInfo.eventDataSize} bytes</p>
          </div>
          
          <button 
            onClick={clearCacheAndReload}
            className="mt-4 bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600"
          >
            Clear Cache & Reload
          </button>
        </div>

        {/* Events Information */}
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h2 className="text-xl font-semibold mb-4">Events Information</h2>
          <div className="space-y-2">
            <p><strong>Total Events:</strong> {events.length}</p>
            {events.map(event => (
              <div key={event.id} className="border-l-4 border-blue-400 pl-4 py-2">
                <p><strong>{event.title}</strong> (ID: {event.id})</p>
                <p>Days: {event.totalDays} | Unlocked: {event.unlocked ? '✅' : '❌'}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Code Pulse Day Images */}
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h2 className="text-xl font-semibold mb-4">Code Pulse Day Images</h2>
          <div className="space-y-1 max-h-64 overflow-y-auto">
            {checkDayImages('code-pulse').map(day => (
              <div key={day.dayNumber} className={`p-2 rounded text-sm ${
                day.hasImage ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'
              }`}>
                <strong>Day {day.dayNumber}:</strong> {day.hasImage ? '✅ Has Image' : '❌ Missing Image'}
                {day.hasImage && (
                  <p className="text-xs text-gray-600 mt-1 break-all">{day.imageUrl}</p>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Shock Wave Day Images */}
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h2 className="text-xl font-semibold mb-4">Shock Wave Day Images</h2>
          <div className="space-y-1 max-h-64 overflow-y-auto">
            {checkDayImages('shock-wave').map(day => (
              <div key={day.dayNumber} className={`p-2 rounded text-sm ${
                day.hasImage ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'
              }`}>
                <strong>Day {day.dayNumber}:</strong> {day.hasImage ? '✅ Has Image' : '❌ Missing Image'}
                {day.hasImage && (
                  <p className="text-xs text-gray-600 mt-1 break-all">{day.imageUrl}</p>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Quick Image Test */}
      <div className="mt-8 bg-white rounded-lg shadow-lg p-6">
        <h2 className="text-xl font-semibold mb-4">Quick Image Test</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {events.length > 0 && events[0].days && events[0].days[0] && events[0].days[0].dayImage && (
            <div className="border rounded p-4">
              <h3 className="font-semibold">First Event Day 1 Image:</h3>
              <img 
                src={events[0].days[0].dayImage}
                alt="Test"
                className="w-full h-32 object-contain bg-gray-100 mt-2"
                onLoad={() => console.log('✅ Quick test image loaded')}
                onError={(e) => console.error('❌ Quick test image failed:', e)}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};