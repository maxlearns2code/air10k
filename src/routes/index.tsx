import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight } from "lucide-react";

import { Countdown, SectionLabel, ZoneSpecReadout } from "@/components/air10k/parts";
import { Silhouette } from "@/components/silhouettes";
import { Button } from "@/components/ui/button";
import { CATEGORIES, EDITION_CAP, PALETTE, type CategoryKey, type Zones } from "@/lib/air10k/catalog";
import { COMBOS_PER_SILHOUETTE, COMBOS_TOTAL, compareEditions, type Edition } from "@/lib/air10k/rules";

const TITLE = "Air10K — 10,000 shoes. Iconic categories. One locked silhouette.";
const DESCRIPTION =
  "A two-sided drop system: five iconic Air silhouettes, 10,000 rule-rolled editions, each named, approved and claimed once.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Landing,
});

const fmt = (n: number) => n.toLocaleString("en-US");

// Example editions used only to illustrate the page.
const SAMPLE: Record<CategoryKey, Zones> = {
  aj1: [2, 1, 1, 2, 0, 0],
  af1: [8, 1, 1, 6, 6, 1],
  am90: [0, 1, 1, 8, 9, 1],
  am95: [0, 0, 3, 8, 1, 9],
  tn: [0, 1, 4, 6, 0, 1],
};
const PREVIEW_A: Edition = { category: "aj1", zones: [2, 1, 1, 2, 0, 0], finish: "tumbled-leather" };
const PREVIEW_B: Edition = { category: "aj1", zones: [2, 1, 5, 7, 4, 5], finish: "suede" };

