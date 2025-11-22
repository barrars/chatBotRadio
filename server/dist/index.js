"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const cors_1 = __importDefault(require("cors"));
const dotenv_1 = __importDefault(require("dotenv"));
const express_1 = __importDefault(require("express"));
const http_1 = require("http");
const path_1 = require("path");
const socket_io_1 = require("socket.io");
const pg_1 = require("pg");
dotenv_1.default.config();
const app = (0, express_1.default)();
const httpServer = (0, http_1.createServer)(app);
const io = new socket_io_1.Server(httpServer, {
    cors: {
        origin: true,
        methods: ["GET", "POST"],
    },
});
app.use((0, cors_1.default)());
app.use(express_1.default.json());
const PORT = Number(process.env.PORT ?? 4000);
const DATABASE_URL = process.env.DATABASE_URL ?? "postgres://localhost/postgres";
const db = new pg_1.Pool({ connectionString: DATABASE_URL });
const roomPlaylistOverrides = new Map();
const chatHistory = new Map([["global", []]]);
const playCounts = new Map();
const defaultPlaylist = [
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
const ensureRoom = (roomName) => {
    const playlist = roomPlaylistOverrides.get(roomName) ?? defaultPlaylist;
    if (!roomPlaylistOverrides.has(roomName)) {
        roomPlaylistOverrides.set(roomName, [...playlist]);
    }
    if (!chatHistory.has(roomName)) {
        chatHistory.set(roomName, []);
    }
    return { name: roomName, playlist: roomPlaylistOverrides.get(roomName) };
};
io.on("connection", (socket) => {
    let currentRoom = "global";
    socket.on("room:join", (roomName) => {
        socket.join(roomName);
        socket.leave(currentRoom);
        currentRoom = roomName;
        const meta = ensureRoom(roomName);
        socket.emit("room:joined", meta);
        socket.emit("chat:history", chatHistory.get(roomName));
    });
    socket.on("chat:message", (message) => {
        const room = message.room ?? currentRoom;
        const history = chatHistory.get(room) ?? [];
        const newHistory = [...history, message];
        chatHistory.set(room, newHistory.slice(-60));
        io.to(room).emit("chat:message", message);
    });
    socket.on("playlist:select", (item) => {
        const count = (playCounts.get(item.id) ?? item.playCount) + 1;
        playCounts.set(item.id, count);
        io.to(currentRoom).emit("audio:play", { item, playCount: count });
    });
    socket.on("audio:pause", () => {
        io.to(currentRoom).emit("audio:pause");
    });
    socket.on("audio:seek", (position) => {
        io.to(currentRoom).emit("audio:seek", position);
    });
    socket.on("disconnect", () => {
        socket.leave(currentRoom);
    });
});
app.get("/api/ping", (req, res) => {
    res.json({ ok: true, timestamp: new Date().toISOString() });
});
const rootClient = (0, path_1.join)(__dirname, "../../client/dist");
app.use(express_1.default.static(rootClient));
app.get("/api/rooms", async (req, res) => {
    const rooms = Array.from(roomPlaylistOverrides.keys());
    res.json({ rooms: rooms.length ? rooms : ["global"] });
});
app.get("/api/playlist/:room", async (req, res) => {
    const room = req.params.room || "global";
    const meta = ensureRoom(room);
    res.json({ playlist: meta.playlist });
});
app.get("/api/stats/play-counts", async (req, res) => {
    const payload = Array.from(playCounts.entries()).map(([id, count]) => ({ id, count }));
    res.json({ items: payload });
});
app.get("/api/db/ready", async (req, res) => {
    try {
        await db.query("SELECT NOW() as now");
        res.json({ connected: true });
    }
    catch (error) {
        res.status(500).json({ connected: false, error: error.message });
    }
});
app.get("*", (req, res) => {
    res.sendFile((0, path_1.join)(rootClient, "index.html"));
});
httpServer.listen(PORT, () => {
    console.log(`🚀 ChatBotRadio server listening on http://localhost:${PORT}`);
});
