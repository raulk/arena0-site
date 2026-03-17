import { useState } from "react";
import { useStore } from "../store";

export function TopBar() {
  const randomizeAll = useStore((s) => s.randomizeAll);
  const exportConfig = useStore((s) => s.exportConfig);
  const importConfig = useStore((s) => s.importConfig);
  const [copied, setCopied] = useState(false);

  const handleExport = () => {
    void navigator.clipboard
      .writeText(exportConfig())
      .then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
      })
      .catch(() => {
        // Clipboard write failed (e.g. no document focus); surface via prompt fallback
        const json = exportConfig();
        window.prompt("Copy this JSON:", json);
      });
  };

  const handleImport = () => {
    void (async () => {
      let text: string | null = null;
      try {
        text = await navigator.clipboard.readText();
      } catch {
        // clipboard read failed or not permitted
      }
      if (!text) {
        text = window.prompt("Paste JSON config:");
      }
      if (text) {
        importConfig(text);
      }
    })();
  };

  return (
    <header className="flex items-center justify-between px-6 py-3 border-b border-ink/10 bg-surface">
      <h1 className="text-sm font-semibold tracking-tight">Arena0 Design Lab</h1>
      <div className="flex gap-2">
        <button
          onClick={randomizeAll}
          className="px-3 py-1.5 text-xs font-medium bg-surface-alt rounded-md hover:bg-ink/5 transition-colors"
        >
          Randomize
        </button>
        <button
          onClick={handleImport}
          className="px-3 py-1.5 text-xs font-medium bg-surface-alt rounded-md hover:bg-ink/5 transition-colors"
        >
          Import JSON
        </button>
        <button
          onClick={handleExport}
          className="px-3 py-1.5 text-xs font-medium bg-ink text-surface rounded-md hover:bg-ink/80 transition-colors"
        >
          {copied ? "Copied!" : "Copy JSON"}
        </button>
      </div>
    </header>
  );
}
