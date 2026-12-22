import { useState } from "react";
import { Link } from "react-router-dom";
import { Lock, LogIn, Mail } from "lucide-react";
import { base44 } from "@/api/base44Client";
import {
  AuthError,
  AuthField,
  authLinkClass,
  AuthSubmit,
  GoogleSignIn,
} from "@/components/AuthFields";
import AuthLayout from "@/components/AuthLayout";
import { safeReturnTo } from "@/lib/authReturnTo";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const returnTo = safeReturnTo();
  const registerUrl =
    "/register" + (returnTo !== "/" ? `?returnTo=${encodeURIComponent(returnTo)}` : "");

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      await base44.auth.loginViaEmailPassword(email, password);
      window.location.href = returnTo;
    } catch (err) {
      setError(err.message || "Invalid email or password");
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      icon={LogIn}
      title="Welcome back"
      subtitle="Log in to your account"
      footer={
        <>
          Don&apos;t have an account?{" "}
          <Link to={registerUrl} className={authLinkClass}>
            Create one
          </Link>
        </>
      }
    >
      <GoogleSignIn onClick={() => base44.auth.loginWithProvider("google", returnTo)} />
      <AuthError>{error}</AuthError>
      <form onSubmit={handleSubmit} className="space-y-4">
        <AuthField
          id="email"
          label="Email"
          icon={Mail}
          type="email"
          autoComplete="email"
          autoFocus
          placeholder="you@example.com"
          value={email}
          onChange={setEmail}
        />
        <AuthField
          id="password"
          label="Password"
          icon={Lock}
          type="password"
          autoComplete="current-password"
          placeholder="••••••••"
          value={password}
          onChange={setPassword}
          action={
            <Link to="/forgot-password" className={`text-xs ${authLinkClass}`}>
              Forgot password?
            </Link>
          }
        />
        <AuthSubmit loading={loading} label="Log in" loadingLabel="Logging in..." />
      </form>
    </AuthLayout>
  );
}
