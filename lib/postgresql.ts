import { Pool, PoolClient } from 'pg';

// PostgreSQL connection pool
export class PostgreSQLDatabase {
  private static instance: PostgreSQLDatabase;
  private pool: Pool;

  private constructor() {
    this.pool = new Pool({
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT || '5432'),
      database: process.env.DB_NAME || 'endrias_hotel',
      user: process.env.DB_USER || 'postgres',
      password: process.env.DB_PASSWORD || 'password',
      max: 20, // Maximum number of connections in pool
      idleTimeoutMillis: 30000, // How long a client is allowed to remain idle before being closed
      connectionTimeoutMillis: 2000, // How long to wait when connecting a new client
    });

    // Handle pool errors
    this.pool.on('error', (err) => {
      console.error('Unexpected error on idle client', err);
    });
  }

  public static getInstance(): PostgreSQLDatabase {
    if (!PostgreSQLDatabase.instance) {
      PostgreSQLDatabase.instance = new PostgreSQLDatabase();
    }
    return PostgreSQLDatabase.instance;
  }

  public async connect(): Promise<void> {
    try {
      const client = await this.pool.connect();
      await client.query('SELECT NOW()');
      client.release();
      console.log('Connected to PostgreSQL database successfully');
    } catch (error) {
      console.error('Failed to connect to PostgreSQL:', error);
      throw error;
    }
  }

  public async disconnect(): Promise<void> {
    await this.pool.end();
    console.log('Disconnected from PostgreSQL database');
  }

  public async query(text: string, params?: any[]): Promise<any> {
    const start = Date.now();
    try {
      const result = await this.pool.query(text, params);
      const duration = Date.now() - start;
      console.log('Executed query', { text, duration, rows: result.rowCount });
      return result;
    } catch (error) {
      console.error('Query error', { text, error });
      throw error;
    }
  }

  public async transaction<T>(callback: (client: PoolClient) => Promise<T>): Promise<T> {
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');
      const result = await callback(client);
      await client.query('COMMIT');
      return result;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  public async healthCheck(): Promise<boolean> {
    try {
      const result = await this.query('SELECT 1 as health');
      return result.rows.length > 0;
    } catch (error) {
      console.error('Database health check failed:', error);
      return false;
    }
  }

  public getPool(): Pool {
    return this.pool;
  }
}

// Database connection status
export enum ConnectionStatus {
  DISCONNECTED = 'disconnected',
  CONNECTING = 'connecting',
  CONNECTED = 'connected',
  ERROR = 'error'
}

// Database service for PostgreSQL operations
export class DatabaseService {
  private static db: PostgreSQLDatabase;
  private static connectionStatus: ConnectionStatus = ConnectionStatus.DISCONNECTED;

  public static async initialize(): Promise<void> {
    try {
      this.connectionStatus = ConnectionStatus.CONNECTING;
      this.db = PostgreSQLDatabase.getInstance();
      await this.db.connect();
      this.connectionStatus = ConnectionStatus.CONNECTED;
    } catch (error) {
      this.connectionStatus = ConnectionStatus.ERROR;
      console.error('Database initialization failed:', error);
      throw error;
    }
  }

  public static async close(): Promise<void> {
    if (this.db) {
      await this.db.disconnect();
      this.connectionStatus = ConnectionStatus.DISCONNECTED;
    }
  }

  public static getStatus(): ConnectionStatus {
    return this.connectionStatus;
  }

  public static async query(text: string, params?: any[]): Promise<any> {
    if (!this.db) {
      throw new Error('Database not initialized');
    }
    return this.db.query(text, params);
  }

  public static async transaction<T>(callback: (client: PoolClient) => Promise<T>): Promise<T> {
    if (!this.db) {
      throw new Error('Database not initialized');
    }
    return this.db.transaction(callback);
  }

  public static async healthCheck(): Promise<boolean> {
    if (!this.db) {
      return false;
    }
    return this.db.healthCheck();
  }
}
