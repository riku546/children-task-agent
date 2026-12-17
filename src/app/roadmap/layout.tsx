import type { ReactNode } from "react";
import { RoadmapProvider } from "@/lib/roadmap/context";

export default function RoadmapLayout({ children }: { children: ReactNode }) {
  return (
    <RoadmapProvider>
      <div className="min-h-[calc(100vh-3.5rem)] bg-stone-50/70 pb-24 pt-6 md:pb-12 md:pt-8">
        <div className="mx-auto max-w-2xl px-4 sm:px-6">{children}</div>
      </div>
    </RoadmapProvider>
  );
}
