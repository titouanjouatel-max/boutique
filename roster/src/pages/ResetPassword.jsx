import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { AlertTriangle, Lock } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { AuthError, AuthField, authLinkClass, AuthSubmit } from "@/components/AuthFields";
import AuthLayout from "@/components/AuthLayout";

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const resetToken = searchParams.get("token");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    if (newPassword !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }
    setLoading(true);
    try {
      await base44.auth.resetPassword({ resetToken, newPassword });
      window.location.href = "/login";
    } catch (err) {
      setError(err.message || "Failed to reset password");
      setLoading(false);
    }
  };

  if (!resetToken) {
    return (
      <AuthLayout
        icon={AlertTriangle}
        title="Invalid reset link"
        subtitle="This password reset link is missing or invalid"
        footer={
          <Link to="/forgot-password" className={authLinkClass}>
            Request a new link
          </Link>
        }
      >
        <p className="text-sm text-muted-foreground text-center">
          The link you used appears to be incomplete. Please request a new password reset email.
        </p>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout icon={Lock} title="New password" subtitle="Enter your new password below">
      <AuthError>{error}</AuthError>
      <form onSubmit={handleSubmit} className="space-y-4">
        <AuthField
          id="new-password"
          label="New Password"
          icon={Lock}
          type="password"
          autoComplete="new-password"
          autoFocus
          placeholder="••••••••"
          value={newPassword}
          onChange={setNewPassword}
        />
        <AuthField
          id="confirm-password"
          label="Confirm Password"
          icon={Lock}
          type="password"
          autoComplete="new-password"
          placeholder="••••••••"
          value={confirmPassword}
          onChange={setConfirmPassword}
        />
        <AuthSubmit loading={loading} label="Reset password" loadingLabel="Resetting..." />
      </form>
    </AuthLayout>
  );
}
