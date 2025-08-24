import { useState, useEffect, useCallback } from 'react';

interface NetworkStatus {
  status: 'online' | 'slow' | 'offline';
  latency: number;
  bandwidth: 'fast' | '3g' | '2g' | 'gprs';
  dataUsed: number;
  lastSuccessfulRequest: Date;
  retryCount: number;
}

const connectionThresholds = {
  online: { latency: 1000, minBandwidth: 'fast' },
  slow: { latency: 2000, minBandwidth: '2g' }, // Niger 2G reality
  offline: { latency: 8000, minBandwidth: null }
};

export const useNetworkStatus = (): NetworkStatus => {
  const [networkStatus, setNetworkStatus] = useState<NetworkStatus>({
    status: 'online',
    latency: 0,
    bandwidth: 'fast',
    dataUsed: 0,
    lastSuccessfulRequest: new Date(),
    retryCount: 0
  });

  // Test network latency with a small request
  const testLatency = useCallback(async (): Promise<number> => {
    const startTime = performance.now();
    try {
      // Use a tiny request to test latency without consuming much data
      await fetch('/favicon.ico', { 
        method: 'HEAD',
        cache: 'no-cache',
        signal: AbortSignal.timeout(5000)
      });
      const endTime = performance.now();
      const latency = endTime - startTime;
      
      // Estimate data usage (very rough estimate)
      const estimatedDataUsage = 0.5; // KB for HEAD request
      setNetworkStatus(prev => ({
        ...prev,
        dataUsed: prev.dataUsed + estimatedDataUsage,
        lastSuccessfulRequest: new Date(),
        retryCount: 0
      }));
      
      return latency;
    } catch (error) {
      // Network request failed
      setNetworkStatus(prev => ({
        ...prev,
        retryCount: prev.retryCount + 1
      }));
      return 10000; // Return high latency on failure
    }
  }, []);

  // Determine connection quality based on latency
  const determineConnectionQuality = useCallback((latency: number) => {
    if (latency > connectionThresholds.offline.latency) {
      return { status: 'offline' as const, bandwidth: 'gprs' as const };
    } else if (latency > connectionThresholds.slow.latency) {
      return { status: 'slow' as const, bandwidth: '2g' as const };
    } else {
      return { status: 'online' as const, bandwidth: '3g' as const };
    }
  }, []);

  // Monitor navigator.onLine for basic connectivity
  useEffect(() => {
    const updateOnlineStatus = () => {
      if (!navigator.onLine) {
        setNetworkStatus(prev => ({
          ...prev,
          status: 'offline',
          latency: 10000
        }));
      }
    };

    window.addEventListener('online', updateOnlineStatus);
    window.addEventListener('offline', updateOnlineStatus);

    return () => {
      window.removeEventListener('online', updateOnlineStatus);
      window.removeEventListener('offline', updateOnlineStatus);
    };
  }, []);

  // Periodic network quality testing (Niger 2G awareness)
  useEffect(() => {
    const testNetworkQuality = async () => {
      if (!navigator.onLine) {
        setNetworkStatus(prev => ({
          ...prev,
          status: 'offline',
          latency: 10000
        }));
        return;
      }

      const latency = await testLatency();
      const quality = determineConnectionQuality(latency);
      
      setNetworkStatus(prev => ({
        ...prev,
        status: quality.status,
        latency,
        bandwidth: quality.bandwidth
      }));
    };

    // Initial test
    testNetworkQuality();

    // Test every 30 seconds (not too frequent to save battery/data)
    const interval = setInterval(testNetworkQuality, 30000);

    return () => clearInterval(interval);
  }, [testLatency, determineConnectionQuality]);

  // Connection info API support (when available)
  useEffect(() => {
    if ('connection' in navigator) {
      const connection = (navigator as any).connection;
      
      const updateConnectionInfo = () => {
        const effectiveType = connection.effectiveType;
        let bandwidth: 'fast' | '3g' | '2g' | 'gprs' = 'fast';
        
        switch (effectiveType) {
          case 'slow-2g':
          case '2g':
            bandwidth = '2g';
            break;
          case '3g':
            bandwidth = '3g';
            break;
          case '4g':
          default:
            bandwidth = 'fast';
            break;
        }

        setNetworkStatus(prev => ({
          ...prev,
          bandwidth
        }));
      };

      connection.addEventListener('change', updateConnectionInfo);
      updateConnectionInfo(); // Initial call

      return () => {
        connection.removeEventListener('change', updateConnectionInfo);
      };
    }
  }, []);

  return networkStatus;
};