import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

// User interface
export interface User {
  id: string;
  username: string;
  email: string;
  role: 'admin' | 'editor' | 'viewer';
  isActive: boolean;
  lastLogin?: Date;
  createdAt: Date;
  updatedAt: Date;
}

// User with password hash (internal use)
export interface UserWithPassword extends User {
  passwordHash: string;
}

// Authentication interface
export interface AuthResult {
  success: boolean;
  user?: User;
  token?: string;
  error?: string;
}

// JWT Payload interface
export interface JWTPayload {
  userId: string;
  username: string;
  role: string;
  email: string;
}

// Authentication service
export class AuthService {
  private static readonly JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';
  private static readonly JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '24h';
  private static readonly SALT_ROUNDS = 12;

  // Hash password
  public static async hashPassword(password: string): Promise<string> {
    return bcrypt.hash(password, this.SALT_ROUNDS);
  }

  // Verify password
  public static async verifyPassword(password: string, hashedPassword: string): Promise<boolean> {
    return bcrypt.compare(password, hashedPassword);
  }

  // Generate JWT token
  public static generateToken(user: User): string {
    const payload: JWTPayload = {
      userId: user.id,
      username: user.username,
      role: user.role,
      email: user.email
    };

    return jwt.sign(payload, this.JWT_SECRET, {
      expiresIn: this.JWT_EXPIRES_IN
    } as jwt.SignOptions);
  }

  // Verify JWT token
  public static verifyToken(token: string): JWTPayload | null {
    try {
      return jwt.verify(token, this.JWT_SECRET) as JWTPayload;
    } catch (error) {
      return null;
    }
  }

  // Authenticate user
  public static async authenticateUser(username: string, password: string): Promise<AuthResult> {
    try {
      // Find user by username
      const user = await UserService.findByUsername(username);
      
      if (!user) {
        return { success: false, error: 'Invalid username or password' };
      }

      if (!user.isActive) {
        return { success: false, error: 'Account is deactivated' };
      }

      // Verify password
      const isPasswordValid = await this.verifyPassword(password, user.passwordHash);
      
      if (!isPasswordValid) {
        return { success: false, error: 'Invalid username or password' };
      }

      // Update last login
      await UserService.updateLastLogin(user.id);

      // Generate token
      const token = this.generateToken(user);

      // Remove password hash from user object
      const { passwordHash, ...userWithoutPassword } = user;

      return {
        success: true,
        user: userWithoutPassword,
        token
      };
    } catch (error) {
      console.error('Authentication error:', error);
      return { success: false, error: 'Authentication failed' };
    }
  }

  // Middleware to verify JWT token
  public static async verifyAuthMiddleware(token: string): Promise<User | null> {
    try {
      const payload = this.verifyToken(token);
      
      if (!payload) {
        return null;
      }

      // Get user from database
      const user = await UserService.findById(payload.userId);
      
      if (!user || !user.isActive) {
        return null;
      }

      // Remove password hash from user object
      const { passwordHash, ...userWithoutPassword } = user;
      
      return userWithoutPassword;
    } catch (error) {
      console.error('Auth middleware error:', error);
      return null;
    }
  }

  // Check user permissions
  public static hasPermission(user: User, requiredRole: 'admin' | 'editor' | 'viewer'): boolean {
    const roleHierarchy = {
      'viewer': 0,
      'editor': 1,
      'admin': 2
    };

    return roleHierarchy[user.role] >= roleHierarchy[requiredRole];
  }

  // Change password
  public static async changePassword(userId: string, currentPassword: string, newPassword: string): Promise<AuthResult> {
    try {
      const user = await UserService.findById(userId);
      
      if (!user) {
        return { success: false, error: 'User not found' };
      }

      // Verify current password
      const isCurrentPasswordValid = await this.verifyPassword(currentPassword, user.passwordHash);
      
      if (!isCurrentPasswordValid) {
        return { success: false, error: 'Current password is incorrect' };
      }

      // Hash new password
      const newPasswordHash = await this.hashPassword(newPassword);

      // Update password
      await UserService.updatePassword(userId, newPasswordHash);

      return { success: true };
    } catch (error) {
      console.error('Change password error:', error);
      return { success: false, error: 'Failed to change password' };
    }
  }

  // Reset password (admin function)
  public static async resetPassword(userId: string, newPassword: string): Promise<AuthResult> {
    try {
      const user = await UserService.findById(userId);
      
      if (!user) {
        return { success: false, error: 'User not found' };
      }

      // Hash new password
      const newPasswordHash = await this.hashPassword(newPassword);

      // Update password
      await UserService.updatePassword(userId, newPasswordHash);

      return { success: true };
    } catch (error) {
      console.error('Reset password error:', error);
      return { success: false, error: 'Failed to reset password' };
    }
  }
}

