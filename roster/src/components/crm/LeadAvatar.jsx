import { cn } from "@/lib/utils";

/** Initiales du handle (2 caractères, sans « @ »). */
export default function LeadAvatar({ handle, className }) {
  const initials = String(handle || "").trim().replace(/^@/, "").slice(0, 2).toUpperCase();

  return (
    <span
      translate="no"
      className={cn(
        "flex shrink-0 items-center justify-center rounded-full text-primary font-bold",
        className
      )}
    >
      {initials || "??"}
    </span>
  );
}
