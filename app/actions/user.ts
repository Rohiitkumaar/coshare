"use server";

import bcrypt from "bcryptjs";
import prisma from "@/app/db/index";

interface CredentialsType {
  username: string;
  pin: string; // raw 4-digit PIN
}

// ─── Sign Up ────────────────────────────────────────────────────────────────
export async function signup({ username, pin }: CredentialsType) {
  try {
    // Validate PIN: must be exactly 4 digits
    if (!/^\d{4}$/.test(pin)) {
      return { success: false, message: "PIN must be exactly 4 digits." };
    }

    const existing = await prisma.user.findFirst({ where: { username } });
    if (existing) {
      return { success: false, message: "Username already taken. Try another." };
    }

    const salt = bcrypt.genSaltSync(10);
    const hashedPin = bcrypt.hashSync(pin, salt);

    const user = await prisma.user.create({
      data: { username, pin: hashedPin },
    });

    return { success: true, message: "Account created!", userId: user.id, username: user.username };
  } catch (err) {
    console.error("signup error:", err);
    return { success: false, message: "Something went wrong. Please try again." };
  }
}

// ─── Sign In ─────────────────────────────────────────────────────────────────
export async function signin({ username, pin }: CredentialsType) {
  try {
    const user = await prisma.user.findFirst({ where: { username } });

    if (!user) {
      return { success: false, message: "Username not found." };
    }

    const pinMatch = bcrypt.compareSync(pin, user.pin);
    if (!pinMatch) {
      return { success: false, message: "Wrong PIN. Try again." };
    }

    // Update lastActiveAt on every login
    await prisma.user.update({
      where: { id: user.id },
      data: {
        lastLoginAt: new Date(),
        lastActiveAt: new Date()
      },
    });

    return { success: true, message: "Welcome back!", userId: user.id, username: user.username };
  } catch (err) {
    console.error("signin error:", err);
    return { success: false, message: "Something went wrong. Please try again." };
  }
}

// ─── Check username availability ─────────────────────────────────────────────
export async function checkUsername(username: string) {
  try {
    const user = await prisma.user.findFirst({ where: { username } });
    return { exists: !!user };
  } catch (err) {
    return { exists: false };
  }
}

// ─── Update lastActiveAt (call on gist creation) ─────────────────────────────
export async function touchUser(userId: string) {
  try {
    await prisma.user.update({
      where: { id: userId },
      data: { lastActiveAt: new Date() },
    });
  } catch (_) {}
}
