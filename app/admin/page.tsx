import type { Metadata } from "next";
import { AdminLoginExperience } from "@/components/admin/admin-login-experience";
import { isMockLoginEnabled } from "@/src/lib/auth/mock-session";

export const metadata: Metadata = {
  title: "Admin Login",
  description:
    "Sign in to the Nano Spark admin console to manage the Twenty-two interactive laboratories, live quizzes and the learning campus.",
};

export default function AdminPage() {
  return (
    <AdminLoginExperience mockMode={isMockLoginEnabled()} />
  );
}
