// Real-time Analytics Tracking System
export interface AnalyticsEvent {
  id: string;
  type: 'page_view' | 'menu_click' | 'contact_click' | 'payment_click' | 'search' | 'form_submit' | 'error';
  data: Record<string, any>;
  userId?: string;
  sessionId: string;
  timestamp: Date;
  userAgent: string;
  ip: string;
  referrer?: string;
  page: string;
  duration?: number;
}

export interface RealTimeMetrics {
  activeUsers: number;
  pageViews: number;
  menuViews: number;
  contactViews: number;
  paymentViews: number;
  avgSessionDuration: number;
  bounceRate: number;
  topPages: Array<{ page: string; views: number }>;
  topMenuItems: Array<{ item: string; views: number; category: string }>;
  recentEvents: AnalyticsEvent[];
  hourlyStats: Array<{ hour: number; views: number; users: number }>;
  deviceStats: Array<{ device: string; count: number; percentage: number }>;
  locationStats: Array<{ country: string; city: string; count: number }>;
}

export interface PopularItem {
  name: string;
  views: number;
  category: string;
  lastViewed: Date;
  trending: boolean;
  growthRate: number;
}

// Real-time Analytics Service
export class RealTimeAnalytics {
  private static instance: RealTimeAnalytics;
  private events: AnalyticsEvent[] = [];
  private activeSessions: Map<string, Date> = new Map();
  private pageViewCounts: Map<string, number> = new Map();
  private menuItemViews: Map<string, { count: number; category: string; lastViewed: Date }> = new Map();
  private hourlyData: Map<string, { views: number; users: number }> = new Map();
  private deviceData: Map<string, number> = new Map();
  private locationData: Map<string, number> = new Map();

  private constructor() {
    // Initialize with some sample data
    this.initializeSampleData();
  }

  public static getInstance(): RealTimeAnalytics {
    if (!RealTimeAnalytics.instance) {
      RealTimeAnalytics.instance = new RealTimeAnalytics();
    }
    return RealTimeAnalytics.instance;
  }

  // Track page view
  public trackPageView(data: {
    page: string;
    userId?: string;
    userAgent: string;
    ip: string;
    referrer?: string;
  }): void {
    const event: AnalyticsEvent = {
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      type: 'page_view',
      data: {},
      userId: data.userId,
      sessionId: this.getOrCreateSession(data.ip, data.userId),
      timestamp: new Date(),
      userAgent: data.userAgent,
      ip: data.ip,
      referrer: data.referrer,
      page: data.page
    };

    this.addEvent(event);
    this.updatePageViewCount(data.page);
    this.updateDeviceStats(data.userAgent);
    this.updateLocationStats(data.ip);
  }

  // Track menu item click
  public trackMenuClick(data: {
    itemName: string;
    category: string;
    userId?: string;
    userAgent: string;
    ip: string;
  }): void {
    const event: AnalyticsEvent = {
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      type: 'menu_click',
      data: { itemName: data.itemName, category: data.category },
      userId: data.userId,
      sessionId: this.getOrCreateSession(data.ip, data.userId),
      timestamp: new Date(),
      userAgent: data.userAgent,
      ip: data.ip,
      page: '/menu'
    };

    this.addEvent(event);
    this.updateMenuItemViews(data.itemName, data.category);
  }

  // Track contact click
  public trackContactClick(data: {
    type: 'phone' | 'email' | 'location';
    userId?: string;
    userAgent: string;
    ip: string;
  }): void {
    const event: AnalyticsEvent = {
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      type: 'contact_click',
      data: { contactType: data.type },
      userId: data.userId,
      sessionId: this.getOrCreateSession(data.ip, data.userId),
      timestamp: new Date(),
      userAgent: data.userAgent,
      ip: data.ip,
      page: '/contact'
    };

    this.addEvent(event);
  }

  // Track payment click
  public trackPaymentClick(data: {
    bankName: string;
    userId?: string;
    userAgent: string;
    ip: string;
  }): void {
    const event: AnalyticsEvent = {
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      type: 'payment_click',
      data: { bankName: data.bankName },
      userId: data.userId,
      sessionId: this.getOrCreateSession(data.ip, data.userId),
      timestamp: new Date(),
      userAgent: data.userAgent,
      ip: data.ip,
      page: '/payment'
    };

    this.addEvent(event);
  }

