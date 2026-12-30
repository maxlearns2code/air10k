import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight, Check, Copy, Loader2, LogOut } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { EditionCardButton } from "@/components/air10k/EditionCardButton";
import { SectionLabel } from "@/components/air10k/parts";
import { Silhouette } from "@/components/silhouettes";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getCategory, getFinish } from "@/lib/air10k/catalog";
import { claimPaidEdition } from "@/lib/air10k/local-store";
import { sessionQuery } from "@/lib/air10k/queries";
import { formatEditionNumber } from "@/lib/air10k/rules";
import {
  rememberOwnerKey,
  saveDemoUser,
  signOutDemoSession,
  useDemoUser,
  useOwnerKeys,
  useRollSession,
} from "@/lib/roll-session";

const TITLE = "My Account — Air10K";
const DESCRIPTION =
  "Your demo shopper account: view purchased Air10K pairs, claim certificates, and open transferable owner links.";

export const Route = createFileRoute("/account")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
    ],
  }),
  component: AccountPage,
});

function AccountPage() {
  const navigate = useNavigate();
  const sessionId = useRollSession();
  const queryClient = useQueryClient();
  const demoUser = useDemoUser();
  const ownerKeys = useOwnerKeys();
  const [editingProfile, setEditingProfile] = useState(false);
  const [nameInput, setNameInput] = useState(demoUser.name);
  const [emailInput, setEmailInput] = useState(demoUser.email);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const session = useQuery({
    ...sessionQuery(sessionId ?? "", 200),
    enabled: sessionId !== null,
  });

  const boughtPairs = (session.data?.pairs ?? []).filter((p) => p.status === "bought");
  const claimedPairs = boughtPairs.filter((p) => p.claimed);
  const unclaimedPairs = boughtPairs.filter((p) => !p.claimed);

  const claimMutation = useMutation({
    mutationFn: async (pairId: string) => {
      if (!sessionId) throw new Error("Session not ready");
      return claimPaidEdition(sessionId, pairId);
    },
    onSuccess: (result) => {
      if (result.ok && result.pair.editionNumber !== null) {
        rememberOwnerKey(result.pair.editionNumber, result.ownerKey);
        toast(`Claimed ${formatEditionNumber(result.pair.editionNumber)} — certificate & owner link unlocked.`);
      } else {
        toast("This edition could not be claimed.");
      }
      void queryClient.invalidateQueries({ queryKey: ["air10k"] });
    },
  });

  const handleClaimAll = () => {
    if (!sessionId) return;
    let count = 0;
    for (const p of unclaimedPairs) {
      const res = claimPaidEdition(sessionId, p.id);
      if (res.ok && res.pair.editionNumber !== null) {
        rememberOwnerKey(res.pair.editionNumber, res.ownerKey);
        count += 1;
      }
    }
    if (count > 0) {
      toast(`Claimed ${count} editions — certificates & owner links unlocked.`);
      void queryClient.invalidateQueries({ queryKey: ["air10k"] });
    }
  };

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:py-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <SectionLabel index="Shopper">Demo Account</SectionLabel>
          <h1 className="display mt-4 text-5xl sm:text-7xl">{demoUser.name}</h1>
          <p className="label mt-2 text-muted-foreground">{demoUser.email}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            onClick={() => {
              setNameInput(demoUser.name);
              setEmailInput(demoUser.email);
              setEditingProfile((v) => !v);
            }}
          >
            {editingProfile ? "Close profile" : "Edit demo profile"}
          </Button>
          <Button asChild variant="varsity">
            <Link to="/app">
              Open Studio <ArrowRight />
            </Link>
          </Button>
          <Button
            variant="outline"
            onClick={() => {
              signOutDemoSession();
              void queryClient.invalidateQueries({ queryKey: ["air10k"] });
              toast("Signed out of demo account.");
              void navigate({ to: "/app" });
            }}
          >
            <LogOut /> Log out
          </Button>
        </div>
      </div>

      {editingProfile && (
        <form
          className="mt-6 grid gap-4 border border-foreground p-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end"
          onSubmit={(e) => {
            e.preventDefault();
            saveDemoUser({ name: nameInput.trim() || demoUser.name, email: emailInput.trim() || demoUser.email });
            setEditingProfile(false);
            toast("Demo shopper profile updated.");
          }}
        >
          <div className="space-y-1.5">
            <Label htmlFor="account-name" className="label">Name</Label>
            <Input
              id="account-name"
              required
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              className="rounded-none"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="account-email" className="label">Email</Label>
            <Input
              id="account-email"
              type="email"
              required
              value={emailInput}
              onChange={(e) => setEmailInput(e.target.value)}
              className="rounded-none"
            />
          </div>
          <Button type="submit">Save profile</Button>
        </form>
      )}

      <dl className="mt-8 grid grid-cols-1 border border-foreground sm:grid-cols-3">
        <div className="border-b border-foreground p-4 sm:border-r sm:border-b-0">
          <dt className="label text-muted-foreground">Purchased pairs</dt>
          <dd className="display mt-2 text-4xl">{boughtPairs.length}</dd>
        </div>
        <div className="border-b border-foreground p-4 sm:border-r sm:border-b-0">
          <dt className="label text-muted-foreground">Claimed certificates</dt>
          <dd className="display mt-2 text-4xl">{claimedPairs.length}</dd>
        </div>
        <div className="p-4">
          <dt className="label text-muted-foreground">Waiting to claim</dt>
          <dd className="display mt-2 text-4xl text-varsity">{unclaimedPairs.length}</dd>
        </div>
      </dl>

      {unclaimedPairs.length > 1 && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border border-varsity p-4">
          <p className="text-sm">
            You have <span className="font-medium">{unclaimedPairs.length}</span> purchased pairs waiting to be claimed.
          </p>
          <Button variant="varsity" onClick={handleClaimAll}>
            Claim All ({unclaimedPairs.length})
          </Button>
        </div>
      )}

      <section className="mt-8" aria-label="Purchased pairs">
        <div className="flex items-end justify-between border-b border-foreground pb-3">
          <h2 className="display text-3xl sm:text-4xl">My Purchases &amp; Certificates</h2>
          <span className="label text-muted-foreground">Simulated localStorage account</span>
        </div>

        {boughtPairs.length === 0 ? (
          <div className="mt-8 border border-hairline p-8 text-center">
            <p className="display text-3xl">No purchased pairs yet</p>
            <p className="mt-2 text-sm text-muted-foreground">
              Roll editions in The Studio and complete demo checkout to see your pairs and certificates here.
            </p>
            <Button asChild variant="varsity" className="mt-6">
              <Link to="/app">
                Open Studio <ArrowRight />
              </Link>
            </Button>
          </div>
        ) : (
          <ul className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {boughtPairs.map((pair) => {
              const ownerKey =
                pair.editionNumber !== null ? ownerKeys[String(pair.editionNumber)] : undefined;
              const ownerUrl =
                pair.claimed && pair.editionNumber !== null && ownerKey
                  ? `${window.location.origin}/edition/${pair.editionNumber}?key=${ownerKey}`
                  : null;

              return (
                <li key={pair.id} className="flex flex-col border border-foreground">
                  <div className="flex items-center justify-between border-b border-foreground px-4 py-2">
                    <span className="label">
                      {pair.editionNumber !== null ? formatEditionNumber(pair.editionNumber) : "Edition"} / 10,000
                    </span>
                    <span className={pair.claimed ? "label text-foreground" : "label text-varsity"}>
                      {pair.claimed ? "Claimed" : "Ready to claim"}
                    </span>
                  </div>

                  <div className="p-4">
                    <Silhouette category={pair.category} zones={pair.zones} className="w-full" title={pair.name} />
                    <p className="label mt-3 text-muted-foreground">
                      {getCategory(pair.category).name} · {getFinish(pair.finish).name}
                    </p>
                    <h3 className="display mt-1 text-3xl">{pair.name}</h3>
                    <p className="spec mt-1 text-muted-foreground">{pair.comboId}</p>
                    <p className="mt-2 text-xs text-muted-foreground">
                      Buyer: {pair.buyerName ?? demoUser.name}
                      {pair.size ? ` · ${pair.size}` : ""}
                    </p>
                  </div>

                  <div className="mt-auto flex flex-col gap-3 border-t border-foreground p-4">
                    {!pair.claimed ? (
                      <Button
                        variant="varsity"
                        disabled={claimMutation.isPending}
                        onClick={() => claimMutation.mutate(pair.id)}
                      >
                        {claimMutation.isPending && <Loader2 className="animate-spin" />}
                        Claim Edition {formatEditionNumber(pair.editionNumber ?? 0)}
                      </Button>
                    ) : (
                      <>
                        <EditionCardButton pair={pair} caption="Edition certificate" />
                        {ownerUrl && (
                          <div className="flex flex-wrap gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              className="flex-1"
                              onClick={() => {
                                void navigator.clipboard.writeText(ownerUrl).then(() => {
                                  setCopiedId(pair.id);
                                  setTimeout(() => setCopiedId(null), 2_000);
                                });
                              }}
                            >
                              {copiedId === pair.id ? <Check /> : <Copy />}
                              {copiedId === pair.id ? "Copied" : "Copy link"}
                            </Button>
                            <Button size="sm" variant="outline" className="flex-1" asChild>
                              <a href={ownerUrl}>
                                Transfer / Owner <ArrowUpRight className="size-3" />
                              </a>
                            </Button>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </main>
  );
}
