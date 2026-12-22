import { useState } from "react";
import { Link } from "react-router-dom";
import { Lock, Mail, UserPlus } from "lucide-react";
import { base44 } from "@/api/base44Client";
import {
  AuthError,
  AuthField,
  authLinkClass,
  AuthSubmit,
  GoogleSignIn,
} from "@/components/AuthFields";
import AuthLayout from "@/components/AuthLayout";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { useToast } from "@/hooks/use-toast";
import { safeReturnTo } from "@/lib/authReturnTo";

const OTP_LENGTH = 6;

export default function Register() {
  const { toast } = useToast();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [showOtp, setShowOtp] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const returnTo = safeReturnTo();
  const loginUrl =
    "/login" + (returnTo !== "/" ? `?returnTo=${encodeURIComponent(returnTo)}` : "");

  const handleRegister = async (event) => {
    event.preventDefault();
    setError("");
    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }
    setLoading(true);
    try {
      await base44.auth.register({ email, password });
      setShowOtp(true);
    } catch (err) {
      setError(err.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (event) => {
    event.preventDefault();
    if (otpCode.length < OTP_LENGTH) return;
    setError("");
    setLoading(true);
    try {
      const result = await base44.auth.verifyOtp({ email, otpCode });
      if (result?.access_token) base44.auth.setToken(result.access_token);
      window.location.href = safeReturnTo();
    } catch (err) {
      setError(err.message || "Invalid verification code");
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setError("");
    try {
      await base44.auth.resendOtp(email);
      toast({ title: "Code sent", description: "Check your email for the new code." });
    } catch (err) {
      setError(err.message || "Failed to resend code");
    }
  };

  if (showOtp) {
    return (
      <AuthLayout icon={Mail} title="Verify your email" subtitle={`We sent a code to ${email}`}>
        <AuthError>{error}</AuthError>
        <form onSubmit={handleVerify}>
          <div className="flex justify-center mb-6">
            <InputOTP
              maxLength={OTP_LENGTH}
              value={otpCode}
              onChange={setOtpCode}
              autoFocus
              autoComplete="one-time-code"
              aria-label="Verification code"
            >
              <InputOTPGroup>
                {Array.from({ length: OTP_LENGTH }, (_, index) => (
                  <InputOTPSlot key={index} index={index} />
                ))}
              </InputOTPGroup>
            </InputOTP>
          </div>
          <AuthSubmit
            loading={loading}
            disabled={otpCode.length < OTP_LENGTH}
            label="Verify"
            loadingLabel="Verifying..."
          />
        </form>
        <p className="text-center text-sm text-muted-foreground mt-4">
          Didn&apos;t receive the code?{" "}
          <button type="button" onClick={handleResend} className={authLinkClass}>
            Resend
          </button>
        </p>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      icon={UserPlus}
      title="Create your account"
      subtitle="Sign up to get started"
      footer={
        <>
          Already have an account?{" "}
          <Link to={loginUrl} className={authLinkClass}>
            Log in
          </Link>
        </>
      }
    >
      <GoogleSignIn onClick={() => base44.auth.loginWithProvider("google", safeReturnTo())} />
      <AuthError>{error}</AuthError>
      <form onSubmit={handleRegister} className="space-y-4">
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
          autoComplete="new-password"
          placeholder="••••••••"
          value={password}
          onChange={setPassword}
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
        <AuthSubmit loading={loading} label="Create account" loadingLabel="Creating account..." />
      </form>
    </AuthLayout>
  );
}
