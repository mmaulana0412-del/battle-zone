const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });
const PORT = process.env.PORT || 3000;
const MAX_PLAYERS = 20;
const rooms = new Map();

app.use(express.static("public"));
app.get("/health", (_, res) => res.json({ ok: true, game: "BATTLE ZONE" }));

function roomFor(id) {
  if (!rooms.has(id)) rooms.set(id, { players: {} });
  return rooms.get(id);
}
function publicPlayers(room) {
  return Object.values(room.players);
}

io.on("connection", socket => {
  socket.on("joinGame", ({ name, roomId } = {}) => {
    const safeRoom = String(roomId || "ARENA-01").toUpperCase().slice(0, 16);
    const room = roomFor(safeRoom);
    if (Object.keys(room.players).length >= MAX_PLAYERS) {
      socket.emit("joinError", "Arena penuh (maksimal 20 pemain).");
      return;
    }
    socket.join(safeRoom);
    socket.data.roomId = safeRoom;
    const player = {
      id: socket.id,
      name: String(name || "Player").replace(/[<>]/g, "").slice(0, 16),
      x: (Math.random() - 0.5) * 12,
      z: (Math.random() - 0.5) * 12,
      y: 0,
      rot: 0,
      hp: 100,
      alive: true
    };
    room.players[socket.id] = player;
    socket.emit("joined", { id: socket.id, roomId: safeRoom, players: publicPlayers(room) });
    socket.to(safeRoom).emit("playerJoined", player);
    io.to(safeRoom).emit("roomCount", Object.keys(room.players).length);
  });

  socket.on("move", data => {
    const roomId = socket.data.roomId;
    if (!roomId || !rooms.has(roomId)) return;
    const p = rooms.get(roomId).players[socket.id];
    if (!p || !p.alive) return;
    const clamp = (v, min, max) => Math.max(min, Math.min(max, Number(v) || 0));
    p.x = clamp(data.x, -48, 48);
    p.z = clamp(data.z, -48, 48);
    p.rot = clamp(data.rot, -1000, 1000);
    socket.to(roomId).volatile.emit("playerMoved", p);
  });

  socket.on("tagHit", targetId => {
    const roomId = socket.data.roomId;
    const room = roomId && rooms.get(roomId);
    const target = room && room.players[targetId];
    if (!target || !target.alive || targetId === socket.id) return;
    target.hp = Math.max(0, target.hp - 25);
    if (target.hp === 0) target.alive = false;
    io.to(roomId).emit("playerHealth", { id: targetId, hp: target.hp, alive: target.alive });
    const alive = publicPlayers(room).filter(p => p.alive);
    if (alive.length === 1) io.to(roomId).emit("matchWinner", alive[0]);
  });

  socket.on("disconnect", () => {
    const roomId = socket.data.roomId;
    const room = roomId && rooms.get(roomId);
    if (!room) return;
    delete room.players[socket.id];
    socket.to(roomId).emit("playerLeft", socket.id);
    io.to(roomId).emit("roomCount", Object.keys(room.players).length);
    if (!Object.keys(room.players).length) rooms.delete(roomId);
  });
});

server.listen(PORT, () => console.log(`BATTLE ZONE running on port ${PORT}`));