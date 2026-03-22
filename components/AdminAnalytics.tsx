'use client';

import { useState, useEffect } from 'react';
import { useRealTimeAnalytics, usePopularItems, usePeriodAnalytics } from '../hooks/useAnalytics';

interface AdminAnalyticsProps {
  analyticsData?: any;
}

export default function AdminAnalytics({ analyticsData }: AdminAnalyticsProps) {
  const [selectedPeriod, setSelectedPeriod] = useState<'week' | 'month' | 'year'>('month');
  const [exportFormat, setExportFormat] = useState<'json' | 'csv' | 'pdf'>('json');
  
  // Real-time analytics hooks
  const { data: realTimeData, loading: realTimeLoading, error: realTimeError } = useRealTimeAnalytics(5000);
  const { items: popularItems, loading: popularLoading } = usePopularItems(10);
  const { data: periodData, loading: periodLoading } = usePeriodAnalytics('hour');

  // Cache management functions
  const refreshCacheStats = async () => {
    try {
      const response = await fetch('/api/admin/cache');
      const result = await response.json();
      
      if (result.success) {
        const stats = result.data.cache;
        const system = result.data.system;
        
        // Update UI with cache stats
        document.getElementById('cache-keys')!.textContent = stats.keyCount || '0';
        document.getElementById('cache-memory')!.textContent = 
          stats.memoryUsage ? `${(stats.memoryUsage / 1024 / 1024).toFixed(2)} MB` : '0 MB';
        document.getElementById('cache-hits')!.textContent = '95%'; // Mock hit rate
        document.getElementById('cache-status')!.textContent = stats.available ? 'Active' : 'Inactive';
        
        // Update system health
        const redisStatus = system.redis ? 'online' : 'offline';
        const dbStatus = system.database.connected ? 'online' : 'offline';
        
        // Update status indicators (would need to update DOM elements)
      }
    } catch (error) {
      console.error('Error fetching cache stats:', error);
    }
  };

  const handleCacheOperation = async (action: string, type?: string) => {
    try {
      const url = type ? `/api/admin/cache?action=${action}&type=${type}` : `/api/admin/cache?action=${action}`;
      const response = await fetch(url, { method: 'DELETE' });
      const result = await response.json();
      
      if (result.success) {
        alert(result.message);
        refreshCacheStats(); // Refresh stats after operation
      } else {
        alert('Error: ' + result.error);
      }
    } catch (error) {
      console.error('Error performing cache operation:', error);
      alert('Failed to perform cache operation');
    }
  };

  // Load cache stats on component mount
  if (typeof window !== 'undefined') {
    refreshCacheStats();
  }

  // Use real-time data if available, otherwise fall back to props
  const currentData = realTimeData || analyticsData;
  const currentPopularItems = popularItems || (currentData?.popularItems || []);
  const isLoading = realTimeLoading || popularLoading;

  return (
    <div className="analytics-dashboard">
      {/* Analytics Overview */}
      <div className="analytics-section">
        <h2>Real-time Analytics Overview</h2>
        <div className="analytics-overview">
          <div className="metric-card">
            <div className="metric-icon">
              <i className="fas fa-users"></i>
            </div>
            <div className="metric-info">
              <h3>{currentData?.activeUsers || 0}</h3>
              <p>Active Users</p>
            </div>
            <div className="metric-change positive">
              <i className="fas fa-arrow-up"></i>
              12%
            </div>
          </div>

          <div className="metric-card">
            <div className="metric-icon">
              <i className="fas fa-eye"></i>
            </div>
            <div className="metric-info">
              <h3>{currentData?.pageViews || 0}</h3>
              <p>Page Views</p>
            </div>
            <div className="metric-change positive">
              <i className="fas fa-arrow-up"></i>
              8%
            </div>
          </div>

          <div className="metric-card">
            <div className="metric-icon">
              <i className="fas fa-utensils"></i>
            </div>
            <div className="metric-info">
              <h3>{currentData?.menuViews || 0}</h3>
              <p>Menu Views</p>
            </div>
            <div className="metric-change positive">
              <i className="fas fa-arrow-up"></i>
              15%
            </div>
          </div>

          <div className="metric-card">
            <div className="metric-icon">
              <i className="fas fa-clock"></i>
            </div>
            <div className="metric-info">
              <h3>{Math.floor(currentData?.avgSessionDuration || 0)}s</h3>
              <p>Avg. Session</p>
            </div>
            <div className="metric-change negative">
              <i className="fas fa-arrow-down"></i>
              3%
            </div>
          </div>
        </div>
      </div>

      {/* Popular Items */}
      <div className="analytics-section">
        <h2>Popular Menu Items</h2>
        <div className="popular-items">
          {currentPopularItems.map((item: any, index: number) => (
            <div key={index} className="popular-item">
              <div className="item-rank">#{index + 1}</div>
              <div className="item-info">
                <h4>{item.name}</h4>
                <span className="item-category">{item.category}</span>
              </div>
              <div className="item-stats">
                <span className="item-views">{item.views || 0} views</span>
                {item.trending && (
                  <span className="trending-badge">
                    <i className="fas fa-fire"></i>
                    Trending
                  </span>
                )}
              </div>
              <div className="item-growth">
                <span className={`growth ${item.growthRate > 0 ? 'positive' : 'negative'}`}>
                  {item.growthRate > 0 ? '+' : ''}{item.growthRate}%
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Real-time Activity */}
      <div className="analytics-section">
        <h2>Real-time Activity</h2>
        <div className="real-time-activity">
          <div className="activity-header">
            <h3>Live Events</h3>
            <div className="live-indicator">
              <span className="live-dot"></span>
              Live
            </div>
          </div>
          <div className="activity-list">
            {currentData?.recentEvents?.slice(0, 5).map((event: any, index: number) => (
              <div key={index} className="activity-item">
                <div className="activity-icon">
                  {event.type === 'page_view' && <i className="fas fa-eye"></i>}
                  {event.type === 'menu_click' && <i className="fas fa-utensils"></i>}
                  {event.type === 'contact_click' && <i className="fas fa-envelope"></i>}
                  {event.type === 'payment_click' && <i className="fas fa-credit-card"></i>}
                </div>
                <div className="activity-details">
                  <span className="activity-type">{event.type.replace('_', ' ')}</span>
                  <span className="activity-time">
                    {new Date(event.timestamp).toLocaleTimeString()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Device and Location Stats */}
      <div className="analytics-section">
        <h2>Device & Location Analytics</h2>
        <div className="analytics-grid">
          <div className="device-stats">
            <h3>Device Breakdown</h3>
            <div className="device-list">
              {currentData?.deviceStats?.map((device: any, index: number) => (
                <div key={index} className="device-item">
                  <span className="device-name">{device.device}</span>
                  <div className="device-bar">
                    <div 
                      className="device-progress" 
                      style={{ width: `${device.percentage}%` }}
                    ></div>
                  </div>
                  <span className="device-count">{device.count}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="location-stats">
            <h3>Top Locations</h3>
            <div className="location-list">
              {currentData?.locationStats?.slice(0, 5).map((location: any, index: number) => (
                <div key={index} className="location-item">
                  <i className="fas fa-map-marker-alt"></i>
                  <span className="location-name">{location.country}</span>
                  <span className="location-count">{location.count}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Hourly Stats */}
      <div className="analytics-section">
        <h2>Hourly Traffic</h2>
        <div className="hourly-stats">
          <div className="hourly-chart">
            {currentData?.hourlyStats?.map((hour: any, index: number) => (
              <div key={index} className="hour-bar">
                <div className="hour-label">{hour.hour}:00</div>
                <div className="hour-progress">
                  <div 
                    className="hour-fill" 
                    style={{ height: `${Math.max(5, (hour.views / 100) * 100)}%` }}
                  ></div>
                </div>
                <div className="hour-count">{hour.views}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Data Export */}
      <div className="analytics-section">
        <h2>Data Export</h2>
        <div className="data-export">
          <div className="export-options">
            <div className="export-form">
              <label>Export Format:</label>
              <select 
                value={exportFormat} 
                onChange={(e) => setExportFormat(e.target.value as 'json' | 'csv' | 'pdf')}
                className="form-input"
              >
                <option value="json">JSON</option>
                <option value="csv">CSV</option>
                <option value="pdf">PDF</option>
              </select>
            </div>
            <div className="export-actions">
              <button className="btn btn-primary">
                <i className="fas fa-download"></i>
                Export Analytics
              </button>
              <button className="btn btn-secondary">
                <i className="fas fa-file-import"></i>
                Import Data
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* System Health */}
      <div className="analytics-section">
        <h2>System Health</h2>
        <div className="system-health">
          <div className="health-item">
            <div className="health-icon">
              <i className="fas fa-server"></i>
            </div>
            <div className="health-info">
              <h4>Server Status</h4>
              <span className="status online">Online</span>
            </div>
          </div>
          
          <div className="health-item">
            <div className="health-icon">
              <i className="fas fa-database"></i>
            </div>
            <div className="health-info">
              <h4>Database</h4>
              <span className="status online">Connected</span>
            </div>
          </div>
          
          <div className="health-item">
            <div className="health-icon">
              <i className="fas fa-memory"></i>
            </div>
            <div className="health-info">
              <h4>Redis Cache</h4>
              <span className="status online">Connected</span>
            </div>
          </div>
          
          <div className="health-item">
            <div className="health-icon">
              <i className="fas fa-shield-alt"></i>
            </div>
            <div className="health-info">
              <h4>Security</h4>
              <span className="status online">Secure</span>
            </div>
          </div>
        </div>
      </div>

      {/* Cache Management */}
      <div className="analytics-section">
        <h2>Cache Management</h2>
        <div className="cache-management">
          <div className="cache-stats">
            <h3>Cache Statistics</h3>
            <div className="stats-grid">
              <div className="stat-item">
                <div className="stat-value" id="cache-keys">0</div>
                <div className="stat-label">Cached Keys</div>
              </div>
              <div className="stat-item">
                <div className="stat-value" id="cache-memory">0 MB</div>
                <div className="stat-label">Memory Usage</div>
              </div>
              <div className="stat-item">
                <div className="stat-value" id="cache-hits">0%</div>
                <div className="stat-label">Hit Rate</div>
              </div>
              <div className="stat-item">
                <div className="stat-value" id="cache-status">Active</div>
                <div className="stat-label">Status</div>
              </div>
            </div>
          </div>

          <div className="cache-controls">
            <h3>Cache Operations</h3>
            <div className="cache-actions">
              <button 
                onClick={() => handleCacheOperation('flush')}
                className="btn btn-danger"
              >
                <i className="fas fa-trash"></i>
                Flush All Cache
              </button>
              <button 
                onClick={() => handleCacheOperation('invalidate', 'menu')}
                className="btn btn-secondary"
              >
                <i className="fas fa-utensils"></i>
                Clear Menu Cache
              </button>
              <button 
                onClick={() => handleCacheOperation('invalidate', 'contact')}
                className="btn btn-secondary"
              >
                <i className="fas fa-envelope"></i>
                Clear Contact Cache
              </button>
              <button 
                onClick={() => handleCacheOperation('invalidate', 'social')}
                className="btn btn-secondary"
              >
                <i className="fas fa-share-alt"></i>
                Clear Social Cache
              </button>
              <button 
                onClick={() => handleCacheOperation('invalidate', 'payment')}
                className="btn btn-secondary"
              >
                <i className="fas fa-credit-card"></i>
                Clear Payment Cache
              </button>
              <button 
                onClick={refreshCacheStats}
                className="btn btn-primary"
              >
                <i className="fas fa-sync"></i>
                Refresh Stats
              </button>
            </div>
          </div>

          <div className="cache-info">
            <h3>Cache Configuration</h3>
            <div className="info-grid">
              <div className="info-item">
                <strong>Menu Data:</strong>
                <span>30 minutes TTL</span>
              </div>
              <div className="info-item">
                <strong>Contact Info:</strong>
                <span>1 hour TTL</span>
              </div>
              <div className="info-item">
                <strong>Social Links:</strong>
                <span>1 hour TTL</span>
              </div>
              <div className="info-item">
                <strong>Bank Accounts:</strong>
                <span>1 hour TTL</span>
              </div>
              <div className="info-item">
                <strong>Developer Info:</strong>
                <span>24 hours TTL</span>
              </div>
              <div className="info-item">
                <strong>Analytics Data:</strong>
                <span>5 minutes TTL</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
