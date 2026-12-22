import { Loader2 } from "lucide-react";
import GoogleIcon from "@/components/GoogleIcon";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const authLinkClass = "text-primary font-medium hover:underline";

/** Champ avec icône à gauche ; `action` s'affiche à droite du libellé. */
export function AuthField({ id, label, icon: Icon, action, onChange, ...props }) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <Label htmlFor={id}>{label}</Label>
        {action}
      </div>
      <div className="relative">
        <Icon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          id={id}
          className="pl-10 h-12"
          required
          onChange={(event) => onChange(event.target.value)}
          {...props}
        />
      </div>
    </div>
  );
}

export function AuthError({ children }) {
  if (!children) return null;
  return (
    <div role="alert" className="mb-4 p-3 rounded-lg bg-destructive/10 text-destructive text-sm">
      {children}
    </div>
  );
}

export function AuthSubmit({ loading, label, loadingLabel, disabled, ...props }) {
  return (
    <Button
      type="submit"
      className="w-full h-12 font-medium"
      disabled={loading || disabled}
      {...props}
    >
      {loading && <Loader2 className="w-4 h-4 animate-spin" />}
      {loading ? loadingLabel : label}
    </Button>
  );
}

export function GoogleSignIn({ onClick }) {
  return (
    <>
      <Button
        type="button"
        variant="outline"
        className="w-full h-12 text-sm font-medium mb-6"
        onClick={onClick}
      >
        <GoogleIcon />
        Continue with Google
      </Button>
      <div className="relative mb-6">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t" />
        </div>
        <div className="relative flex justify-center text-xs uppercase">
          <span className="bg-card px-3 text-muted-foreground">or</span>
        </div>
      </div>
    </>
  );
}
