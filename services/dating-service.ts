import { insforge } from "@/lib/insforge";
import type { ChatMessage, DiscoveryCard, Match, Profile } from "@/lib/types";

function distanceKm(lat1: number, lon1: number, lat2: number, lon2: number) {
  const toRad = (n: number) => (n * Math.PI) / 180;
  const r = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  return r * (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

export async function upsertProfile(profile: Partial<Profile>) {
  return insforge.database.from("profiles").upsert([profile]).select().single();
}

export async function getMyProfile(userId: string) {
  return insforge.database.from("profiles").select("*").eq("user_id", userId).maybeSingle();
}

export async function uploadPhoto(userId: string, file: File) {
  const ext = file.name.split(".").pop() || "jpg";
  const path = `${userId}/${Date.now()}.${ext}`;
  const { data, error } = await insforge.storage.from("profile-images").upload(path, file);
  if (error || !data) return { data: null, error };
  return insforge.database
    .from("profile_photos")
    .insert([{ user_id: userId, image_url: data.url, image_key: data.key }])
    .select()
    .single();
}

export async function getDiscoveryFeed(userId: string, limit = 15): Promise<DiscoveryCard[]> {
  const [{ data: me }, { data: profiles }, { data: likes }] = await Promise.all([
    insforge.database.from("profiles").select("*").eq("user_id", userId).single(),
    insforge.database.from("profiles").select("*").neq("user_id", userId).limit(limit * 4),
    insforge.database.from("likes").select("to_user_id").eq("from_user_id", userId),
  ]);

  const excluded = new Set((likes ?? []).map((l: { to_user_id: string }) => l.to_user_id));

  const mapped = (profiles ?? [])
    .filter((p: Profile) => !excluded.has(p.user_id))
    .map((p: Profile) => ({
      ...p,
      photos: [],
      distance_km:
        me?.latitude && me?.longitude && p.latitude && p.longitude
          ? distanceKm(me.latitude, me.longitude, p.latitude, p.longitude)
          : 9999,
    }))
    .sort((a: DiscoveryCard, b: DiscoveryCard) => a.distance_km - b.distance_km)
    .slice(0, limit);

  for (const card of mapped) {
    const { data: photos } = await insforge.database
      .from("profile_photos")
      .select("*")
      .eq("user_id", card.user_id)
      .order("sort_order");
    card.photos = photos ?? [];
  }

  return mapped.sort(() => Math.random() - 0.5);
}

export async function swipe(fromUserId: string, toUserId: string, direction: "like" | "pass") {
  if (fromUserId === toUserId) {
    return { error: { message: "You cannot swipe yourself." } };
  }
  const { error } = await insforge.database
    .from("likes")
    .upsert([{ from_user_id: fromUserId, to_user_id: toUserId, direction }]);
  if (error) return { error };
  if (direction !== "like") return { match: null, error: null };

  const { data: reverseLike } = await insforge.database
    .from("likes")
    .select("*")
    .eq("from_user_id", toUserId)
    .eq("to_user_id", fromUserId)
    .eq("direction", "like")
    .maybeSingle();

  if (!reverseLike) return { match: null, error: null };

  const user1 = [fromUserId, toUserId].sort()[0];
  const user2 = [fromUserId, toUserId].sort()[1];

  const { data: match, error: matchError } = await insforge.database
    .from("matches")
    .upsert([{ user1_id: user1, user2_id: user2 }])
    .select()
    .single();

  return { match, error: matchError };
}

export async function getMatches(userId: string): Promise<Match[]> {
  const { data } = await insforge.database
    .from("matches")
    .select("*")
    .or(`user1_id.eq.${userId},user2_id.eq.${userId}`)
    .order("created_at", { ascending: false });
  return data ?? [];
}

export async function getMessages(matchId: string): Promise<ChatMessage[]> {
  const { data } = await insforge.database
    .from("messages")
    .select("*")
    .eq("match_id", matchId)
    .order("created_at");
  return data ?? [];
}

export async function sendMessage(matchId: string, senderId: string, content: string) {
  const { data, error } = await insforge.database
    .from("messages")
    .insert([{ match_id: matchId, sender_id: senderId, content }])
    .select()
    .single();
  if (error || !data) return { data, error };
  await insforge.realtime.publish(`chat:${matchId}`, "new_message", data);
  return { data, error: null };
}
