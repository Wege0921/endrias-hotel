import Redis from 'redis';

// Redis configuration and connection management
export class RedisCache {
  private static instance: RedisCache;
  private client: Redis.RedisClientType;
  private isConnected: boolean = false;

  private constructor() {
    this.client = Redis.createClient({
      host: process.env.REDIS_HOST || 'localhost',
      port: parseInt(process.env.REDIS_PORT || '6379'),
      password: process.env.REDIS_PASSWORD || undefined,
      database: parseInt(process.env.REDIS_DB || '0'),
      retryDelayOnFailover: 100,
      maxRetriesPerRequest: 3,
      lazyConnect: true,
    });

    // Handle Redis events
    this.client.on('connect', () => {
      console.log('Redis client connected');
      this.isConnected = true;
    });

    this.client.on('error', (err) => {
      console.error('Redis client error:', err);
      this.isConnected = false;
    });

    this.client.on('end', () => {
      console.log('Redis client disconnected');
      this.isConnected = false;
    });

    this.client.on('reconnecting', () => {
      console.log('Redis client reconnecting');
    });
  }

  public static getInstance(): RedisCache {
    if (!RedisCache.instance) {
      RedisCache.instance = new RedisCache();
    }
    return RedisCache.instance;
  }

  public async connect(): Promise<void> {
    try {
      if (!this.isConnected) {
        await this.client.connect();
      }
    } catch (error) {
      console.error('Failed to connect to Redis:', error);
      throw error;
    }
  }

  public async disconnect(): Promise<void> {
    try {
      if (this.isConnected) {
        await this.client.disconnect();
      }
    } catch (error) {
      console.error('Failed to disconnect from Redis:', error);
    }
  }

  public isRedisConnected(): boolean {
    return this.isConnected;
  }

  // Cache operations
  public async get(key: string): Promise<string | null> {
    try {
      if (!this.isConnected) {
        return null;
      }
      return await this.client.get(key);
    } catch (error) {
      console.error('Redis get error:', error);
      return null;
    }
  }

  public async set(key: string, value: string, ttl?: number): Promise<boolean> {
    try {
      if (!this.isConnected) {
        return false;
      }
      if (ttl) {
        await this.client.setEx(key, ttl, value);
      } else {
        await this.client.set(key, value);
      }
      return true;
    } catch (error) {
      console.error('Redis set error:', error);
      return false;
    }
  }

  public async del(key: string): Promise<boolean> {
    try {
      if (!this.isConnected) {
        return false;
      }
      await this.client.del(key);
      return true;
    } catch (error) {
      console.error('Redis delete error:', error);
      return false;
    }
  }

  public async exists(key: string): Promise<boolean> {
    try {
      if (!this.isConnected) {
        return false;
      }
      const result = await this.client.exists(key);
      return result === 1;
    } catch (error) {
      console.error('Redis exists error:', error);
      return false;
    }
  }

  public async flush(): Promise<boolean> {
    try {
      if (!this.isConnected) {
        return false;
      }
      await this.client.flushDb();
      return true;
    } catch (error) {
      console.error('Redis flush error:', error);
      return false;
    }
  }

  // JSON operations
  public async getJSON<T>(key: string): Promise<T | null> {
    try {
      const value = await this.get(key);
      return value ? JSON.parse(value) : null;
    } catch (error) {
      console.error('Redis getJSON error:', error);
      return null;
    }
  }

  public async setJSON(key: string, value: any, ttl?: number): Promise<boolean> {
    try {
      const jsonString = JSON.stringify(value);
      return await this.set(key, jsonString, ttl);
    } catch (error) {
      console.error('Redis setJSON error:', error);
      return false;
    }
  }

