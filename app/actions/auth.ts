"use server";

import { redirect } from "next/navigation";
import { createHRSession, destroyHRSession, isValidDemoLogin } from "@/lib/auth";

export type LoginState = {
  error?: string;
};

function safeNextPath(value: FormDataEntryValue | null): string {
  const raw = typeof value === "string" ? value : "/";
  if (!raw.startsWith("/") || raw.startsWith("//")) return "/";
  return raw;
}

export async function loginAction(
  _previousState: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");
  const next = safeNextPath(formData.get("next"));

  if (!email.trim() || !password) {
    return { error: "Enter both your email address and password." };
  }

  if (!isValidDemoLogin(email, password)) {
    return {
      error: "Those credentials don't match. Use the demo HR credentials shown below.",
    };
  }

  await createHRSession();
  redirect(next);
}

export async function logoutAction(): Promise<void> {
  await destroyHRSession();
  redirect("/login");
}
