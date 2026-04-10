"use server";

import prisma from "@/app/db/index";
import { touchUser } from "./user";

interface GistInput {
  gistId?: string;
  title: string;
  code: string;
  language?: string;
  userId: string;
  visibility?: string;
}

// ─── Create ──────────────────────────────────────────────────────────────────
export async function createGist({ title, code, language, userId }: GistInput) {
  try {
    const gist = await prisma.gist.create({
      data: {
        title,
        code,
        language: language || "javascript",
        userId,
        visibility: "PUBLIC",
      },
    });

    // keep lastActiveAt fresh
    await touchUser(userId);

    return { success: true, message: "CoShare created!", gist };
  } catch (err) {
    console.error("createGist error:", err);
    return { success: false, error: "Something went wrong. Please try again." };
  }
}

// ─── Update ──────────────────────────────────────────────────────────────────
export async function updateGist({ gistId, title, code, language, userId }: GistInput) {
  try {
    const updated = await prisma.gist.update({
      where: { id: gistId },
      data: { title, code, language, userId, visibility: "PUBLIC" },
    });

    await touchUser(userId);

    return { success: true, message: "CoShare updated", gist: updated };
  } catch (err) {
    return { success: false, error: "Something went wrong. Please try again." };
  }
}

// ─── Delete ──────────────────────────────────────────────────────────────────
export async function deleteGist({ gistId }: { gistId: string }) {
  try {
    await prisma.gist.delete({ where: { id: gistId } });
    return { success: true, message: "CoShare deleted" };
  } catch (err) {
    return { success: false, message: "Something went wrong. Please try again." };
  }
}

// ─── Get Single ──────────────────────────────────────────────────────────────
export async function getSingleGist({ gistId }: { gistId: string }) {
  try {
    const gist = await prisma.gist.findFirst({
      where: { id: gistId },
      include: { user: { select: { username: true } } },
    });

    if (!gist) return { success: false, status: 404, error: "CoShare not found" };

    return { success: true, message: "Gist fetched", gist };
  } catch (err) {
    return { success: false, error: "Something went wrong. Please try again." };
  }
}

// ─── Get All Public ──────────────────────────────────────────────────────────
export async function getAllGist() {
  try {
    const gists = await prisma.gist.findMany({
      where: { visibility: "PUBLIC" },
      orderBy: { updatedAt: "desc" },
      include: { user: { select: { username: true } } },
    });

    return { success: true, message: "All CoShares fetched", gists };
  } catch (err) {
    return { success: false, error: "Something went wrong. Please try again." };
  }
}

// ─── Get Gists for a specific user ───────────────────────────────────────────
export async function getUserGists({ userId }: { userId: string }) {
  try {
    const gists = await prisma.gist.findMany({
      where: { userId },
      orderBy: { updatedAt: "desc" },
    });

    return { success: true, gists };
  } catch (err) {
    return { success: false, error: "Something went wrong. Please try again." };
  }
}
