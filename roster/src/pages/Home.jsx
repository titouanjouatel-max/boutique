import { Link } from "react-router-dom";
import Logo from "@/components/Logo";
import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="h-16 border-b flex items-center justify-between px-6">
        <span className="flex items-center gap-2 font-heading font-semibold">
          <Logo />
          Roster
        </span>
        <div className="flex items-center gap-2">
          <Button asChild size="sm" variant="ghost">
            <Link to="/login">Connexion</Link>
          </Button>
          <Button asChild size="sm">
            <Link to="/app/recrutement">Espace client</Link>
          </Button>
        </div>
      </header>
      <main className="flex-1" />
    </div>
  );
}
