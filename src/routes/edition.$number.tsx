import { useMutation, useQuery } from "@tanstack/react-query";
import { createFileRoute, Link, notFound, type ErrorComponentProps } from "@tanstack/react-router";
import { Check, Copy, Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { EditionCardButton } from "@/components/air10k/EditionCardButton";
import { SectionLabel, ZoneSpecReadout } from "@/components/air10k/parts";
import { Silhouette } from "@/components/silhouettes";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { EDITION_CAP, getCategory } from "@/lib/air10k/catalog";
import { ownerQuery } from "@/lib/air10k/queries";
import { formatEditionNumber } from "@/lib/air10k/rules";
import { transferEdition } from "@/lib/air10k/local-store";
import { forgetOwnerKey } from "@/lib/roll-session";

function parseNumber(raw: string): number {
  const n = Number(raw);
  if (!Number.isInteger(n) || n < 1 || n > EDITION_CAP) throw notFound();
  return n;
}

export const Route = createFileRoute("/edition/$number")({
  validateSearch: (search: Record<string, unknown>): { key?: string } => {
    const key = search["key"];
    return typeof key === "string" && key.length > 0 ? { key } : {};
  },
  loaderDeps: ({ search }) => ({ key: search.key }),
  loader: ({ context, params, deps }) =>
    context.queryClient.ensureQueryData(ownerQuery(parseNumber(params.number), deps.key)),
  head: ({ params }) => {
    const title = `Edition #${params.number.padStart(5, "0")} — Air10K owner page`;
    const description = "Private owner page for a claimed Air10K edition.";
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary" },
        // Private page: keep it out of search results and never leak the key to other sites.
        { name: "robots", content: "noindex, nofollow" },
        { name: "referrer", content: "no-referrer" },
      ],
    };
  },
  component: OwnerPage,
  errorComponent: ({ error }: ErrorComponentProps) => (
    <p className="spec p-8">
      This page could not load: {error instanceof Error ? error.message : "unknown error"}
    </p>
  ),
  notFoundComponent: () => (
    <main className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <h1 className="display text-6xl">No such edition</h1>
      <p className="mt-4">Edition numbers run from 1 to 10,000.</p>
    </main>
  ),
});

function OwnerPage() {
  const params = Route.useParams();
  const { key } = Route.useSearch();
  const number = parseNumber(params.number);
  const { data } = useQuery({ ...ownerQuery(number, key), initialData: Route.useLoaderData() });
  const [handover, setHandover] = useState<{ url: string; ownerNumber: number } | null>(null);
  const [copied, setCopied] = useState(false);

  const transferMutation = useMutation({
    mutationFn: async () => {
      if (!key) throw new Error("No key");
      return transferEdition(number, key);
    },
    onSuccess: (result) => {
      if (!result.ok) {
        toast("This owner link is no longer valid, so nothing was transferred.");
        return;
      }
      forgetOwnerKey(number);
      setHandover({
        url: `${window.location.origin}/edition/${number}?key=${result.newKey}`,
        ownerNumber: result.ownerNumber,
      });
    },
    onError: () => toast("The transfer did not go through. You still hold this pair."),
  });

  if (!data.valid) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <SectionLabel index={formatEditionNumber(number)}>Owner page</SectionLabel>
        <h1 className="display mt-6 text-5xl sm:text-7xl">This owner link is no longer valid</h1>
        <p className="mt-6 max-w-xl">
          The key is missing, wrong, or was replaced when the pair changed hands. Ask the current owner for
          the new link.
        </p>
        <Button asChild variant="outline" className="mt-8">
          <Link to="/">Back to Air10K</Link>
        </Button>
      </main>
    );
  }

  const { pair, ownerNumber } = data;
  return (
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:py-12">
      <SectionLabel index="Simulation">Owner page (local prototype)</SectionLabel>
      <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
        <h1 className="display text-6xl sm:text-8xl">
          {formatEditionNumber(number)} <span className="text-3xl text-muted-foreground">/ 10,000</span>
        </h1>
        <p className="display border border-foreground px-3 py-2 text-3xl" data-testid="owner-number">
          Owner #{handover ? handover.ownerNumber - 1 : ownerNumber}
          {handover && <span className="label ml-2 text-varsity">Former</span>}
        </p>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <section className="border border-foreground">
          <div className="px-4 py-6 sm:px-8">
            <Silhouette category={pair.category} zones={pair.zones} className="w-full" title={pair.name} />
          </div>
          <div className="border-t border-foreground p-4">
            <p className="label text-muted-foreground">
              {getCategory(pair.category).name} — SKU {pair.comboId}
            </p>
            <h2 className="display mt-2 text-4xl">{pair.name}</h2>
            <p className="mt-2 text-sm">{pair.story}</p>
            {pair.buyerName && (
              <p className="label mt-3 text-muted-foreground">
                Original buyer: {pair.buyerName}
                {pair.size ? ` · ${pair.size}` : ""}
              </p>
            )}
          </div>
        </section>

        <div className="flex flex-col gap-6">
          <ZoneSpecReadout edition={pair} />
          <EditionCardButton pair={pair} caption="Edition certificate" />

          {handover ? (
            <section className="border border-varsity p-4" aria-label="Handover">
              <h2 className="display text-3xl">Passed to Owner #{handover.ownerNumber}</h2>
              <p className="mt-2 text-sm">
                Your link has stopped working. Send this new link to the next owner — it is shown only once.
              </p>
              <p className="spec mt-3 break-all border border-hairline bg-secondary p-2" data-testid="new-owner-link">
                {handover.url}
              </p>
              <Button
                className="mt-3"
                variant="outline"
                onClick={() => {
                  void navigator.clipboard.writeText(handover.url).then(() => {
                    setCopied(true);
                    setTimeout(() => setCopied(false), 2_000);
                  });
                }}
              >
                {copied ? <Check /> : <Copy />} {copied ? "Copied" : "Copy new link"}
              </Button>
            </section>
          ) : (
            <section className="border border-foreground p-4" aria-label="Transfer">
              <h2 className="label">Transfer Ownership (Simulated)</h2>
              <p className="mt-2 text-sm">
                This portfolio demo simulates ownership transfer locally in your browser&apos;s{" "}
                <code>localStorage</code> rather than a server database. Passing this pair on rotates the
                local key: this link stops working at once and the next holder becomes Owner #{ownerNumber + 1}.
              </p>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button className="mt-4" disabled={transferMutation.isPending}>
                    {transferMutation.isPending && <Loader2 className="animate-spin" />}
                    Transfer Ownership
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent className="rounded-none border-foreground">
                  <AlertDialogHeader>
                    <AlertDialogTitle className="display text-3xl">
                      Pass {formatEditionNumber(number)} to Owner #{ownerNumber + 1}?
                    </AlertDialogTitle>
                    <AlertDialogDescription>
                      Your link will stop working immediately. You will get one new link to hand to the next
                      owner. This cannot be undone.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel className="rounded-none">Keep it</AlertDialogCancel>
                    <AlertDialogAction className="rounded-none" onClick={() => transferMutation.mutate()}>
                      Confirm transfer
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </section>
          )}
        </div>
      </div>
    </main>
  );
}
