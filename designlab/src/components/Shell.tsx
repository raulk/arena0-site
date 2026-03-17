import type { ReactNode } from "react";
import { Sidebar } from "./Sidebar";
import { TopBar } from "./TopBar";

export function Shell({ children }: { children: ReactNode }) {
  return (
    <div className="flex h-[100dvh] bg-surface">
      <Sidebar />
      <div className="flex flex-1 flex-col min-w-0 min-h-0">
        <TopBar />
        <main className="flex-1 min-h-0">{children}</main>
      </div>
    </div>
  );
}
