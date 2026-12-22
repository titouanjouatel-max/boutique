import { useEffect } from "react";
import { QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter as Router, Navigate, Route, Routes } from "react-router-dom";
import AppLayout from "@/components/app/AppLayout";
import AutoTranslate from "@/components/app/AutoTranslate";
import ProtectedRoute from "@/components/ProtectedRoute";
import ScrollToTop from "@/components/ScrollToTop";
import UserNotRegisteredError from "@/components/UserNotRegisteredError";
import { Toaster } from "@/components/ui/toaster";
import { AuthProvider, useAuth } from "@/lib/AuthContext";
import { CAMPAIGNS_ENABLED, FEEDBACK_REVIEW_ENABLED } from "@/lib/features";
import PageNotFound from "@/lib/PageNotFound";
import { queryClientInstance } from "@/lib/query-client";
import ForgotPassword from "@/pages/ForgotPassword";
import Home from "@/pages/Home";
import Join from "@/pages/Join";
import Login from "@/pages/Login";
import Register from "@/pages/Register";
import ResetPassword from "@/pages/ResetPassword";
import CampaignDetail from "@/pages/app/CampaignDetail";
import Comptes from "@/pages/app/Comptes";
import Equipe from "@/pages/app/Equipe";
import Feedback from "@/pages/app/Feedback";
import MonCompte from "@/pages/app/MonCompte";
import Recrutement from "@/pages/app/Recrutement";

function LoginRedirect({ navigateToLogin }) {
  useEffect(() => {
    navigateToLogin();
  }, []);
  return null;
}

function AuthenticatedApp() {
  const { isLoadingAuth, isLoadingPublicSettings, authError, navigateToLogin } = useAuth();

  if (isLoadingPublicSettings || isLoadingAuth) {
    return (
      <div className="fixed inset-0 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-slate-200 border-t-slate-800 rounded-full animate-spin" />
      </div>
    );
  }

  if (authError?.type === "user_not_registered") return <UserNotRegisteredError />;
  if (authError?.type === "auth_required") {
    return <LoginRedirect navigateToLogin={navigateToLogin} />;
  }

  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route path="/join" element={<Join />} />
      <Route
        element={<ProtectedRoute unauthenticatedElement={<Navigate to="/login" replace />} />}
      >
        <Route path="/app" element={<AppLayout />}>
          <Route index element={<Navigate to="/app/recrutement" replace />} />
          <Route path="recrutement" element={<Recrutement />} />
          {CAMPAIGNS_ENABLED && <Route path="recrutement/:id" element={<CampaignDetail />} />}
          <Route path="comptes" element={<Comptes />} />
          <Route path="equipe" element={<Equipe />} />
          <Route path="mon-compte" element={<MonCompte />} />
          {FEEDBACK_REVIEW_ENABLED && <Route path="feedback" element={<Feedback />} />}
        </Route>
      </Route>
      <Route path="*" element={<PageNotFound />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <QueryClientProvider client={queryClientInstance}>
        <Router>
          <ScrollToTop />
          <AutoTranslate />
          <AuthenticatedApp />
        </Router>
        <Toaster />
      </QueryClientProvider>
    </AuthProvider>
  );
}
