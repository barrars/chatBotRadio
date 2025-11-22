Below is a **ready-to-use `AGENTS.md` file** tailored for GitHub Copilot Agents / GitHub Workspace Agents.
It describes the project architecture, scaffolding steps, and the responsibilities of each agent.
You can paste it directly into your repo and adjust as needed.

---

# **AGENTS.md**

## **Project: Socket-Driven Music Chat App (Vite + React + Express + PostgreSQL)**

This project is a real-time chat application with synchronized music playback, powered by a unified Express backend that also serves a Vite/React frontend. Users join chat rooms, listen to shared or personal playlists, and maintain local music libraries. The backend will run comfortably on a Raspberry Pi using PostgreSQL for persistent storage.

This document defines the responsibilities, capabilities, and boundaries of the project’s **AI Agents** to support development, refactoring, and feature evolution.

---

# **Primary Goals**

* Scaffold a **single Express server** that:

  * Serves backend REST endpoints
  * Serves the compiled Vite+React frontend
  * Handles WebSockets for chat + room audio sync
* Implement a **Vite + React** frontend:

  * Small, modular components
  * Local DB for caching MP3 files & play metadata
  * UI for chat + playlist + audio player
* Implement **socket rooms/channels**:

  * Chat messaging
  * Synchronized music playback events
* Support **multiple user playlists**, local MP3 storage, and play counts
* Store persistent data in **PostgreSQL**
* Run efficiently on **Raspberry Pi**

---

# **Agents Overview**

This repo uses multiple agents, each with a narrow responsibility.
Agents should **not** duplicate effort and should **not** change files outside their domain without explicit instruction.

## **1. Scaffold Agent**

**Purpose:** Create and maintain the initial project structure.

**Responsibilities:**

* Generate the initial folder layout:

  ```
  /server
    ├── index.ts
    ├── socket.ts
    ├── routes/
    ├── db/
    └── static-build/

  /client
    ├── index.html
    ├── src/
      ├── main.tsx
      ├── App.tsx
      ├── components/
      ├── hooks/
      └── lib/
  ```

* Initialize:

  * Express + Socket.IO backend
  * Vite + React frontend with TypeScript
  * Shared types folder `/types/`
* Configure single-server hosting (Express serves `client/dist`)
* Create example REST endpoint + example socket event
* Ensure compatibility with Raspberry Pi environment (Node 20+ ARM)

**Forbidden:**

* Writing detailed business logic
* Creating UI beyond placeholders
* Configuring database models (reserved for Database Agent)

---

## **2. Frontend Agent**

**Purpose:** Develop the React application.

**Responsibilities:**

* Maintain small, composable components
* Implement:

  * Chat panel
  * Room selector
  * Playlist component
  * Audio player with socket-driven controls
* Manage:

  * WebSocket hooks (`useSocket`)
  * App-level state using context or Zustand
  * Local DB for MP3 caching (IndexedDB via Dexie or similar)
* Provide TypeScript interfaces to `/types`

**Forbidden:**

* Writing or modifying backend files
* Creating raw SQL or database logic
* Modifying socket server code

---

## **3. Backend Agent**

**Purpose:** Handle all server-side logic excluding database concerns.

**Responsibilities:**

* Express route definitions
* Socket.IO setup:

  * User rooms
  * Music playback events (play/pause/seek)
  * Chat messaging
* Playlist management endpoints
* Middleware, logging, environment handling

**Key Socket Events:**

```
chat:message
room:join
room:leave
audio:play
audio:pause
audio:seek
playlist:update
```

**Forbidden:**

* Editing frontend code
* Creating SQL schema
* Directly managing persistent storage (handled by Database Agent)

---

## **4. Database Agent**

**Purpose:** Handle all PostgreSQL schema design, migrations, and data access patterns.

**Responsibilities:**

* Design DB tables:

  * `users`
  * `rooms`
  * `messages`
  * `playlists`
  * `playlist_items`
  * `songs` (including play_count)
* Manage ORM or query layer (Drizzle, Knex, or pg)
* Write migrations
* Ensure compatibility with Raspberry Pi PostgreSQL
* Provide typed interfaces in `/types`

**Forbidden:**

* UI code
* Socket server logic
* Scaffolding or project structure decisions

---

## **5. Audio/Media Agent**

**Purpose:** Manage audio transformation, storage, and playback logic (excluding UI).

**Responsibilities:**

* Define MP3 metadata extraction workflow
* Provide utilities for handling audio playback synchronization signals
* Provide hashing or dedup logic for MP3 files
* Define strategy for local caching vs. server-stored files

**Forbidden:**

* Writing UI audio player components
* Managing socket events directly
* Writing SQL schemas

---

## **6. Documentation Agent**

**Purpose:** Improve README, API docs, diagrams, and onboarding guides.

**Responsibilities:**

* Keep architecture docs updated
* Provide simple onboarding steps:

  * `npm install`
  * `npm run dev` (combined server + client)
* Maintain API reference files
* Write diagrams (Mermaid) for:

  * System architecture
  * Socket event flow
  * Audio sync timing

**Forbidden:**

* Modifying application code
* Creating new business logic

---

# **Guiding Principles**

### **Single Server Architecture**

The Express server is the source of truth:

* Hosts API endpoints
* Hosts compiled Vite bundle
* Hosts WebSocket server
* Uses PostgreSQL for persistent storage

### **Small, Simple React Components**

All components must:

* Be single-responsibility
* Use hooks for socket connections
* Use context or Zustand for global state
* Avoid storing unnecessary server data locally

### **Socket-First Mentality**

Realtime is core to the experience:

* Chat messages travel via sockets
* Playback commands travel via sockets
* Room changes travel via sockets

### **Local DB for MP3 Caching**

Local IndexedDB stores:

* Downloaded MP3s
* Play counts (synced to server when online)
* Cached metadata

---

# **Initial Feature Milestones**

## **Milestone 1 — Scaffolding (Scaffold Agent)**

* [ ] Vite + React setup
* [ ] Express backend setup
* [ ] Socket.IO server + test client hook
* [ ] Static serving of built client
* [ ] Example API endpoint `/api/ping`

## **Milestone 2 — Minimal Chat**

* [ ] Rooms
* [ ] Chat messages
* [ ] User connection tracking

## **Milestone 3 — Audio Sync**

* [ ] Audio UI component
* [ ] Socket events for play/pause
* [ ] Basic playlist UI

## **Milestone 4 — Database Connection**

* [ ] PostgreSQL schema
* [ ] Playlist + song records
* [ ] Play count tracking

---

# **How Agents Should Collaborate**

* Each agent **only touches files in their assigned domain**
* Agents must request schema/types from the Database Agent instead of inventing new fields
* Frontend Agent must request socket event names from Backend Agent before using them
* Backend Agent must rely on Database Agent for all persistent operations

---

# **End of Agents Specification**