// User service (would typically interact with database)
export class UserService {
  // Mock user storage (replace with database in production)
  private static users: UserWithPassword[] = [
    {
      id: '1',
      username: 'admin',
      email: 'admin@endriashotel.com',
      role: 'admin',
      isActive: true,
      createdAt: new Date('2024-01-01'),
      updatedAt: new Date('2024-01-01'),
      passwordHash: '' // Will be set below
    },
    {
      id: '2',
      username: 'editor',
      email: 'editor@endriashotel.com',
      role: 'editor',
      isActive: true,
      createdAt: new Date('2024-01-01'),
      updatedAt: new Date('2024-01-01'),
      passwordHash: '' // Will be set below
    },
    {
      id: '3',
      username: 'viewer',
      email: 'viewer@endriashotel.com',
      role: 'viewer',
      isActive: true,
      createdAt: new Date('2024-01-01'),
      updatedAt: new Date('2024-01-01'),
      passwordHash: '' // Will be set below
    }
  ];

  // Initialize default users with passwords
  static async initializeDefaultUsers(): Promise<void> {
    const defaultPasswords = {
      'admin': 'admin123',
      'editor': 'editor123',
      'viewer': 'viewer123'
    };

    for (const user of this.users) {
      if (defaultPasswords[user.username as keyof typeof defaultPasswords]) {
        user.passwordHash = await AuthService.hashPassword(
          defaultPasswords[user.username as keyof typeof defaultPasswords]
        );
      }
    }
  }

  // Find user by username
  public static async findByUsername(username: string): Promise<UserWithPassword | null> {
    // In production, this would query the database
    const user = this.users.find(u => u.username === username);
    return user || null;
  }

  // Find user by ID
  public static async findById(id: string): Promise<UserWithPassword | null> {
    // In production, this would query the database
    const user = this.users.find(u => u.id === id);
    return user || null;
  }

  // Find all users
  public static async findAll(): Promise<User[]> {
    // Remove password hashes for security
    return this.users.map(u => {
      const { passwordHash, ...userWithoutPassword } = u;
      return userWithoutPassword;
    });
  }

  // Create user
  public static async create(userData: {
    username: string;
    email: string;
    password: string;
    role: 'admin' | 'editor' | 'viewer';
  }): Promise<User> {
    // Check if username already exists
    const existingUser = await this.findByUsername(userData.username);
    if (existingUser) {
      throw new Error('Username already exists');
    }

    // Hash password
    const passwordHash = await AuthService.hashPassword(userData.password);

    // Create new user
    const newUser: UserWithPassword = {
      id: Date.now().toString(),
      username: userData.username,
      email: userData.email,
      role: userData.role,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
      passwordHash
    };

    this.users.push(newUser);

    // Remove password hash before returning
    const { passwordHash: _, ...userWithoutPassword } = newUser;
    return userWithoutPassword;
  }

  // Update user
  public static async update(id: string, updates: Partial<{
    username: string;
    email: string;
    role: 'admin' | 'editor' | 'viewer';
    isActive: boolean;
  }>): Promise<User | null> {
    const userIndex = this.users.findIndex(u => u.id === id);
    
    if (userIndex === -1) {
      return null;
    }

    // Check if username is being updated and already exists
    if (updates.username) {
      const existingUser = await this.findByUsername(updates.username);
      if (existingUser && existingUser.id !== id) {
        throw new Error('Username already exists');
      }
    }

    // Update user
    this.users[userIndex] = {
      ...this.users[userIndex],
      ...updates,
      updatedAt: new Date()
    };

    // Remove password hash before returning
    const { passwordHash, ...userWithoutPassword } = this.users[userIndex];
    return userWithoutPassword;
  }

  // Delete user
  public static async delete(id: string): Promise<boolean> {
    const userIndex = this.users.findIndex(u => u.id === id);
    
    if (userIndex === -1) {
      return false;
    }

    this.users.splice(userIndex, 1);
    return true;
  }

  // Update last login
  public static async updateLastLogin(id: string): Promise<void> {
    const user = await this.findById(id);
    if (user) {
      user.lastLogin = new Date();
      user.updatedAt = new Date();
    }
  }

  // Update password
  public static async updatePassword(id: string, passwordHash: string): Promise<void> {
    const user = await this.findById(id);
    if (user) {
      user.passwordHash = passwordHash;
      user.updatedAt = new Date();
    }
  }

  // Toggle user status
  public static async toggleStatus(id: string): Promise<User | null> {
    const user = await this.findById(id);
    if (!user) {
      return null;
    }

    user.isActive = !user.isActive;
    user.updatedAt = new Date();

    // Remove password hash before returning
    const { passwordHash, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }
}

// Initialize default users
UserService.initializeDefaultUsers().catch(console.error);
