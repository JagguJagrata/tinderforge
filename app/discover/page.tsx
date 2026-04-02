"use client";

import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { AppShell } from "@/components/app-shell";
import { useApp } from "@/context/app-context";
import { getDiscoveryFeed, swipe } from "@/services/dating-service";
import type { DiscoveryCard } from "@/lib/types";

export default function DiscoverPage() {
  const { user, notify } = useApp();
  const [cards, setCards] = useState<DiscoveryCard[]>([]);
  const [loading, setLoading] = useState(true);
  const [touchStart, setTouchStart] = useState<number | null>(null);

  useEffect(() => {
    if (!user) return;
    getDiscoveryFeed(user.id).then((data) => {
      setCards(data);
      setLoading(false);
    });
  }, [user]);

  const topCard = useMemo(() => cards[0], [cards]);

  async function performSwipe(direction: "like" | "pass") {
    if (!user || !topCard) return;
    const current = topCard;
    setCards((old) => old.slice(1));
    const { match, error } = await swipe(user.id, current.user_id, direction);
    if (error) notify(error.message, "error");
    if (match) notify("It's a match!");
    if (cards.length < 4) {
      const more = await getDiscoveryFeed(user.id);
      setCards((old) => [...old, ...more]);
    }
  }

  if (loading) {
    return <AppShell><div className="h-[70vh] animate-pulse rounded-xl bg-slate-200 dark:bg-slate-800" /></AppShell>;
  }

  return (
    <AppShell>
      <div className="mx-auto max-w-md">
        <h1 className="mb-4 text-xl font-semibold">Discover</h1>
        <div className="relative h-[520px] overflow-hidden rounded-2xl border">
          <AnimatePresence mode="wait">
            {topCard ? (
              <motion.div
                key={topCard.user_id}
                className="absolute inset-0 p-4"
                initial={{ x: 20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: -20, opacity: 0 }}
                onTouchStart={(e) => setTouchStart(e.changedTouches[0]?.clientX ?? null)}
                onTouchEnd={(e) => {
                  const end = e.changedTouches[0]?.clientX ?? 0;
                  if (touchStart == null) return;
                  const delta = end - touchStart;
                  if (delta > 50) void performSwipe("like");
                  if (delta < -50) void performSwipe("pass");
                }}
              >
                <div className="h-full rounded-xl bg-gradient-to-b from-pink-400 to-purple-600 p-4 text-white">
                  <h2 className="text-2xl font-bold">{topCard.name}, {topCard.age}</h2>
                  <p className="mt-2 text-sm">{topCard.location} • {Math.round(topCard.distance_km)} km away</p>
                  <p className="mt-4 line-clamp-5 text-sm">{topCard.bio}</p>
                  <p className="mt-4 text-xs opacity-80">{topCard.interests.join(" • ")}</p>
                </div>
              </motion.div>
            ) : (
              <div className="flex h-full items-center justify-center p-6 text-center text-sm">
                No more profiles for now. Pull to refresh later.
              </div>
            )}
          </AnimatePresence>
        </div>
        <div className="mt-4 flex justify-center gap-3">
          <button onClick={() => void performSwipe("pass")} className="rounded-full border px-5 py-2">Pass</button>
          <button onClick={() => void performSwipe("like")} className="rounded-full bg-pink-600 px-5 py-2 text-white">Like</button>
        </div>
      </div>
    </AppShell>
  );
}
