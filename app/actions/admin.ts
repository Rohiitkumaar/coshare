"use server";

import prisma from "@/app/db/index";

// ─── Dashboard Stats ──────────────────────────────────────────────────────────
export async function getAdminStats() {
  try {
    const [totalUsers, totalGists, recentGists] = await Promise.all([
      prisma.user.count(),
      prisma.gist.count(),
      prisma.gist.findMany({
        orderBy: { createdAt: "desc" },
        take: 5,
        include: { user: { select: { username: true } } },
      }),
    ]);

    return { success: true, totalUsers, totalGists, recentGists };
  } catch (err) {
    return { success: false, error: "Failed to fetch stats" };
  }
}

// ─── All Users with gist counts & last active ────────────────────────────────
export async function getAllUsersAdmin() {
  try {
    const users = await prisma.user.findMany({
      orderBy: { lastActiveAt: "desc" },
      select: {
        id: true,
        username: true,
        createdAt: true,
        lastActiveAt: true,
        lastLoginAt: true,
        _count: { select: { gists: true } },
      },
    });

    return { success: true, users };
  } catch (err) {
    return { success: false, error: "Failed to fetch users" };
  }
}

// ─── All Gists with owner info ────────────────────────────────────────────────
export async function getAllGistsAdmin() {
  try {
    const gists = await prisma.gist.findMany({
      orderBy: { createdAt: "desc" },
      include: { user: { select: { username: true } } },
    });

    return { success: true, gists };
  } catch (err) {
    return { success: false, error: "Failed to fetch gists" };
  }
}
