import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Mail } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { AuthField, authLinkClass, AuthSubmit } from "@/components/AuthFields";
import AuthLayout from "@/components/AuthLayout";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    try {
      await base44.auth.resetPasswordRequest(email);
    } catch {
      // Ignorée : ne pas révéler si un compte existe pour cet email.
    } finally {
      setLoading(false);
      setSent(true);
    }
  };

  return (
    <AuthLayout
      icon={Mail}
      title="Reset password"
      subtitle="We'll send you a link to reset it"
      footer={
        <Link to="/login" className={`inline-flex items-center gap-1 ${authLinkClass}`}>
          <ArrowLeft className="w-4 h-4" />
          Back to log in
        </Link>
      }
    >
      {sent ? (
        <p className="text-sm text-muted-foreground text-center">
          If an account exists with that email, you&apos;ll receive a password reset link shortly.
        </p>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <AuthField
            id="email"
            label="Email address"
            icon={Mail}
            type="email"
            autoComplete="email"
            autoFocus
            placeholder="you@example.com"
            value={email}
            onChange={setEmail}
          />
          <AuthSubmit loading={loading} label="Send reset link" loadingLabel="Sending..." />
        </form>
      )}
    </AuthLayout>
  );
}
