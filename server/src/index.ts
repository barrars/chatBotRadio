import cors from "cors";
import dotenv from "dotenv";
import express, { Request, Response } from "express";
import { createServer } from "http";
import { join } from "path";
import { Server, Socket } from "socket.io";
import { Pool } from "pg";

dotenv.config();

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: true,
    methods: ["GET", "POST"],
  },
});

app.use(cors());
app.use(express.json());

const PORT = Number(process.env.PORT ?? 4000);
const DATABASE_URL = process.env.DATABASE_URL ?? "postgres://localhost/postgres";

const db = new Pool({ connectionString: DATABASE_URL });

type PlaylistItem = {
  id: string;
  title: string;
  artist: string;
  url: string;
  playCount: number;
};

type ChatMessage = {
  id: string;
  author: string;
  body: string;
  room: string;
  createdAt: string;
};

const roomPlaylistOverrides = new Map<string, PlaylistItem[]>();
const chatHistory = new Map<string, ChatMessage[]>([["global", []]]);
const playCounts = new Map<string, number>();

const defaultPlaylist: PlaylistItem[] = [
  {
    id: "one",
    title: "Night Swim",
    artist: "The Weekend",
    url: "https://storage.googleapis.com/demo-audio/track1.mp3",
    playCount: 0,
  },
  {
    id: "two",
    title: "Orbital Drift",
    artist: "Nova",
    url: "https://storage.googleapis.com/demo-audio/track2.mp3",
    playCount: 0,
  },
];

type RoomMeta = {
  name: string;
  playlist: PlaylistItem[];
};

const ensureRoom = (roomName: string): RoomMeta => {
  const playlist = roomPlaylistOverrides.get(roomName) ?? defaultPlaylist;
  if (!roomPlaylistOverrides.has(roomName)) {
    roomPlaylistOverrides.set(roomName, [...playlist]);
  }
  if (!chatHistory.has(roomName)) {
    chatHistory.set(roomName, []);
  }
  return { name: roomName, playlist: roomPlaylistOverrides.get(roomName)! };
};

io.on("connection", (socket: Socket) => {
  let currentRoom = "global";

  socket.on("room:join", (roomName: string) => {
    socket.join(roomName);
    socket.leave(currentRoom);
    currentRoom = roomName;
    const meta = ensureRoom(roomName);
    socket.emit("room:joined", meta);
    socket.emit("chat:history", chatHistory.get(roomName));
  });

  socket.on("chat:message", (message: ChatMessage) => {
    const room = message.room ?? currentRoom;
    const history = chatHistory.get(room) ?? [];
    const newHistory = [...history, message];
    chatHistory.set(room, newHistory.slice(-60));
    io.to(room).emit("chat:message", message);
  });

  socket.on("playlist:select", (item: PlaylistItem) => {
    const count = (playCounts.get(item.id) ?? item.playCount) + 1;
    playCounts.set(item.id, count);
    io.to(currentRoom).emit("audio:play", { item, playCount: count });
  });

  socket.on("audio:pause", () => {
    io.to(currentRoom).emit("audio:pause");
  });

  socket.on("audio:seek", (position: number) => {
    io.to(currentRoom).emit("audio:seek", position);
  });

  socket.on("disconnect", () => {
    socket.leave(currentRoom);
  });
});

app.get("/api/ping", (req: Request, res: Response) => {
  res.json({ ok: true, timestamp: new Date().toISOString() });
});

const rootClient = join(__dirname, "../../client/dist");
app.use(express.static(rootClient));

app.get("/api/rooms", async (req: Request, res: Response) => {
  const rooms = Array.from(roomPlaylistOverrides.keys());
  res.json({ rooms: rooms.length ? rooms : ["global"] });
});

app.get("/api/playlist/:room", async (req: Request, res: Response) => {
  const room = req.params.room || "global";
  const meta = ensureRoom(room);
  res.json({ playlist: meta.playlist });
});

app.get("/api/stats/play-counts", async (req: Request, res: Response) => {
  const payload = Array.from(playCounts.entries()).map(([id, count]) => ({ id, count }));
  res.json({ items: payload });
});

app.get("/api/db/ready", async (req: Request, res: Response) => {
  try {
    await db.query("SELECT NOW() as now");
    res.json({ connected: true });
  } catch (error) {
    res.status(500).json({ connected: false, error: (error as Error).message });
  }
});

app.use((req: Request, res: Response) => {
  res.sendFile(join(rootClient, "index.html"));
});

httpServer.listen(PORT, () => {
  console.log(`🚀 ChatBotRadio server listening on http://localhost:${PORT}`);
});
