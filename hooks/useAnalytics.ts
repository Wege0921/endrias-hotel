'use client';

import { useState, useEffect, useCallback } from 'react';
import { RealTimeAnalytics } from '../lib/realtime-analytics';

// Analytics tracking hook
export function useAnalytics() {
  const analytics = RealTimeAnalytics.getInstance();

  // Get user agent and IP (in production, IP would come from server)
  const getUserInfo = useCallback(() => {
    return {
      userAgent: navigator.userAgent,
      ip: 'client-ip', // In production, this would come from server headers
      referrer: document.referrer
    };
  }, []);

  // Track page view
  const trackPageView = useCallback((page: string, userId?: string) => {
    const userInfo = getUserInfo();
    analytics.trackPageView({
      page,
      userId,
      ...userInfo
    });
  }, [analytics, getUserInfo]);

  // Track menu item click
  const trackMenuClick = useCallback((itemName: string, category: string, userId?: string) => {
    const userInfo = getUserInfo();
    analytics.trackMenuClick({
      itemName,
      category,
      userId,
      ...userInfo
    });
  }, [analytics, getUserInfo]);

  // Track contact click
  const trackContactClick = useCallback((type: 'phone' | 'email' | 'location', userId?: string) => {
    const userInfo = getUserInfo();
    analytics.trackContactClick({
      type,
      userId,
      ...userInfo
    });
  }, [analytics, getUserInfo]);

  // Track payment click
  const trackPaymentClick = useCallback((bankName: string, userId?: string) => {
    const userInfo = getUserInfo();
    analytics.trackPaymentClick({
      bankName,
      userId,
      ...userInfo
    });
  }, [analytics, getUserInfo]);

  // Track search
  const trackSearch = useCallback((query: string, results: number, userId?: string) => {
    const userInfo = getUserInfo();
    analytics.trackSearch({
      query,
      results,
      userId,
      ...userInfo
    });
  }, [analytics, getUserInfo]);

  // Track form submission
  const trackFormSubmit = useCallback((formType: 'contact' | 'reservation' | 'feedback', userId?: string) => {
    const userInfo = getUserInfo();
    analytics.trackFormSubmit({
      formType,
      userId,
      ...userInfo
    });
  }, [analytics, getUserInfo]);

  // Track error
  const trackError = useCallback((error: string, context: string, userId?: string) => {
    const userInfo = getUserInfo();
    analytics.trackError({
      error,
      context,
      userId,
      ...userInfo
    });
  }, [analytics, getUserInfo]);

  return {
    trackPageView,
    trackMenuClick,
    trackContactClick,
    trackPaymentClick,
    trackSearch,
    trackFormSubmit,
    trackError
  };
}

// Auto page view tracking hook
export function usePageViewTracking(page: string, userId?: string) {
  const { trackPageView } = useAnalytics();

  useEffect(() => {
    // Track initial page view
    trackPageView(page, userId);

    // Track page visibility changes
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        trackPageView(page, userId);
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [page, userId, trackPageView]);
}

// Real-time analytics data hook
export function useRealTimeAnalytics(refreshInterval: number = 5000) {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAnalytics = useCallback(async () => {
    try {
      setError(null);
      const response = await fetch('/api/admin/analytics?type=metrics');
      const result = await response.json();
      
      if (result.success) {
        setData(result.data);
      } else {
        setError(result.error || 'Failed to fetch analytics');
      }
    } catch (err) {
      console.error('Analytics fetch error:', err);
      setError('Network error');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAnalytics();

    const interval = setInterval(fetchAnalytics, refreshInterval);
    return () => clearInterval(interval);
  }, [fetchAnalytics, refreshInterval]);

  return { data, loading, error, refetch: fetchAnalytics };
}

// Popular items hook
export function usePopularItems(limit: number = 10) {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchPopularItems = useCallback(async () => {
    try {
      setError(null);
      const response = await fetch(`/api/admin/analytics?type=popular-items&limit=${limit}`);
      const result = await response.json();
      
      if (result.success) {
        setItems(result.data);
      } else {
        setError(result.error || 'Failed to fetch popular items');
      }
    } catch (err) {
      console.error('Popular items fetch error:', err);
      setError('Network error');
    } finally {
      setLoading(false);
    }
  }, [limit]);

  useEffect(() => {
    fetchPopularItems();
  }, [fetchPopularItems]);

  return { items, loading, error, refetch: fetchPopularItems };
}

// Period analytics hook
export function usePeriodAnalytics(period: 'hour' | 'day' | 'week' | 'month' = 'hour') {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchPeriodAnalytics = useCallback(async () => {
    try {
      setError(null);
      const response = await fetch(`/api/admin/analytics?type=period&period=${period}`);
      const result = await response.json();
      
      if (result.success) {
        setData(result.data);
      } else {
        setError(result.error || 'Failed to fetch period analytics');
      }
    } catch (err) {
      console.error('Period analytics fetch error:', err);
      setError('Network error');
    } finally {
      setLoading(false);
    }
  }, [period]);

  useEffect(() => {
    fetchPeriodAnalytics();
  }, [fetchPeriodAnalytics, period]);

  return { data, loading, error, refetch: fetchPeriodAnalytics };
}
