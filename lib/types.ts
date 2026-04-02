export type AppUser = {
  id: string;
  email: string;
  profile?: Record<string, unknown>;
};

export type Profile = {
  user_id: string;
  name: string;
  bio: string;
  age: number;
  gender: string;
  location: string;
  latitude: number | null;
  longitude: number | null;
  interests: string[];
  avatar_url: string | null;
};

export type ProfilePhoto = {
  id: string;
  user_id: string;
  image_url: string;
  image_key: string;
  sort_order: number;
};

export type DiscoveryCard = Profile & {
  photos: ProfilePhoto[];
  distance_km: number;
};

export type Match = {
  id: string;
  user1_id: string;
  user2_id: string;
  created_at: string;
};

export type ChatMessage = {
  id: string;
  match_id: string;
  sender_id: string;
  content: string;
  read_at: string | null;
  created_at: string;
};