  // Cache patterns
  public async getOrSet<T>(
    key: string,
    fetcher: () => Promise<T>,
    ttl: number = 3600
  ): Promise<T> {
    try {
      // Try to get from cache first
      const cached = await this.getJSON<T>(key);
      if (cached !== null) {
        return cached;
      }

      // If not in cache, fetch data
      const data = await fetcher();
      
      // Cache the data
      await this.setJSON(key, data, ttl);
      
      return data;
    } catch (error) {
      console.error('Redis getOrSet error:', error);
      // Fallback to direct fetch if cache fails
      return await fetcher();
    }
  }

  // Invalidate cache patterns
  public async invalidatePattern(pattern: string): Promise<void> {
    try {
      if (!this.isConnected) {
        return;
      }
      const keys = await this.client.keys(pattern);
      if (keys.length > 0) {
        await this.client.del(keys);
      }
    } catch (error) {
      console.error('Redis invalidatePattern error:', error);
    }
  }

  public async invalidateMultiple(keys: string[]): Promise<void> {
    try {
      if (!this.isConnected || keys.length === 0) {
        return;
      }
      await this.client.del(keys);
    } catch (error) {
      console.error('Redis invalidateMultiple error:', error);
    }
  }

  // Analytics and monitoring
  public async getInfo(): Promise<any> {
    try {
      if (!this.isConnected) {
        return null;
      }
      return await this.client.info();
    } catch (error) {
      console.error('Redis getInfo error:', error);
      return null;
    }
  }

  public async getMemoryUsage(): Promise<number> {
    try {
      if (!this.isConnected) {
        return 0;
      }
      const info = await this.client.info('memory');
      const match = info.match(/used_memory:(\d+)/);
      return match ? parseInt(match[1]) : 0;
    } catch (error) {
      console.error('Redis getMemoryUsage error:', error);
      return 0;
    }
  }

  public async getKeyCount(): Promise<number> {
    try {
      if (!this.isConnected) {
        return 0;
      }
      return await this.client.dbSize();
    } catch (error) {
      console.error('Redis getKeyCount error:', error);
      return 0;
    }
  }
}

// Cache service with predefined keys and TTL values
export class CacheService {
  private static redis: RedisCache;
  private static readonly KEYS = {
    MENU_DATA: 'admin:menu:data',
    CONTACT_INFO: 'admin:contact:info',
    SOCIAL_LINKS: 'admin:social:links',
    BANK_ACCOUNTS: 'admin:bank:accounts',
    DEVELOPER_INFO: 'admin:developer:info',
    ANALYTICS_DATA: 'admin:analytics:data',
    POPULAR_ITEMS: 'admin:popular:items',
    SYSTEM_HEALTH: 'admin:system:health',
  };

  private static readonly TTL = {
    SHORT: 300,      // 5 minutes
    MEDIUM: 1800,    // 30 minutes
    LONG: 3600,      // 1 hour
    VERY_LONG: 86400 // 24 hours
  };

  public static async initialize(): Promise<void> {
    this.redis = RedisCache.getInstance();
    await this.redis.connect();
  }

  public static async close(): Promise<void> {
    if (this.redis) {
      await this.redis.disconnect();
    }
  }

  public static isAvailable(): boolean {
    return this.redis?.isRedisConnected() || false;
  }

  // Menu data caching
  public static async getMenuData(): Promise<any> {
    return this.redis.getOrSet(
      this.KEYS.MENU_DATA,
      async () => {
        // This would be replaced with actual database fetch
        return null;
      },
      this.TTL.MEDIUM
    );
  }

  public static async setMenuData(data: any): Promise<void> {
    await this.redis.setJSON(this.KEYS.MENU_DATA, data, this.TTL.MEDIUM);
  }

  public static async invalidateMenuData(): Promise<void> {
    await this.redis.del(this.KEYS.MENU_DATA);
  }

  // Contact info caching
  public static async getContactInfo(): Promise<any> {
    return this.redis.getOrSet(
      this.KEYS.CONTACT_INFO,
      async () => {
        // This would be replaced with actual database fetch
        return null;
      },
      this.TTL.LONG
    );
  }