  // Track search
  public trackSearch(data: {
    query: string;
    results: number;
    userId?: string;
    userAgent: string;
    ip: string;
  }): void {
    const event: AnalyticsEvent = {
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      type: 'search',
      data: { query: data.query, results: data.results },
      userId: data.userId,
      sessionId: this.getOrCreateSession(data.ip, data.userId),
      timestamp: new Date(),
      userAgent: data.userAgent,
      ip: data.ip,
      page: '/search'
    };

    this.addEvent(event);
  }

  // Track form submission
  public trackFormSubmit(data: {
    formType: 'contact' | 'reservation' | 'feedback';
    userId?: string;
    userAgent: string;
    ip: string;
  }): void {
    const event: AnalyticsEvent = {
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      type: 'form_submit',
      data: { formType: data.formType },
      userId: data.userId,
      sessionId: this.getOrCreateSession(data.ip, data.userId),
      timestamp: new Date(),
      userAgent: data.userAgent,
      ip: data.ip,
      page: '/contact'
    };

    this.addEvent(event);
  }

  // Track error
  public trackError(data: {
    error: string;
    context: string;
    userId?: string;
    userAgent: string;
    ip: string;
  }): void {
    const event: AnalyticsEvent = {
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      type: 'error',
      data: { error: data.error, context: data.context },
      userId: data.userId,
      sessionId: this.getOrCreateSession(data.ip, data.userId),
      timestamp: new Date(),
      userAgent: data.userAgent,
      ip: data.ip,
      page: window.location.pathname
    };

    this.addEvent(event);
  }

  // Get real-time metrics
  public getRealTimeMetrics(): RealTimeMetrics {
    const now = new Date();
    const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000);
    const recentEvents = this.events.filter(e => e.timestamp >= oneHourAgo);

