import { Link } from "react-router-dom";

export function Logo({ className = "" }: { className?: string }) {
  return (
    <Link
      to="/"
      className={`text-lg font-bold tracking-tight text-brand-700 transition hover:opacity-80 dark:text-brand-300 ${className}`}
    >
      TutorForge
    </Link>
  );
}
