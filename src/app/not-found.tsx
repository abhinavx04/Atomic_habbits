import Link from "next/link";
import { ROUTES } from "@/config/site";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-6 bg-bg px-4 text-center">
      <div className="flex flex-col items-center gap-2">
        <span className="text-6xl font-bold text-text-tertiary">404</span>
        <h1 className="text-xl font-semibold text-text-primary">
          Page not found
        </h1>
        <p className="text-sm text-text-secondary">
          This page doesn&apos;t exist.
        </p>
      </div>
      <Link
        href={ROUTES.dashboard}
        className="inline-flex items-center justify-center rounded-lg bg-white px-6 py-3 text-sm font-semibold text-black transition-colors hover:bg-gray-200"
      >
        Go home
      </Link>
    </div>
  );
}
