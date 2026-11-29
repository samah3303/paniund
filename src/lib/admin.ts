import type { Session } from "next-auth";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export interface AdminUserRecord {
  id: string;
  email: string | null;
  name: string | null;
  role: string;
}

export interface AdminSession {
  session: Session;
  user: AdminUserRecord;
}

export async function getAdminSession(): Promise<AdminSession | null> {
  const session = await getServerSession(authOptions);
  if (!session?.user) return null;

  const userId = session.user.id;
  const userEmail = session.user.email;
  if (!userId && !userEmail) return null;

  const whereConditions: Array<{ id?: string; email?: string }> = [];
  if (userId) whereConditions.push({ id: userId });
  if (userEmail) whereConditions.push({ email: userEmail });

  const dbUser = await prisma.user.findFirst({
    where: {
      OR: whereConditions,
    },
    select: { id: true, email: true, name: true, role: true },
  });

  if (!dbUser || dbUser.role !== "admin") {
    return null;
  }

  return { session, user: dbUser };
}
