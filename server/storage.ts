import { 
  users, 
  greetingKeys, 
  greetingViews,
  type User, 
  type InsertUser,
  type GreetingKey,
  type InsertGreetingKey,
  type UpdateGreetingKey,
  type InsertGreetingView 
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, sql, and } from "drizzle-orm";
import session from "express-session";
import connectPg from "connect-pg-simple";
import { pool } from "./db";

const PostgresSessionStore = connectPg(session);

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  getGreetingKey(id: string): Promise<GreetingKey | undefined>;
  getGreetingKeyByCode(code: string): Promise<GreetingKey | undefined>;
  createGreetingKey(key: InsertGreetingKey): Promise<GreetingKey>;
  updateGreetingKey(key: UpdateGreetingKey): Promise<GreetingKey>;
  deleteGreetingKey(id: string): Promise<void>;
  getGreetingKeysByUser(userId: string, limit?: number): Promise<GreetingKey[]>;
  
  recordView(view: InsertGreetingView): Promise<void>;
  incrementViewCount(keyId: string): Promise<void>;
  incrementScanCount(keyId: string): Promise<void>;
  
  getStatistics(userId?: string): Promise<{
    totalKeys: number;
    totalViews: number;
    totalScans: number;
    totalSongsPlayed: number;
  }>;
  
  sessionStore: any;
}

export class DatabaseStorage implements IStorage {
  sessionStore: any;

  constructor() {
    this.sessionStore = new PostgresSessionStore({ 
      pool, 
      createTableIfMissing: true 
    });
  }

  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    return user;
  }

  async getGreetingKey(id: string): Promise<GreetingKey | undefined> {
    const [key] = await db.select().from(greetingKeys).where(eq(greetingKeys.id, id));
    return key || undefined;
  }

  async getGreetingKeyByCode(code: string): Promise<GreetingKey | undefined> {
    const [key] = await db.select().from(greetingKeys).where(
      and(
        eq(greetingKeys.code, code),
        eq(greetingKeys.isActive, true)
      )
    );
    return key || undefined;
  }

  async createGreetingKey(insertKey: InsertGreetingKey): Promise<GreetingKey> {
    // Generate unique 9-character code
    const code = this.generateKeyCode();
    
    const [key] = await db
      .insert(greetingKeys)
      .values({
        ...insertKey,
        code,
        updatedAt: sql`now()`,
      })
      .returning();
    return key;
  }

  async updateGreetingKey(updateKey: UpdateGreetingKey): Promise<GreetingKey> {
    const { id, ...updateData } = updateKey;
    const [key] = await db
      .update(greetingKeys)
      .set({
        ...updateData,
        updatedAt: sql`now()`,
      })
      .where(eq(greetingKeys.id, id))
      .returning();
    return key;
  }

  async deleteGreetingKey(id: string): Promise<void> {
    await db.delete(greetingKeys).where(eq(greetingKeys.id, id));
  }

  async getGreetingKeysByUser(userId: string, limit: number = 50): Promise<GreetingKey[]> {
    return await db
      .select()
      .from(greetingKeys)
      .where(eq(greetingKeys.createdBy, userId))
      .orderBy(desc(greetingKeys.createdAt))
      .limit(limit);
  }

  async recordView(view: InsertGreetingView): Promise<void> {
    await db.insert(greetingViews).values(view);
  }

  async incrementViewCount(keyId: string): Promise<void> {
    await db
      .update(greetingKeys)
      .set({
        viewCount: sql`${greetingKeys.viewCount} + 1`,
        updatedAt: sql`now()`,
      })
      .where(eq(greetingKeys.id, keyId));
  }

  async incrementScanCount(keyId: string): Promise<void> {
    await db
      .update(greetingKeys)
      .set({
        scanCount: sql`${greetingKeys.scanCount} + 1`,
        updatedAt: sql`now()`,
      })
      .where(eq(greetingKeys.id, keyId));
  }

  async getStatistics(userId?: string): Promise<{
    totalKeys: number;
    totalViews: number;
    totalScans: number;
    totalSongsPlayed: number;
  }> {
    const whereClause = userId ? eq(greetingKeys.createdBy, userId) : undefined;
    
    const [stats] = await db
      .select({
        totalKeys: sql<number>`count(*)::int`,
        totalViews: sql<number>`sum(${greetingKeys.viewCount})::int`,
        totalScans: sql<number>`sum(${greetingKeys.scanCount})::int`,
        totalSongsPlayed: sql<number>`sum(case when ${greetingKeys.musicFileName} is not null then ${greetingKeys.viewCount} else 0 end)::int`,
      })
      .from(greetingKeys)
      .where(whereClause);

    return {
      totalKeys: stats.totalKeys || 0,
      totalViews: stats.totalViews || 0,
      totalScans: stats.totalScans || 0,
      totalSongsPlayed: stats.totalSongsPlayed || 0,
    };
  }

  private generateKeyCode(): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let result = '';
    for (let i = 0; i < 4; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    result += '-';
    for (let i = 0; i < 4; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  }
}

export const storage = new DatabaseStorage();
