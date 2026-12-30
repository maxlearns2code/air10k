import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { useState } from "react";

import { Countdown, SectionLabel, ZoneSpecReadout } from "@/components/air10k/parts";
import { Silhouette } from "@/components/silhouettes";
import { Button } from "@/components/ui/button";
import { CATEGORIES, EDITION_CAP, PALETTE, type CategoryKey, type Zones } from "@/lib/air10k/catalog";
import { COMBOS_PER_SILHOUETTE, COMBOS_TOTAL, compareEditions, type Edition } from "@/lib/air10k/rules";

const TITLE = "Air10K | 10,000 Editions. One Locked Shape.";
const DESCRIPTION =
  "Air10K presentation: five locked Nike Air silhouettes, a deterministic rules engine, a Roll → Buy → Claim customer drop, and the full 10,000-edition archive.";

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
  const [modelCount, setModelCount] = useState(1);
  const activeCombos = modelCount * COMBOS_PER_SILHOUETTE;
  return (
    <main>
      {/* Hero */}
      <section className="flex min-h-[calc(100svh-3.5rem)] flex-col justify-center border-b border-foreground">
        <div className="mx-auto grid w-full max-w-7xl items-center gap-6 px-4 py-8 sm:px-6 lg:grid-cols-[1.1fr_1fr] lg:gap-10 lg:py-12">
          <div className="flex min-w-0 flex-col justify-end lg:self-stretch">
            <SectionLabel index="00">Air10K · Product Presentation</SectionLabel>
            <h1 className="display mt-4 text-[clamp(2rem,5.2vw,4.5rem)]">
              <span className="block whitespace-nowrap">10,000 EDITIONS.</span>
              <span className="mt-1 block whitespace-nowrap text-varsity">ONE LOCKED SHAPE.</span>
            </h1>
            <p className="mt-4 max-w-xl text-base sm:text-lg">
              Nike is planning &ldquo;The 10,000&rdquo;: one shoe in 10,000 unique versions. Air10K
              showcases five Air silhouettes so Nike can pick the icon to lock, and customers can{" "}
              <span className="whitespace-nowrap font-medium text-foreground">Roll → Buy → Claim.</span>
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Button asChild size="lg" variant="varsity">
                <Link to="/app">
                  Open Studio <ArrowRight />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link to="/archive">
                  View Collection <ArrowUpRight className="size-4" />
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

      {/* 01 · Design Principle */}
      <section className="border-b border-foreground bg-foreground text-background">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-20">
          <p className="label flex items-center gap-3 opacity-70">
            <span className="text-varsity">01</span>
            <span className="h-px w-8 bg-background" />
            Why rules over raw AI
          </p>
          <p className="mt-4 max-w-2xl text-base opacity-85 sm:text-lg">
            Creating 10,000 distinct editions of an iconic shoe requires variety without losing the
            silhouette. Two common shortcuts fail at that scale:
          </p>
          <div className="mt-8 grid gap-px bg-background/25 md:grid-cols-2">
            <div className="bg-foreground py-6 md:pr-10">
              <h2 className="display text-4xl sm:text-5xl">Small trait lists make lookalikes.</h2>
              <p className="mt-4 max-w-md text-sm opacity-80 sm:text-base">
                Stretch a short list of traits over 10,000 pairs and the same shoe keeps coming back with
                only one detail changed.
              </p>
            </div>
            <div className="bg-foreground py-6 md:pl-10">
              <h2 className="display text-4xl sm:text-5xl">Raw AI drifts the Nike DNA.</h2>
              <p className="mt-4 max-w-md text-sm opacity-80 sm:text-base">
                Ask an image model for 10,000 variations and it redraws the shoe. The collar moves, the
                sole thickens, and the icon stops being the icon.
              </p>
            </div>
          </div>
          <div className="mt-4 border-t border-background/25 pt-8">
            <p className="label text-varsity">The design choice</p>
            <h3 className="display mt-2 text-3xl sm:text-4xl">
              Flat vector design built for algorithmic generation.
            </h3>
            <p className="mt-3 max-w-2xl text-sm opacity-85 sm:text-base">
              Each shoe uses a clean flat 2D vector silhouette instead of AI-generated imagery. That
              makes it effortless for an algorithm to generate thousands of sharp, colour-checked
              editions instantly, with zero shape drift.
            </p>
          </div>
        </div>
      </section>

      {/* 02 · The 3-Part Architecture */}
      <section className="border-b border-foreground">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-20">
          <SectionLabel index="02">System architecture</SectionLabel>
          <div className="mt-6 grid gap-8 lg:grid-cols-2">
            <h2 className="display text-5xl sm:text-6xl">
              Three experiences. One connected collection.
            </h2>
            <p className="min-w-0 text-base leading-relaxed text-muted-foreground sm:text-lg">
              Air10K is organized into three dedicated pages: this concept overview, the interactive
              customer drop, and the full 10,000-edition collection archive.
            </p>
          </div>
          <ol className="mt-8 grid border border-foreground md:grid-cols-3">
            <li className="flex min-w-0 flex-col justify-between border-b border-foreground p-5 sm:p-8 md:border-r md:border-b-0">
              <div>
                <p className="label text-muted-foreground">01 · /</p>
                <p className="display mt-4 text-5xl text-varsity">The Vision</p>
                <h3 className="display mt-2 text-2xl">Silhouettes &amp; Rules</h3>
                <p className="mt-3 text-sm leading-relaxed">
                  Introduces the locked 6-zone architecture, the 10-colour rules engine, and the global{" "}
                  {fmt(EDITION_CAP)}-edition cap.
                </p>
              </div>
              <span className="label mt-6 text-muted-foreground">Current view</span>
            </li>
            <li className="flex min-w-0 flex-col justify-between border-b border-foreground p-5 sm:p-8 md:border-r md:border-b-0">
              <div>
                <p className="label text-muted-foreground">02 · /app</p>
                <p className="display mt-4 text-5xl">The Studio</p>
                <h3 className="display mt-2 text-2xl">Generate · Buy · Claim</h3>
                <p className="mt-3 text-sm leading-relaxed">
                  Built for future customers: choose a silhouette, generate unique editions, compare
                  specs and four Studio Views, buy your favourite pair, and claim its certificate.
                </p>
              </div>
              <Link to="/app" className="label mt-6 inline-flex items-center gap-1 border-b border-foreground pb-1 self-start">
                Open Studio <ArrowUpRight className="size-3" />
              </Link>
            </li>
            <li className="flex min-w-0 flex-col justify-between p-5 sm:p-8">
              <div>
                <p className="label text-muted-foreground">03 · /archive</p>
                <p className="display mt-4 text-5xl">The Collection</p>
                <h3 className="display mt-2 text-2xl">Public Showcase &amp; Resale</h3>
                <p className="mt-3 text-sm leading-relaxed">
                  Displays every bought edition in one place: filter by silhouette, inspect specs and
                  Studio Views, and contact owners privately via Nike for second-hand resale.
                </p>
              </div>
              <Link to="/archive" className="label mt-6 inline-flex items-center gap-1 border-b border-foreground pb-1 self-start">
                View Collection <ArrowUpRight className="size-3" />
              </Link>
            </li>
          </ol>
        </div>
      </section>

      {/* 03 · Two-Sided Value */}
      <section className="border-b border-foreground">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-20">
          <SectionLabel index="03">Two-sided system</SectionLabel>
          <div className="mt-6 grid gap-8 lg:grid-cols-2">
            <h2 className="display text-5xl sm:text-6xl">Control for Nike. Discovery for the buyer.</h2>
            <p className="min-w-0 text-base leading-relaxed text-muted-foreground sm:text-lg">
              Every rolled edition is checked by deterministic rules for contrast, uniqueness, SKU, name,
              and story. That gives Nike full collection oversight while customers enjoy an instant drop.
            </p>
          </div>

          <div className="mt-10 grid border border-foreground lg:grid-cols-2">
            <article className="border-b border-foreground p-5 sm:p-8 lg:border-r lg:border-b-0">
              <p className="label text-varsity">Nike side</p>
              <h3 className="display mt-2 text-4xl">Brand &amp; Collection Control</h3>
              <ul className="mt-6 divide-y divide-hairline border-y border-hairline">
                {[
                  ["Locked silhouettes", "Five iconic shapes that never drift."],
                  ["1-of-1 uniqueness lock", "No two identical pairs can exist. Once a SKU is bought, that colourway is permanently unavailable to everyone else."],
                  ["Public collection showcase", "Every bought edition is showcased in The Collection (/archive) without exposing personal owner data."],
                  ["10,000 hard cap", `Exactly ${fmt(EDITION_CAP)} numbered editions across all five silhouettes.`],
                  ["Nike-mediated resale", "Second-hand buyers can inquire on any pair through Nike Concierge without seeing the owner's personal email."],
                  [
                    "Private owner provenance",
                    "Each claimed pair unlocks a numbered PNG certificate (#XXXXX / 10,000) and transferable owner link.",
                  ],
                ].map(([title, text]) => (
                  <li key={title} className="grid min-w-0 gap-2 py-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] sm:gap-4">
                    <span className="label min-w-0 pt-0.5 leading-relaxed">{title}</span>
                    <span className="min-w-0 text-sm leading-relaxed wrap-anywhere">{text}</span>
                  </li>
                ))}
              </ul>
              <Link to="/archive" className="label mt-6 inline-flex items-center gap-1 border-b border-foreground pb-1">
                View Collection <ArrowUpRight className="size-3" />
              </Link>
            </article>
            <article className="p-5 sm:p-8">
              <p className="label text-varsity">Customer side</p>
              <h3 className="display mt-2 text-4xl">Generate · Buy · Claim</h3>
              <ul className="mt-6 divide-y divide-hairline border-y border-hairline">
                {[
                  ["1. Pick & roll", "Choose a silhouette and roll unlimited unique editions until one clicks."],
                  ["2. Instant Studio Views", "Inspect four deterministic SVG angles (lateral, medial, top, heel) immediately."],
                  ["3. Side-by-side compare", "Compare any two rolled editions zone by zone before deciding."],
                  ["4. Buy before it's gone", "Select size and complete checkout. Once a design is bought by any buyer, that exact pair becomes unavailable."],
                  ["5. Claim in modal", "Confirm your claim right after payment (or batch-claim multiple bought pairs)."],
                  [
                    "6. Account, certificate & resale",
                    "Manage bought pairs in your Account (/account), download numbered PNG certificates, and transfer your authenticity link if you resell.",
                  ],
                ].map(([title, text]) => (
                  <li key={title} className="grid min-w-0 gap-2 py-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] sm:gap-4">
                    <span className="label min-w-0 pt-0.5 leading-relaxed">{title}</span>
                    <span className="min-w-0 text-sm leading-relaxed wrap-anywhere">{text}</span>
                  </li>
                ))}
              </ul>
              <Link to="/app" className="label mt-6 inline-flex items-center gap-1 border-b border-foreground pb-1">
                Open Studio <ArrowUpRight className="size-3" />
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
                Once a customer buys and claims an edition, the numbered PNG certificate and
                transferable owner link are issued together, proving authenticity at purchase and
                passing ownership cleanly to the next buyer if the pair is ever resold.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 04 · Categories */}
      <section className="border-b border-foreground">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-20">
          <SectionLabel index="04">Five possibilities, one final choice</SectionLabel>
          <div className="mt-6 grid gap-8 lg:grid-cols-2">
            <h2 className="display text-5xl sm:text-6xl">Five Air icons to test. One to launch.</h2>
            <p className="min-w-0 text-base leading-relaxed text-muted-foreground sm:text-lg">
              The 10,000 concept starts with one shoe in 10,000 versions. Air10K includes five iconic
              models so Nike can compare how the 6-zone engine behaves on each silhouette and choose
              the single shoe to lock for the drop.
            </p>
          </div>
          <div className="mt-8 grid grid-cols-1 gap-px border border-foreground bg-foreground sm:grid-cols-2 lg:grid-cols-5">
            {CATEGORIES.map((category, idx) => {
              const included = idx < modelCount;
              return (
                <Link
                  key={category.key}
                  to="/app"
                  search={{ category: category.key }}
                  className={`group flex min-w-0 flex-col bg-background p-4 transition-colors hover:bg-secondary ${
                    included ? "border-t-2 border-t-varsity" : ""
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="label min-w-0 leading-relaxed">Category {category.index}</span>
                    <span
                      className={`label flex shrink-0 items-center gap-1.5 ${
                        included ? "text-varsity" : "text-muted-foreground"
                      }`}
                    >
                      <span className={`size-1.5 ${included ? "bg-varsity" : "border border-muted-foreground"}`} />
                      {included ? "In scope" : "Optional"}
                    </span>
                  </div>
                  <Silhouette category={category.key} zones={SAMPLE[category.key]} className="my-4 w-full" />
                  <h3 className="display min-h-[2em] text-3xl leading-none">{category.name}</h3>
                  <p className="mt-2 flex-1 text-xs text-muted-foreground">{category.tells}</p>
                  <span className="label mt-4 inline-flex items-center gap-1 border-t border-hairline pt-3">
                    Open in Studio <ArrowRight className="size-3 transition-transform group-hover:translate-x-1" />
                  </span>
                </Link>
              );
            })}
          </div>

          <div className="mt-6 border border-foreground p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="label text-varsity">Collection Scope Simulator</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Slide from 1 model (Nike&apos;s single-shoe launch) up to 5 models for
                  multi-silhouette or future collections.
                </p>
              </div>
              <div className="flex items-center gap-1" role="group" aria-label="Select number of Air models">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setModelCount(n)}
                    className={`label border px-3 py-1.5 transition-colors ${
                      modelCount === n
                        ? "border-foreground bg-foreground text-background"
                        : "border-hairline text-muted-foreground hover:border-foreground hover:text-foreground"
                    }`}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-4">
              <input
                type="range"
                min={1}
                max={5}
                step={1}
                value={modelCount}
                onChange={(e) => setModelCount(Number(e.target.value))}
                aria-label="Number of Air models"
                className="w-full cursor-pointer accent-varsity"
              />
            </div>

            <dl className="mt-5 grid border border-foreground sm:grid-cols-3">
              <div className="min-w-0 border-b border-foreground p-4 sm:border-r sm:border-b-0">
                <dt className="label text-muted-foreground">Selected Air models</dt>
                <dd className="display mt-2 text-3xl sm:text-4xl">
                  {modelCount} {modelCount === 1 ? "Model" : "Models"}
                </dd>
                <p className="mt-1 text-xs text-muted-foreground">
                  {modelCount === 1
                    ? "Single locked icon for The 10,000"
                    : "Combined multi-model drop"}
                </p>
              </div>
              <div className="min-w-0 border-b border-foreground p-4 sm:border-r sm:border-b-0">
                <dt className="label text-muted-foreground">
                  Valid combinations ({PALETTE.length} colours × 6 zones × 3 finishes)
                </dt>
                <dd className="display mt-2 text-3xl sm:text-4xl">{fmt(activeCombos)}</dd>
                <p className="mt-1 text-xs text-muted-foreground">
                  {fmt(COMBOS_PER_SILHOUETTE)} per silhouette · {fmt(COMBOS_TOTAL)} max across 5
                </p>
              </div>
              <div className="min-w-0 p-4">
                <dt className="label text-muted-foreground">Global drop cap</dt>
                <dd className="display mt-2 text-3xl sm:text-4xl">
                  {fmt(EDITION_CAP)} <span className="text-xl text-muted-foreground">total</span>
                </dd>
                <p className="mt-1 text-xs text-muted-foreground">
                  {modelCount === 1
                    ? "100% dedicated to the chosen silhouette"
                    : `Shared across ${modelCount} models, split dynamically by customer demand`}
                </p>
              </div>
            </dl>
          </div>
        </div>
      </section>

      {/* 05 · Preview */}
      <section>
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-20">
          <SectionLabel index="05">Rules engine proof</SectionLabel>
          <h2 className="display mt-6 text-5xl sm:text-6xl">
            {previewDiff?.differingZones.length ?? 0} of 6 zones differ. Same locked silhouette.
          </h2>
          <div className="mt-8 grid border border-foreground md:grid-cols-2">
            {[PREVIEW_A, PREVIEW_B].map((edition, i) => (
              <div key={i} className={i === 0 ? "border-b border-foreground p-4 sm:p-6 md:border-r md:border-b-0" : "p-4 sm:p-6"}>
                <p className="label text-muted-foreground">Air Jordan 1 · Edition {i === 0 ? "A" : "B"}</p>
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
                Open Studio <ArrowRight />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link to="/archive">View Collection</Link>
            </Button>
          </div>
        </div>
      </section>
    </main>
  );
}
