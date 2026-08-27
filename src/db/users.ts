import { db } from './index.ts';
import { users } from './schema.ts';
import { eq } from 'drizzle-orm';

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;

export async function getOrCreateUser(uid: string, email: string, username?: string, avatar?: string) {
  try {
    const values: NewUser = {
      uid,
      email,
      username: username || email.split('@')[0],
      avatar: avatar || '',
    };

    const result = await db.insert(users)
      .values(values)
      .onConflictDoUpdate({
        target: users.uid,
        set: {
          email,
          username: username || undefined,
          avatar: avatar || undefined,
          updatedAt: new Date(),
        },
      })
      .returning();

    return result[0];
  } catch (error) {
    console.error("Database query failed in getOrCreateUser:", error);
    throw new Error("Database query failed. Please try again later.", { cause: error });
  }
}

export async function getUserByUid(uid: string) {
  try {
    const result = await db.select().from(users).where(eq(users.uid, uid));
    return result[0] || null;
  } catch (error) {
    console.error("Database query failed in getUserByUid:", error);
    throw new Error("Database query failed. Please try again later.", { cause: error });
  }
}

export async function updateUserData(uid: string, data: Partial<NewUser>) {
  try {
    const result = await db.update(users)
      .set({
        ...data,
        updatedAt: new Date(),
      })
      .where(eq(users.uid, uid))
      .returning();

    return result[0] || null;
  } catch (error) {
    console.error("Database query failed in updateUserData:", error);
    throw new Error("Database query failed. Please try again later.", { cause: error });
  }
}
