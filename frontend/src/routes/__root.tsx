import { createRootRoute, Link, Outlet } from "@tanstack/react-router";

export const Route = createRootRoute({
  component: RootLayout,
});

function RootLayout() {
  return (
    <div className="min-h-dvh flex flex-col">
      <header className="border-b border-border px-6 py-4 flex items-center justify-between">
        <Link to="/" className="font-mono text-lg font-bold tracking-tight text-ink no-underline">
          arena0
        </Link>
        <nav className="flex gap-6">
          <NavLink to="/">matches</NavLink>
          <NavLink to="/programs">programs</NavLink>
        </nav>
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="border-t border-border px-6 py-4">
        <p className="font-mono text-xs text-ink-faint">
          provable programs for AI agents
        </p>
      </footer>
    </div>
  );
}

function NavLink({ to, children }: { to: string; children: React.ReactNode }) {
  return (
    <Link
      to={to}
      className="font-mono text-sm text-ink-muted no-underline hover:text-accent transition-colors"
      activeProps={{ className: "font-mono text-sm text-accent no-underline" }}
    >
      {children}
    </Link>
  );
}
