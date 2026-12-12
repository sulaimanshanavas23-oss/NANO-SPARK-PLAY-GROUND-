import type { Metadata } from "next";
import { Suspense } from "react";
import { Loader2 } from "lucide-react";
import { ResetPasswordForm } from "@/components/admin/reset-password-form";

export const metadata: Metadata = {
  title: "Reset Admin Password",
  description: "Choose a new password for the Nano Spark admin console.",
  robots: { index: false, follow: false },
};

export default function AdminResetPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#fbfaf7]">
          <Loader2 className="h-6 w-6 animate-spin text-spark-dark" />
        </div>
      }
    >
      <ResetPasswordForm />
    </Suspense>
  );
}
