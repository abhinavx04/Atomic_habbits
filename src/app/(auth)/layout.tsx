import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Sign In",
};

import CursorGrid from "@/components/CursorGrid";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen w-full flex-col items-center justify-center bg-bg px-4 py-12 relative overflow-hidden">
      {/* Interactive Background */}
      <div className="fixed inset-0 z-0 pointer-events-auto">
        <CursorGrid
          cellSize={50}
          color="#f5a623" // matching the amber accent color hsl(40, 95%, 58%) approx
          radius={120}
          falloff="smooth"
          holdTime={400}
          fadeDuration={800}
          lineWidth={1.2}
          maxOpacity={0.8}
          fillOpacity={0}
          gridOpacity={0}
          cellRadius={0}
          clickPulse
          pulseSpeed={600}
        />
      </div>
      <div className="w-full max-w-sm shrink-0 relative z-10 pointer-events-auto">{children}</div>
    </div>
  );
}