function Landing() {
  const previewDiff = compareEditions(PREVIEW_A, PREVIEW_B);
  return (
    <main>
      {/* Hero */}
      <section className="flex min-h-[calc(100svh-3.5rem)] flex-col justify-center border-b border-foreground">
        <div className="mx-auto grid w-full max-w-7xl items-center gap-6 px-4 py-8 sm:px-6 lg:grid-cols-[1.1fr_1fr] lg:gap-10 lg:py-12">
          <div className="flex min-w-0 flex-col justify-end lg:self-stretch">
            <SectionLabel index="00">Edition engine — V1</SectionLabel>
            <h1 className="display mt-4 text-[clamp(2rem,5.2vw,4.5rem)]">
              <span className="block whitespace-nowrap">10,000 EDITIONS.</span>
              <span className="mt-1 block whitespace-nowrap text-varsity">ONE LOCKED SHAPE.</span>
            </h1>
            <p className="mt-4 max-w-xl text-base sm:text-lg">
              Pick your silhouette, roll as many editions as you like, and claim the one you love before
              the 10,000 cap hits zero.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <Button asChild size="lg" variant="varsity">
                <Link to="/app">
                  Launch the drop <ArrowRight />
                </Link>
              </Button>
            </div>
          </div>
          <div className="flex min-w-0 flex-col gap-6">
            <div className="flex aspect-[16/10] shrink-0 items-center overflow-hidden" data-testid="hero-shoe-frame">
              <Silhouette category="aj1" zones={SAMPLE.aj1} className="w-full shrink-0" />
            </div>
            <div className="shrink-0 border border-foreground" data-testid="hero-countdown-card">
              <div className="flex items-baseline justify-between gap-4 border-b border-foreground px-4 py-2">
                <span className="label">10,000 Edition Countdown</span>
                <span className="label flex shrink-0 items-center gap-2 text-muted-foreground">
                  <span className="size-2 animate-pulse bg-varsity" /> Live
                </span>
              </div>
              <p className="display px-4 py-3 text-[clamp(2.75rem,6vw,4.5rem)]">
                <Countdown />
              </p>
              <p className="label border-t border-hairline px-4 py-2 text-muted-foreground">Pairs remaining</p>
            </div>
          </div>
        </div>
      </section>

      {/* Concept */}
      <section className="border-b border-foreground">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-20">
          <SectionLabel index="01">The concept</SectionLabel>
          <div className="mt-6 grid gap-8 lg:grid-cols-2">
            <h2 className="display text-5xl sm:text-6xl">Five icons. Five layer systems. One pool.</h2>
            <div className="min-w-0 text-base leading-relaxed sm:text-lg">
              <p>
                <span className="block">Five iconic shoes, each with its own six-zone system.</span>
                <span className="block">Nike picks the Air model. 10,000+ editions. Same locked shape.</span>
              </p>
            </div>
          </div>
          <ul className="mt-6 grid gap-3 md:grid-cols-[1fr_1.5fr_1fr]" aria-label="Edition engine stats">
            <li className="min-w-0 border border-foreground px-4 py-3">
              <p className="label leading-relaxed">5 independent 6-zone silhouettes</p>
            </li>
            <li className="min-w-0 border border-foreground px-4 py-3">
              <p className="label leading-relaxed">{PALETTE.length} colours × 3 finishes</p>
              <p className="mt-1 text-sm">{fmt(COMBOS_PER_SILHOUETTE)} combos each / {fmt(COMBOS_TOTAL)} total</p>
            </li>
            <li className="min-w-0 border border-foreground px-4 py-3">
              <p className="label leading-relaxed">1 global {fmt(EDITION_CAP)} claim cap</p>
            </li>
          </ul>

          {/* Two-sided system */}
          <div className="mt-12 grid border border-foreground lg:grid-cols-2">
            <article className="border-b border-foreground p-5 sm:p-8 lg:border-r lg:border-b-0">
              <p className="label text-varsity">Nike side</p>
              <h3 className="display mt-2 text-4xl">Rules &amp; Cap</h3>
              <ul className="mt-6 divide-y divide-hairline border-y border-hairline">
                {[
                  ["Locked silhouettes", "Five shapes that never drift."],
                  ["6-zone rules engine", "Colourway, name and story from rules alone, with contrast and duplicate checks on every roll."],
                  ["Approval tags", "Draft / Flagged / Approved / Bought."],
                  ["Atomic cap", `Exactly ${fmt(EDITION_CAP)} pairs. Never one more.`],
                  ["Structured export", "Production-ready JSON for approved and claimed pairs."],
                  [
                    "Archival spec & proof record",
                    "A numbered PNG card (#XXXXX / 10,000), generated straight from the locked silhouette, deterministic SKU, 6-zone colourway, finish and story.",
                  ],
                  [
                    "Server-Verified Ownership",
                    "Each claimed pair carries one (#XXXXX / 10,000), preserving provenance and resale tracking without accounts.",
                  ],
                ].map(([title, text]) => (
                  <li key={title} className="grid min-w-0 gap-2 py-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] sm:gap-4">
                    <span className="label min-w-0 pt-0.5 leading-relaxed">{title}</span>
                    <span className="min-w-0 text-sm leading-relaxed wrap-anywhere">{text}</span>
                  </li>
                ))}
              </ul>
              <Link to="/archive" className="label mt-6 inline-flex items-center gap-1 border-b border-foreground pb-1">
                Open the archive <ArrowUpRight className="size-3" />
              </Link>
            </article>
            <article className="p-5 sm:p-8">
              <p className="label text-varsity">Customer side</p>
              <h3 className="display mt-2 text-4xl">Drop &amp; Claim</h3>
              <ul className="mt-6 divide-y divide-hairline border-y border-hairline">
                {[
                  ["Category selection", "Pick the silhouette. Nothing else is up to you."],
                  ["Unlimited rolls, one claim at a time", "Roll as often as you like. Each roll is a finished edition."],
                  ["Studio Views", "A product-page gallery, made only when you ask for it."],
                  ["Side-by-side compare", "See exactly which zones differ on the same shoe."],
                  ["Confirmation", "One pair per confirmation, once approved."],
                  [
                    "Edition certificate",
                    "The same numbered PNG card, as a collectible, unlocked only after a pair is confirmed as Bought / Claimed.",
                  ],
                  [
                    "Private Owner Link",
                    "Claiming unlocks /edition/XXXXX?key=... locked to the buyer. One-click Transfer Ownership rotates the key, revokes the old link and passes the pair to Owner #2.",
                  ],
                ].map(([title, text]) => (
                  <li key={title} className="grid min-w-0 gap-2 py-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] sm:gap-4">
                    <span className="label min-w-0 pt-0.5 leading-relaxed">{title}</span>
                    <span className="min-w-0 text-sm leading-relaxed wrap-anywhere">{text}</span>
                  </li>
                ))}
              </ul>
              <Link to="/app" className="label mt-6 inline-flex items-center gap-1 border-b border-foreground pb-1">
                Enter the drop <ArrowUpRight className="size-3" />
              </Link>
            </article>
          </div>

          {/* Certificate sample */}
          <div className="mt-6 grid gap-6 border border-foreground p-5 sm:p-8 md:grid-cols-[minmax(0,18rem)_1fr] md:items-center">
            <div className="border border-foreground p-4" aria-label="Sample edition card">
              <div className="flex items-baseline justify-between border-b border-foreground pb-2">
                <span className="display text-xl">
                  Air<span className="text-varsity">10K</span>
                </span>
                <span className="label text-muted-foreground">Sample</span>
              </div>
              <p className="display mt-3 text-5xl">
                #XXXXX <span className="text-2xl text-muted-foreground">/ 10,000</span>
              </p>
              <Silhouette category="aj1" zones={SAMPLE.aj1} className="mt-2 w-full" />
              <div className="mt-2 h-1.5 bg-varsity" />
            </div>
            <div>
              <p className="label text-muted-foreground">One card, two readings</p>
              <p className="display mt-2 text-3xl sm:text-4xl">Proof for Nike. A certificate for the owner.</p>
              <p className="mt-4 max-w-xl text-sm sm:text-base">
                The numbered card and the private owner link are issued together at the moment of claim.
                The card records what was made; the link records who holds it now.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="border-b border-foreground">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-20">
          <SectionLabel index="02">Categories</SectionLabel>
          <h2 className="display mt-6 text-5xl sm:text-6xl">Pick a silhouette</h2>
          <div className="mt-8 grid grid-cols-1 gap-px border border-foreground bg-foreground sm:grid-cols-2 lg:grid-cols-5">
            {CATEGORIES.map((category) => (
              <Link
                key={category.key}
                to="/app"
                search={{ category: category.key }}
                className="group flex min-w-0 flex-col bg-background p-4 transition-colors hover:bg-secondary"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="label min-w-0 leading-relaxed">Category {category.index}</span>
                  <span className="label flex shrink-0 items-center gap-1.5 text-varsity">
                    <span className="size-1.5 bg-varsity" /> Live
                  </span>
                </div>
                <Silhouette category={category.key} zones={SAMPLE[category.key]} className="my-4 w-full" />
                <h3 className="display min-h-[2em] text-3xl leading-none">{category.name}</h3>
                <p className="mt-2 flex-1 text-xs text-muted-foreground">{category.tells}</p>
                <span className="label mt-4 inline-flex items-center gap-1 border-t border-hairline pt-3">
                  Roll this shoe <ArrowRight className="size-3 transition-transform group-hover:translate-x-1" />
                </span>
              </Link>
            ))}
          </div>
          <dl className="mt-6 grid border border-foreground sm:grid-cols-2">
            <div className="min-w-0 border-b border-foreground p-4 sm:border-r sm:border-b-0">
              <dt className="label text-muted-foreground">Per silhouette — {PALETTE.length} colours × 6 zones × 3 finishes</dt>
              <dd className="display mt-2 text-4xl sm:text-5xl">{fmt(COMBOS_PER_SILHOUETTE)}</dd>
            </div>
            <div className="min-w-0 p-4">
              <dt className="label text-muted-foreground">Across all 5 categories</dt>
              <dd className="display mt-2 text-4xl sm:text-5xl">{fmt(COMBOS_TOTAL)}</dd>
            </div>
          </dl>
        </div>
      </section>

      {/* Problem */}
      <section className="border-b border-foreground bg-foreground text-background">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-20">
          <p className="label flex items-center gap-3 opacity-70">
            <span className="text-varsity">03</span>
            <span className="h-px w-8 bg-background" />
            The problem
          </p>
          <div className="mt-8 grid gap-px bg-background/25 md:grid-cols-2">
            <div className="bg-foreground py-6 md:pr-10">
              <h2 className="display text-4xl sm:text-5xl">Small trait lists make lookalikes.</h2>
              <p className="mt-4 max-w-md text-sm opacity-80 sm:text-base">
                Stretch a short list of traits over 10,000 pairs and the same shoe keeps coming back with
                one detail changed.
              </p>
            </div>
            <div className="bg-foreground py-6 md:pl-10">
              <h2 className="display text-4xl sm:text-5xl">Raw AI drifts the shape.</h2>
              <p className="mt-4 max-w-md text-sm opacity-80 sm:text-base">
                Ask an image model for variety and it redraws the shoe. The collar moves, the sole
                thickens, and the icon stops being the icon.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* System */}
      <section className="border-b border-foreground">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-20">
          <SectionLabel index="04">The system</SectionLabel>
          <ol className="mt-8 grid border border-foreground md:grid-cols-3">
            {[
              ["80%", "Rules", "Locked shape, six zones, a fixed palette. Every roll is checked for contrast and duplicates, then given its SKU, name and story. Instant."],
              ["20%", "AI", "Studio Views only: an optional product-page gallery, made when you ask for it. Never the shoe itself."],
              ["Gate", "Human", "Nike reviews each edition in the archive. Only approved pairs can be claimed."],
            ].map(([figure, title, text], i) => (
              <li
                key={title}
                className={
                  i < 2 ? "min-w-0 border-b border-foreground p-5 sm:p-8 md:border-r md:border-b-0" : "min-w-0 p-5 sm:p-8"
                }
              >
                <p className="label text-muted-foreground">Step {String(i + 1).padStart(2, "0")}</p>
                <p className={`display mt-4 text-7xl ${i === 0 ? "text-varsity" : ""}`}>{figure}</p>
                <h3 className="display mt-2 text-3xl">{title}</h3>
                <p className="mt-3 text-sm leading-relaxed">{text}</p>
              </li>
            ))}
          </ol>
          <p className="label mt-4 text-muted-foreground">
            Unlimited rolls. 10,000 claims. Roll, compare, claim before the countdown hits zero.
          </p>
        </div>
      </section>

      {/* Preview */}
      <section>
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-20">
          <SectionLabel index="05">Preview</SectionLabel>
          <h2 className="display mt-6 text-5xl sm:text-6xl">
            {previewDiff?.differingZones.length ?? 0} of 6 zones differ. Same locked silhouette.
          </h2>
          <div className="mt-8 grid border border-foreground md:grid-cols-2">
            {[PREVIEW_A, PREVIEW_B].map((edition, i) => (
              <div key={i} className={i === 0 ? "border-b border-foreground p-4 sm:p-6 md:border-r md:border-b-0" : "p-4 sm:p-6"}>
                <p className="label text-muted-foreground">Air Jordan 1 — Edition {i === 0 ? "A" : "B"}</p>
                <Silhouette category="aj1" zones={edition.zones} className="w-full" />
                <ZoneSpecReadout
                  edition={edition}
                  differing={previewDiff?.differingZones}
                  finishDiffers={previewDiff?.finishDiffers}
                />
              </div>
            ))}
          </div>
          <div className="mt-10 flex flex-wrap items-center gap-3">
            <Button asChild size="lg" variant="varsity">
              <Link to="/app">
                Launch the drop <ArrowRight />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link to="/archive">View the archive</Link>
            </Button>
          </div>
        </div>
      </section>
    </main>
  );
}
