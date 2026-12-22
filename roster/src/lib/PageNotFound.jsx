import { useQuery } from "@tanstack/react-query";
import { useLocation } from "react-router-dom";
import { base44 } from "@/api/base44Client";

export default function PageNotFound() {
  const location = useLocation();
  const pageName = location.pathname.substring(1);

  const { data: user } = useQuery({
    queryKey: ["user"],
    queryFn: async () => {
      try {
        return await base44.auth.me();
      } catch {
        return null;
      }
    },
  });

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-slate-50">
      <div className="max-w-md w-full text-center space-y-6">
        <div className="space-y-2">
          <h1 className="text-7xl font-light text-slate-300">404</h1>
          <div className="h-0.5 w-16 bg-slate-200 mx-auto" />
        </div>
        <div className="space-y-3">
          <h2 className="text-2xl font-medium text-slate-800">Page Not Found</h2>
          <p className="text-slate-600 leading-relaxed">
            The page <span className="font-medium text-slate-700">&quot;{pageName}&quot;</span>{" "}
            could not be found in this application.
          </p>
        </div>
        {user?.role === "admin" && (
          <div className="p-4 bg-slate-100 rounded-lg border border-slate-200 text-left space-y-1">
            <p className="text-sm font-medium text-slate-700">Admin Note</p>
            <p className="text-sm text-slate-600 leading-relaxed">
              This could mean that the AI hasn&apos;t implemented this page yet. Ask it to implement
              it in the chat.
            </p>
          </div>
        )}
        <button
          type="button"
          onClick={() => {
            window.location.href = "/";
          }}
          className="inline-flex items-center px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
        >
          Go Home
        </button>
      </div>
    </div>
  );
}
