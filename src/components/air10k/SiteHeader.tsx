import { Link } from "@tanstack/react-router";

import { Countdown } from "./parts";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-foreground bg-background">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link to="/" className="display text-2xl" aria-label="Air10K home">
          Air<span className="text-varsity">10K</span>
        </Link>
        <nav className="flex items-center gap-4 sm:gap-6" aria-label="Main">
          <span className="label hidden text-muted-foreground sm:inline">
            Remaining <Countdown className="text-foreground" />
          </span>
          <Link
            to="/app"
            className="label border-b border-transparent py-1 hover:border-foreground"
            activeProps={{ className: "border-foreground!" }}
          >
            Studio
          </Link>
          <Link
            to="/archive"
            className="label border-b border-transparent py-1 text-muted-foreground hover:border-foreground hover:text-foreground"
            activeProps={{ className: "border-foreground! text-foreground!" }}
          >
            Collection
          </Link>
        </nav>
      </div>
    </header>
  );
}
