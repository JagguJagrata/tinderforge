# TinderForge (InsForge + Next.js)

Production-oriented Tinder-style dating app scaffold with:

- Next.js App Router + TypeScript
- Tailwind CSS 3.4
- React Context state and session handling
- InsForge auth, database, storage, realtime integration

## Features Implemented

- Email/password sign up + sign in
- Google OAuth trigger
- Session check (`getCurrentUser`) + protected app shell
- Profile create/edit with bio, age, gender, location, interests
- Multi-photo upload to InsForge Storage (`profile-images` bucket)
- Swipe deck (like/pass), self-swipe prevention, duplicate prevention via DB unique index
- Auto match creation on mutual like
- Match list + realtime chat channel per match
- Discovery feed prioritizing nearby users, excluding already swiped users, plus randomization
- Dark/light mode, loading skeletons, toasts, error handling

## Setup

1. Install dependencies
```bash
npm install
```

2. Create env file from example
```bash
cp .env.example .env.local
```

3. Apply database schema in InsForge using MCP `run-raw-sql`
   - Use SQL from `db/schema.sql`

4. Create storage bucket:
   - bucket name: `profile-images`
   - policy: public read for profile images (or signed URLs if preferred)

5. Run app
```bash
npm run dev
```

## Deploy (InsForge)

1. Build check:
```bash
npm run build
```
2. Use MCP `create-deployment` tool from project root.
3. Set env vars in deployment settings:
   - `NEXT_PUBLIC_INSFORGE_BASE_URL`
   - `NEXT_PUBLIC_INSFORGE_ANON_KEY`

## Structure

- `app/` routes (`discover`, `matches`, `chat/[matchId]`, `profile`, auth pages)
- `context/` global app context (auth state, theme, toasts)
- `services/` auth and domain services for dating features
- `lib/` InsForge client + shared types
- `db/schema.sql` deployment-ready schema and indexes
