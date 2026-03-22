// Database Configuration
// This file contains database connection settings and utilities
// Currently using in-memory storage, but ready for database integration

export interface DatabaseConfig {
  host: string;
  port: number;
  database: string;
  username: string;
  password: string;
}

// Environment variables for database configuration
export const dbConfig: DatabaseConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  database: process.env.DB_NAME || 'endrias_hotel',
  username: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'password'
};

// Database connection status
export enum ConnectionStatus {
  DISCONNECTED = 'disconnected',
  CONNECTING = 'connecting',
  CONNECTED = 'connected',
  ERROR = 'error'
}

// In-memory storage for development (replace with actual database in production)
export class InMemoryDatabase {
  private static instance: InMemoryDatabase;
  private data: Map<string, any> = new Map();

  private constructor() {}

  public static getInstance(): InMemoryDatabase {
    if (!InMemoryDatabase.instance) {
      InMemoryDatabase.instance = new InMemoryDatabase();
    }
    return InMemoryDatabase.instance;
  }

  public set(key: string, value: any): void {
    this.data.set(key, value);
  }

  public get(key: string): any {
    return this.data.get(key);
  }

  public getAll(): Record<string, any> {
    const result: Record<string, any> = {};
    this.data.forEach((value, key) => {
      result[key] = value;
    });
    return result;
  }

  public clear(): void {
    this.data.clear();
  }

  public delete(key: string): boolean {
    return this.data.delete(key);
  }

  public has(key: string): boolean {
    return this.data.has(key);
  }
}

// Database service for future database integration
export class DatabaseService {
  private static connection: ConnectionStatus = ConnectionStatus.DISCONNECTED;

  public static async connect(): Promise<boolean> {
    try {
      this.connection = ConnectionStatus.CONNECTING;
      
      // In development, we simulate connection
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      this.connection = ConnectionStatus.CONNECTED;
      console.log('Database connected successfully (in-memory mode)');
      return true;
    } catch (error) {
      this.connection = ConnectionStatus.ERROR;
      console.error('Database connection failed:', error);
      return false;
    }
  }

  public static async disconnect(): Promise<void> {
    this.connection = ConnectionStatus.DISCONNECTED;
    console.log('Database disconnected');
  }

  public static getStatus(): ConnectionStatus {
    return this.connection;
  }

  public static async query<T>(sql: string, params?: any[]): Promise<T[]> {
    // In development, return empty array
    // In production, this would execute actual SQL queries
    console.log('Query executed (in-memory mode):', sql, params);
    return [];
  }

  public static async execute(sql: string, params?: any[]): Promise<boolean> {
    // In development, return true
    // In production, this would execute actual SQL commands
    console.log('Command executed (in-memory mode):', sql, params);
    return true;
  }
}

// Data access layer for future database integration
export class DataAccessObject<T> {
  protected tableName: string;
  protected db: InMemoryDatabase;

  constructor(tableName: string) {
    this.tableName = tableName;
    this.db = InMemoryDatabase.getInstance();
  }

  public async findAll(): Promise<T[]> {
    const data = this.db.get(this.tableName);
    return Array.isArray(data) ? data : [];
  }

  public async findById(id: string): Promise<T | null> {
    const data = await this.findAll();
    return data.find((item: any) => item.id === id) || null;
  }

  public async create(item: T): Promise<T> {
    const data = await this.findAll();
    const newItem = { ...item, id: Date.now().toString() };
    data.push(newItem);
    this.db.set(this.tableName, data);
    return newItem;
  }

  public async update(id: string, updates: Partial<T>): Promise<T | null> {
    const data = await this.findAll();
    const index = data.findIndex((item: any) => item.id === id);
    
    if (index === -1) return null;
    
    data[index] = { ...data[index], ...updates };
    this.db.set(this.tableName, data);
    return data[index];
  }

  public async delete(id: string): Promise<boolean> {
    const data = await this.findAll();
    const index = data.findIndex((item: any) => item.id === id);
    
    if (index === -1) return false;
    
    data.splice(index, 1);
    this.db.set(this.tableName, data);
    return true;
  }

  public async saveAll(items: T[]): Promise<boolean> {
    try {
      this.db.set(this.tableName, items);
      return true;
    } catch (error) {
      console.error('Error saving all items:', error);
      return false;
    }
  }
}