  public static async setContactInfo(data: any): Promise<void> {
    await this.redis.setJSON(this.KEYS.CONTACT_INFO, data, this.TTL.LONG);
  }

  public static async invalidateContactInfo(): Promise<void> {
    await this.redis.del(this.KEYS.CONTACT_INFO);
  }

  // Social links caching
  public static async getSocialLinks(): Promise<any> {
    return this.redis.getOrSet(
      this.KEYS.SOCIAL_LINKS,
      async () => {
        // This would be replaced with actual database fetch
        return null;
      },
      this.TTL.LONG
    );
  }

  public static async setSocialLinks(data: any): Promise<void> {
    await this.redis.setJSON(this.KEYS.SOCIAL_LINKS, data, this.TTL.LONG);
  }

  public static async invalidateSocialLinks(): Promise<void> {
    await this.redis.del(this.KEYS.SOCIAL_LINKS);
  }

  // Bank accounts caching
  public static async getBankAccounts(): Promise<any> {
    return this.redis.getOrSet(
      this.KEYS.BANK_ACCOUNTS,
      async () => {
        // This would be replaced with actual database fetch
        return null;
      },
      this.TTL.LONG
    );
  }

  public static async setBankAccounts(data: any): Promise<void> {
    await this.redis.setJSON(this.KEYS.BANK_ACCOUNTS, data, this.TTL.LONG);
  }

  public static async invalidateBankAccounts(): Promise<void> {
    await this.redis.del(this.KEYS.BANK_ACCOUNTS);
  }

  // Developer info caching
  public static async getDeveloperInfo(): Promise<any> {
    return this.redis.getOrSet(
      this.KEYS.DEVELOPER_INFO,
      async () => {
        // This would be replaced with actual database fetch
        return null;
      },
      this.TTL.VERY_LONG
    );
  }

  public static async setDeveloperInfo(data: any): Promise<void> {
    await this.redis.setJSON(this.KEYS.DEVELOPER_INFO, data, this.TTL.VERY_LONG);
  }

  public static async invalidateDeveloperInfo(): Promise<void> {
    await this.redis.del(this.KEYS.DEVELOPER_INFO);
  }

  // Analytics caching
  public static async getAnalyticsData(): Promise<any> {
    return this.redis.getOrSet(
      this.KEYS.ANALYTICS_DATA,
      async () => {
        // This would be replaced with actual analytics fetch
        return null;
      },
      this.TTL.SHORT
    );
  }

  public static async setAnalyticsData(data: any): Promise<void> {
    await this.redis.setJSON(this.KEYS.ANALYTICS_DATA, data, this.TTL.SHORT);
  }

  public static async invalidateAnalyticsData(): Promise<void> {
    await this.redis.del(this.KEYS.ANALYTICS_DATA);
  }

  // System health caching
  public static async getSystemHealth(): Promise<any> {
    return this.redis.getOrSet(
      this.KEYS.SYSTEM_HEALTH,
      async () => {
        return {
          database: await this.checkDatabaseHealth(),
          redis: this.redis.isRedisConnected(),
          memory: await this.redis.getMemoryUsage(),
          timestamp: new Date().toISOString()
        };
      },
      this.TTL.SHORT
    );
  }

  private static async checkDatabaseHealth(): Promise<boolean> {
    // This would be replaced with actual database health check
    return true;
  }

  // Cache management
  public static async invalidateAll(): Promise<void> {
    const keys = Object.values(this.KEYS);
    await this.redis.invalidateMultiple(keys);
  }

  public static async getCacheStats(): Promise<any> {
    if (!this.isAvailable()) {
      return { available: false };
    }

    return {
      available: true,
      keyCount: await this.redis.getKeyCount(),
      memoryUsage: await this.redis.getMemoryUsage(),
      info: await this.redis.getInfo()
    };
  }

  public static async flushCache(): Promise<void> {
    await this.redis.flush();
  }
}
