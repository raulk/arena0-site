import { useStore } from "../store";
import { ColorTab } from "./tabs/ColorTab";
import { TypographyTab } from "./tabs/TypographyTab";
import { MotifTab } from "./tabs/MotifTab";

const TABS = [
  { id: "color" as const, label: "Color" },
  { id: "typography" as const, label: "Type" },
  { id: "motifs" as const, label: "Motifs" },
];

export function Sidebar() {
  const activeTab = useStore((s) => s.activeTab);
  const setActiveTab = useStore((s) => s.setActiveTab);

  return (
    <aside className="w-80 flex-shrink-0 border-r border-ink/10 flex flex-col bg-surface-alt">
      <div className="flex border-b border-ink/10">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex-1 py-3 text-xs font-medium uppercase tracking-widest transition-colors ${
              activeTab === tab.id
                ? "text-ink border-b-2 border-ink"
                : "text-ink-muted hover:text-ink"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>
      <div className="flex-1 overflow-y-auto p-4">
        {activeTab === "color" && <ColorTab />}
        {activeTab === "typography" && <TypographyTab />}
        {activeTab === "motifs" && <MotifTab />}
      </div>
    </aside>
  );
}
