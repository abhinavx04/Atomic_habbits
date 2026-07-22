import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Sign In",
};

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen w-full flex-col items-center justify-center bg-bg px-4 py-12">
      <div className="w-full max-w-sm shrink-0">{children}</div>
    </div>
  );
}
