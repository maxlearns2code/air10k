import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { User } from "lucide-react";

import { sessionQuery } from "@/lib/air10k/queries";
import { useRollSession } from "@/lib/roll-session";

import { Countdown } from "./parts";

export function SiteHeader() {
  const sessionId = useRollSession();
  const session = useQuery({
    ...sessionQuery(sessionId ?? "", 200),
    enabled: sessionId !== null,
  });

  const boughtPairs = (session.data?.pairs ?? []).filter((p) => p.status === "bought");
  const unclaimedCount = boughtPairs.filter((p) => !p.claimed).length;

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
          {boughtPairs.length > 0 && (
            <Link
              to="/account"
              aria-label="Account"
              title="My Account"
              className="relative inline-flex items-center justify-center border border-foreground p-1.5 transition-colors hover:bg-secondary"
              activeProps={{ className: "bg-foreground text-background hover:bg-foreground!" }}
            >
              <User className="size-4" />
              {unclaimedCount > 0 && (
                <span
                  className="absolute -top-1.5 -right-1.5 flex size-4 items-center justify-center bg-varsity text-[10px] font-medium text-varsity-foreground"
                  aria-label={`${unclaimedCount} unclaimed`}
                >
                  {unclaimedCount}
                </span>
              )}
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
