import { prisma } from "@/lib/prisma";

export interface UploadUserRecord {
  id: string;
  passwordHash: string | null;
}

export interface ProfileMergeRecord {
  location: string | null;
  targetRoles: string | null;
  preferences: string | null;
}

export interface UpsertResumeProfileInput {
  resumeText: string;
  resumeFileName: string;
  resumeMimeType: string;
  phone?: string;
  location: string;
  targetRoles: string;
  preferences: string;
  summary?: string;
  atsScore?: number;
  atsBreakdown?: string;
  recommendations?: string;
  skills?: string;
  experience?: string;
  education?: string;
}

export interface UploadedProfileSummary {
  id: string;
  phone: string | null;
  location: string | null;
  summary: string | null;
  skills: string | null;
  experience: string | null;
  education: string | null;
  resumeFileName: string | null;
  atsScore: number | null;
}

export interface AtsAnalysisUpdateInput {
  overallScore: number;
  atsBreakdown: string;
  recommendations: string;
}

export async function findUserByEmailForUpload(
  email: string
): Promise<UploadUserRecord | null> {
  return prisma.user.findUnique({
    where: { email },
    select: { id: true, passwordHash: true },
  });
}

export async function createOnboardingUser(
  email: string,
  name: string | null
): Promise<{ id: string }> {
  return prisma.user.create({
    data: {
      email,
      name,
      passwordHash: null,
    },
    select: { id: true },
  });
}

export async function getProfileForPreferenceMerge(
  userId: string
): Promise<ProfileMergeRecord | null> {
  return prisma.profile.findUnique({
    where: { userId },
    select: {
      location: true,
      targetRoles: true,
      preferences: true,
    },
  });
}

export async function upsertResumeProfile(
  userId: string,
  data: UpsertResumeProfileInput
): Promise<UploadedProfileSummary> {
  return prisma.profile.upsert({
    where: { userId },
    create: {
      userId,
      resumeText: data.resumeText,
      resumeFileName: data.resumeFileName,
      resumeMimeType: data.resumeMimeType,
      resumeData: data.resumeText,
      phone: data.phone,
      location: data.location,
      targetRoles: data.targetRoles,
      preferences: data.preferences,
      summary: data.summary,
      atsScore: data.atsScore,
      atsBreakdown: data.atsBreakdown,
      recommendations: data.recommendations,
      skills: data.skills,
      experience: data.experience,
      education: data.education,
    },
    update: {
      resumeText: data.resumeText,
      resumeFileName: data.resumeFileName,
      resumeMimeType: data.resumeMimeType,
      resumeData: data.resumeText,
      phone: data.phone,
      location: data.location,
      targetRoles: data.targetRoles,
      preferences: data.preferences,
      summary: data.summary,
      atsScore: data.atsScore,
      atsBreakdown: data.atsBreakdown,
      recommendations: data.recommendations,
      skills: data.skills,
      experience: data.experience,
      education: data.education,
    },
    select: {
      id: true,
      phone: true,
      location: true,
      summary: true,
      skills: true,
      experience: true,
      education: true,
      resumeFileName: true,
      atsScore: true,
    },
  });
}

export async function updateUserNameIfPresent(
  userId: string,
  name: string
): Promise<void> {
  await prisma.user.update({
    where: { id: userId },
    data: { name },
    select: { id: true },
  });
}

export async function getUserSummary(
  userId: string
): Promise<{ id: string; email: string; name: string | null } | null> {
  return prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, email: true, name: true },
  });
}

export async function getResumeTextForAnalysis(
  userId: string
): Promise<{ id: string; resumeText: string | null } | null> {
  return prisma.profile.findUnique({
    where: { userId },
    select: { id: true, resumeText: true },
  });
}

export async function updateProfileAtsAnalysis(
  userId: string,
  input: AtsAnalysisUpdateInput
): Promise<void> {
  await prisma.profile.update({
    where: { userId },
    data: {
      atsScore: input.overallScore,
      atsBreakdown: input.atsBreakdown,
      recommendations: input.recommendations,
    },
    select: { id: true },
  });
}

export async function logResumeActivity(
  userId: string,
  action: string,
  details: string
): Promise<void> {
  await prisma.activityLog.create({
    data: {
      userId,
      action,
      details,
    },
    select: { id: true },
  });
}
