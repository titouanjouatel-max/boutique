import { useEffect, useState } from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
import { AtSign, LogOut, Menu, MessageSquare, Settings, Users, UsersRound } from "lucide-react";
import { base44 } from "@/api/base44Client";
import Logo from "@/components/Logo";
import FeedbackWidget from "@/components/app/FeedbackWidget";
import ThemeToggle from "@/components/app/ThemeToggle";
import { Button } from "@/components/ui/button";
import { FEEDBACK_REVIEW_ENABLED } from "@/lib/features";
import { getUserPlan, PLAN_LABELS } from "@/lib/plans";
import { displayName, isTeamAdmin } from "@/lib/team";
import { cn } from "@/lib/utils";

const NAV = [
  { label: "Recrutement", to: "/app/recrutement", icon: Users },
  { label: "Comptes", to: "/app/comptes", icon: AtSign },
  ...(FEEDBACK_REVIEW_ENABLED
    ? [{ label: "Retours", to: "/app/feedback", icon: MessageSquare, adminOnly: true }]
    : []),
];

export default function AppLayout() {
  const location = useLocation();
  const [user, setUser] = useState(null);
  const [members, setMembers] = useState([]);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const load = async () => {
      // Sans team_id, l'utilisateur est propriétaire de sa propre équipe (voir lib/team).
      setUser(await base44.auth.me());
      const res = await base44.functions.invoke("listTeamMembers", {});
      setMembers(res.data?.members || []);
    };
    load().catch((error) => console.error("Chargement de l'espace impossible :", error));
  }, []);

  const logout = () => base44.auth.logout("/");

  return (
    <div className="app-theme min-h-screen flex bg-background text-foreground font-body">
      <aside
        className={cn(
          "border-r bg-sidebar hidden md:flex flex-col transition-all",
          open ? "w-60" : "w-16"
        )}
      >
        <div
          className={cn(
            "px-3 border-b font-heading font-semibold flex items-center gap-2",
            open ? "h-14" : "flex-col py-3"
          )}
        >
          {!open && <Logo />}
          <button
            type="button"
            aria-label="Menu"
            aria-expanded={open}
            onClick={() => setOpen((value) => !value)}
            className="w-10 h-10 shrink-0 rounded-md hover:bg-sidebar-accent/60 flex items-center justify-center"
          >
            <Menu className="w-5 h-5" />
          </button>
          {open && (
            <>
              <Logo className="w-7 h-7" />
              <span>Roster</span>
            </>
          )}
        </div>

        <nav className="flex-1 p-3 space-y-1">
          {NAV.filter((item) => !item.adminOnly || isTeamAdmin(user)).map(
            ({ label, to, icon: Icon }) => (
              <Link
                key={to}
                to={to}
                title={label}
                className={cn(
                  "flex items-center gap-2 px-3 py-2 rounded-md text-sm",
                  !open && "justify-center",
                  location.pathname.startsWith(to)
                    ? "bg-sidebar-accent text-sidebar-accent-foreground font-medium"
                    : "text-sidebar-foreground hover:bg-sidebar-accent/60"
                )}
              >
                <Icon className="w-4 h-4 shrink-0" />
                {open && <span className="truncate">{label}</span>}
              </Link>
            )
          )}
        </nav>

        <div className="p-3 border-t space-y-2">
          {open && (
            <div className="text-xs text-muted-foreground truncate">
              {displayName(user)} · {PLAN_LABELS[getUserPlan(user)]}
            </div>
          )}
          <div className={cn("flex gap-1", !open && "flex-col items-center")}>
            {open ? (
              <Button
                variant="ghost"
                size="sm"
                className="flex-1 justify-start"
                onClick={logout}
              >
                <LogOut className="w-4 h-4" />
                Déconnexion
              </Button>
            ) : (
              <Button variant="ghost" size="icon" title="Déconnexion" onClick={logout}>
                <LogOut className="w-4 h-4" />
              </Button>
            )}
            <ThemeToggle />
            <Button asChild variant="ghost" size="icon" title="Équipe">
              <Link to="/app/equipe">
                <UsersRound className="w-4 h-4" />
              </Link>
            </Button>
            <Button asChild variant="ghost" size="icon" title="Mon compte">
              <Link to="/app/mon-compte">
                <Settings className="w-4 h-4" />
              </Link>
            </Button>
          </div>
        </div>
      </aside>

      <main className="flex-1 min-w-0">
        <Outlet context={{ user, members }} />
      </main>
      <FeedbackWidget user={user} />
    </div>
  );
}