    return {
      activeUsers: this.getActiveUserCount(),
      pageViews: this.getPageViewCount(),
      menuViews: this.getMenuViewCount(),
      contactViews: this.getContactViewCount(),
      paymentViews: this.getPaymentViewCount(),
      avgSessionDuration: this.getAvgSessionDuration(),
      bounceRate: this.getBounceRate(),
      topPages: this.getTopPages(),
      topMenuItems: this.getTopMenuItems(),
      recentEvents: recentEvents.slice(-10),
      hourlyStats: this.getHourlyStats(),
      deviceStats: this.getDeviceStats(),
      locationStats: this.getLocationStats()
    };
  }

  // Get popular items with trending analysis
  public getPopularItems(limit: number = 10): PopularItem[] {
    const items = Array.from(this.menuItemViews.entries())
      .map(([name, data]) => ({
        name,
        views: data.count,
        category: data.category,
        lastViewed: data.lastViewed,
        trending: this.isTrending(name),
        growthRate: this.getGrowthRate(name)
      }))
      .sort((a, b) => b.views - a.views)
      .slice(0, limit);

    return items;
  }

  // Get analytics for specific time period
  public getAnalyticsForPeriod(period: 'hour' | 'day' | 'week' | 'month'): {
    period: string;
    totalEvents: number;
    pageViews: number;
    menuViews: number;
    contactViews: number;
    paymentViews: number;
    uniqueUsers: number;
    topPages: Array<{ page: string; views: number }>;
    topMenuItems: Array<{ item: string; views: number; category: string }>;
    hourlyBreakdown: Array<{ hour: number; views: number; users: number }>;
  } {
    const now = new Date();
    let startDate: Date;

    switch (period) {
      case 'hour':
        startDate = new Date(now.getTime() - 60 * 60 * 1000);
        break;
      case 'day':
        startDate = new Date(now.getTime() - 24 * 60 * 60 * 1000);
        break;
      case 'week':
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case 'month':
        startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        break;
    }

    const periodEvents = this.events.filter(e => e.timestamp >= startDate);

    return {
      period,
      totalEvents: periodEvents.length,
      pageViews: periodEvents.filter(e => e.type === 'page_view').length,
      menuViews: periodEvents.filter(e => e.type === 'menu_click').length,
      contactViews: periodEvents.filter(e => e.type === 'contact_click').length,
      paymentViews: periodEvents.filter(e => e.type === 'payment_click').length,
      uniqueUsers: new Set(periodEvents.map(e => e.userId).filter(Boolean)).size,
      topPages: this.getTopPagesForPeriod(periodEvents),
      topMenuItems: this.getTopMenuItemsForPeriod(periodEvents),
      hourlyBreakdown: this.getHourlyBreakdown(periodEvents)
    };
  }

  // Private helper methods
  private addEvent(event: AnalyticsEvent): void {
    this.events.push(event);
    
    // Keep only last 10000 events to prevent memory issues
    if (this.events.length > 10000) {
      this.events = this.events.slice(-10000);
    }

    // Update hourly data
    const hour = event.timestamp.getHours();
    const hourKey = hour.toString();
    const current = this.hourlyData.get(hourKey) || { views: 0, users: 0 };
    this.hourlyData.set(hourKey, {
      views: current.views + 1,
      users: event.userId ? current.users + 1 : current.users
    });
  }

  private getOrCreateSession(ip: string, userId?: string): string {
    const sessionId = userId || `anon_${ip}_${Date.now()}`;
    this.activeSessions.set(sessionId, new Date());
    return sessionId;
  }

  private updatePageViewCount(page: string): void {
    const current = this.pageViewCounts.get(page) || 0;
    this.pageViewCounts.set(page, current + 1);
  }

  private updateMenuItemViews(itemName: string, category: string): void {
    const current = this.menuItemViews.get(itemName);
    if (current) {
      this.menuItemViews.set(itemName, {
        count: current.count + 1,
        category: current.category,
        lastViewed: new Date()
      });
    } else {
      this.menuItemViews.set(itemName, {
        count: 1,
        category,
        lastViewed: new Date()
      });
    }
  }

  private updateDeviceStats(userAgent: string): void {
    const device = this.detectDevice(userAgent);
    const current = this.deviceData.get(device) || 0;
    this.deviceData.set(device, current + 1);
  }

  private updateLocationStats(ip: string): void {
    // In production, this would use a geolocation service
    // For demo purposes, we'll use mock locations
    const locations = ['Ethiopia', 'Kenya', 'Uganda', 'Tanzania', 'USA'];
    const location = locations[Math.floor(Math.random() * locations.length)];
    const current = this.locationData.get(location) || 0;
    this.locationData.set(location, current + 1);
  }

  private detectDevice(userAgent: string): string {
    if (/Mobile|Android|iPhone|iPad/.test(userAgent)) {
      return 'Mobile';
    } else if (/Tablet|iPad/.test(userAgent)) {
      return 'Tablet';
    } else {
      return 'Desktop';
    }
  }

  private getActiveUserCount(): number {
    const now = new Date();
    const thirtyMinutesAgo = new Date(now.getTime() - 30 * 60 * 1000);
    
    let activeCount = 0;
    this.activeSessions.forEach((lastActivity, sessionId) => {
      if (lastActivity >= thirtyMinutesAgo) {
        activeCount++;
      } else {
        this.activeSessions.delete(sessionId);
      }
    });

    return activeCount;
  }

  private getPageViewCount(): number {
    return this.pageViewCounts.get('/') || 0;
  }

  private getMenuViewCount(): number {
    return this.pageViewCounts.get('/menu') || 0;
  }

  private getContactViewCount(): number {
    return this.pageViewCounts.get('/contact') || 0;
  }

  private getPaymentViewCount(): number {
    return this.pageViewCounts.get('/payment') || 0;
  }

  private getAvgSessionDuration(): number {
    // Mock calculation - in production, this would calculate actual session duration
    return Math.floor(Math.random() * 300) + 60; // 1-5 minutes
  }

  private getBounceRate(): number {
    // Mock calculation - in production, this would calculate actual bounce rate
    return Math.floor(Math.random() * 30) + 10; // 10-40%
  }

  private getTopPages(): Array<{ page: string; views: number }> {
    return Array.from(this.pageViewCounts.entries())
      .sort(([, a], [, b]) => b - a)
      .slice(0, 5)
      .map(([page, views]) => ({ page, views }));
  }

  private getTopMenuItems(): Array<{ item: string; views: number; category: string }> {
    return Array.from(this.menuItemViews.entries())
      .sort(([, a], [, b]) => b.count - a.count)
      .slice(0, 5)
      .map(([name, data]) => ({ item: name, views: data.count, category: data.category }));
  }

  private getHourlyStats(): Array<{ hour: number; views: number; users: number }> {
    const stats = [];
    for (let hour = 0; hour < 24; hour++) {
      const data = this.hourlyData.get(hour.toString()) || { views: 0, users: 0 };
      stats.push({ hour, views: data.views, users: data.users });
    }
    return stats;
  }

  private getDeviceStats(): Array<{ device: string; count: number; percentage: number }> {
    const total = Array.from(this.deviceData.values()).reduce((sum, count) => sum + count, 0);
    return Array.from(this.deviceData.entries())
      .map(([device, count]) => ({
        device,
        count,
        percentage: total > 0 ? (count / total) * 100 : 0
      }));
  }

  private getLocationStats(): Array<{ country: string; city: string; count: number }> {
    return Array.from(this.locationData.entries())
      .map(([location, count]) => ({
        country: location,
        city: 'Unknown', // In production, this would be more specific
        count
      }));
  }

  private isTrending(itemName: string): boolean {
    // Mock trending calculation - in production, this would compare with historical data
    return Math.random() > 0.5;
  }

  private getGrowthRate(itemName: string): number {
    // Mock growth rate - in production, this would calculate actual growth
    return Math.floor(Math.random() * 40) - 10; // -10% to +30%
  }

  private getTopPagesForPeriod(events: AnalyticsEvent[]): Array<{ page: string; views: number }> {
    const pageCounts = new Map<string, number>();
    events.forEach(event => {
      if (event.type === 'page_view') {
        const current = pageCounts.get(event.page) || 0;
        pageCounts.set(event.page, current + 1);
      }
    });

    return Array.from(pageCounts.entries())
      .sort(([, a], [, b]) => b - a)
      .slice(0, 5)
      .map(([page, views]) => ({ page, views }));
  }

  private getTopMenuItemsForPeriod(events: AnalyticsEvent[]): Array<{ item: string; views: number; category: string }> {
    const itemCounts = new Map<string, { count: number; category: string }>();
    events.forEach(event => {
      if (event.type === 'menu_click' && event.data.itemName) {
        const current = itemCounts.get(event.data.itemName) || { count: 0, category: event.data.category || 'Unknown' };
        itemCounts.set(event.data.itemName, {
          count: current.count + 1,
          category: current.category
        });
      }
    });

    return Array.from(itemCounts.entries())
      .sort(([, a], [, b]) => b.count - a.count)
      .slice(0, 5)
      .map(([name, data]) => ({ item: name, views: data.count, category: data.category }));
  }

  private getHourlyBreakdown(events: AnalyticsEvent[]): Array<{ hour: number; views: number; users: number }> {
    const hourlyData = new Map<number, { views: number; users: Set<string> }>();
    
    events.forEach(event => {
      const hour = event.timestamp.getHours();
      const current = hourlyData.get(hour) || { views: 0, users: new Set() };
      current.views++;
      if (event.userId) current.users.add(event.userId);
      hourlyData.set(hour, current);
    });

    return Array.from(hourlyData.entries())
      .map(([hour, data]) => ({
        hour,
        views: data.views,
        users: data.users.size
      }))
      .sort((a, b) => a.hour - b.hour);
  }

  private initializeSampleData(): void {
    // Initialize with sample data for demonstration
    const samplePages = ['/', '/menu', '/contact', '/payment', '/about'];
    const sampleMenuItems = [
      'Festive beef tenderloin',
      'Grilled chicken special',
      'Traditional Ethiopian platter',
      'Seafood pasta',
      'Vegetarian pizza'
    ];

    // Generate sample events
    for (let i = 0; i < 500; i++) {
      const timestamp = new Date(Date.now() - Math.random() * 24 * 60 * 60 * 1000);
      const page = samplePages[Math.floor(Math.random() * samplePages.length)];
      
      const event: AnalyticsEvent = {
        id: `sample_${i}`,
        type: Math.random() > 0.8 ? 'menu_click' : 'page_view',
        data: Math.random() > 0.8 ? {
          itemName: sampleMenuItems[Math.floor(Math.random() * sampleMenuItems.length)],
          category: 'Sample Category'
        } : {},
        sessionId: `session_${Math.floor(Math.random() * 100)}`,
        timestamp,
        userAgent: 'Sample User Agent',
        ip: `192.168.1.${Math.floor(Math.random() * 255)}`,
        page
      };

      this.events.push(event);
    }

    // Initialize some page views
    samplePages.forEach(page => {
      this.pageViewCounts.set(page, Math.floor(Math.random() * 100) + 10);
    });

    // Initialize some menu item views
    sampleMenuItems.forEach(item => {
      this.menuItemViews.set(item, {
        count: Math.floor(Math.random() * 50) + 5,
        category: 'Sample Category',
        lastViewed: new Date()
      });
    });
  }

  // Clear old data
  public clearOldData(): void {
    const oneWeekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    this.events = this.events.filter(e => e.timestamp >= oneWeekAgo);
  }
}
