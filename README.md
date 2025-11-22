# ChatBotRadio

A Raspberry Pi-friendly, single-server chat app with synchronized music rooms. The Express backend exposes REST endpoints, a Socket.IO control plane, and also serves the bundled Vite + React client.

## Architecture

- **Monorepo** with npm workspaces (`server` + `client`) orchestrated from the root package.
- **Server** (`server/`): TypeScript-powered Express + Socket.IO stack that handles room management, play counts (stored in-memory for now), Postgres health checks, and serves the compiled frontend.
- **Client** (`client/`): Vite + React with small, composable components, a `SocketProvider`, Dexie-powered local DB for caching MP3 metadata, and a layout that stays full-screen on both desktop and mobile.

## Running locally

```bash
npm install
npm run dev      # spawns both server and client (uses concurrently)
```

If you prefer to run the workspaces separately:

```bash
npm run dev:server
npm run dev:client
```

For production builds:

```bash
npm run build
npm start        # serves the built server and static client bundle
```

## Server configuration

The server expects the following environment variables (defaults listed):

| Variable       | Default                          | Purpose |
|----------------|----------------------------------|---------|
| `PORT`         | `4000`                           | HTTP port for Express/Socket.IO |
| `DATABASE_URL` | `postgres://localhost/postgres` | PostgreSQL connection string for health checks |

## Client UX notes

- The layout is pinned to the viewport with no page scroll; the chat panel internally scrolls when messages overflow.
- Playlist interaction emits `playlist:select`, which increments the server's play counter and broadcasts `audio:play` to the room.
- The player panel exposes quick seek + pause controls, and all socket events stay in sync across connected clients.
- Dexie-powered `useLocalDb` caches selected songs, which makes it easy for future offline playback or downloads.

## Socket surface area

| Event             | Description |
|-------------------|-------------|
| `room:join`       | Join a chat room and receive playlist/chat history |
| `room:joined`     | Server response with current playlist metadata |
| `chat:message`    | Broadcasts a message to the room |
| `chat:history`    | Initial chat snapshot when joining a room |
| `playlist:select` | Signal that a song should be played by everyone in the room |
| `audio:play`      | Emits the currently playing track + play count |
| `audio:pause`     | Pauses playback for the room |
| `audio:seek`      | Seeks to a specific position and mirrors it across clients |

## PostgreSQL expectations

The backend only requires Postgres for the health endpoint (`/api/db/ready`), which executes `SELECT NOW()`. This keeps the stack lightweight for Raspberry Pi deployment while preparing the project for real schema-driven data (playlist metadata, play counts, etc.).
