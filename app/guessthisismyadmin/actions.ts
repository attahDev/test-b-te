"use server";

import { revalidatePath } from "next/cache";
import { tooManyAttempts } from "../lib/guard";
import { endSession, isAdmin, passwordMatches, startSession } from "../lib/auth";
import { deleteMessage, deleteSubscriber, setRead } from "../lib/db";

export async function login(_: string, formData: FormData) {
  if (await tooManyAttempts("login", 6, 900)) return "Too many attempts. Try again in a few minutes.";
  const ok = passwordMatches(String(formData.get("password") ?? ""));
  if (!ok) {
    await new Promise((r) => setTimeout(r, 800));
    return "Incorrect password.";
  }
  await startSession();
  revalidatePath("/guessthisismyadmin");
  return "";
}

export async function logout() {
  await endSession();
  revalidatePath("/guessthisismyadmin");
}

export async function toggleRead(formData: FormData) {
  if (!(await isAdmin())) return;
  await setRead(Number(formData.get("id")), formData.get("read") === "true");
  revalidatePath("/guessthisismyadmin", "layout");
}

export async function remove(formData: FormData) {
  if (!(await isAdmin())) return;
  await deleteMessage(Number(formData.get("id")));
  revalidatePath("/guessthisismyadmin", "layout");
}

export async function removeSubscriber(formData: FormData) {
  if (!(await isAdmin())) return;
  await deleteSubscriber(Number(formData.get("id")));
  revalidatePath("/guessthisismyadmin/subscribers");
}
