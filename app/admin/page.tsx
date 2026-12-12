import type { Metadata } from "next";
import { AdminLoginExperience } from "@/components/admin/admin-login-experience";

export const metadata: Metadata = {
  title: "Admin Login",
  description:
    "Sign in to the Nano Spark admin console to manage the thirteen interactive laboratories, live quizzes and the learning campus.",
};

export default function AdminPage() {
  return (
    <AdminLoginExperience
      mockMode={process.env.ADMIN_MOCK_LOGIN === "true"}
    />
  );
}
