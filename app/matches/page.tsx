"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AppShell } from "@/components/app-shell";
import { useApp } from "@/context/app-context";
import { getMatches } from "@/services/dating-service";
import type { Match } from "@/lib/types";

export default function MatchesPage() {
  const { user } = useApp();
  const [matches, setMatches] = useState<Match[]>([]);

  useEffect(() => {
    if (!user) return;
    getMatches(user.id).then(setMatches);
  }, [user]);

  return (
    <AppShell>
      <h1 className="mb-4 text-xl font-semibold">Your matches</h1>
      <div className="space-y-3">
        {matches.map((match) => (
          <Link key={match.id} href={`/chat/${match.id}`} className="block rounded-xl border p-4">
            <p className="font-medium">Match {match.id.slice(0, 8)}</p>
            <p className="text-sm opacity-70">Open chat</p>
          </Link>
        ))}
        {!matches.length ? <p className="text-sm opacity-70">No matches yet.</p> : null}
      </div>
    </AppShell>
  );
}
