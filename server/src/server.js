const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");

const app = express();
app.use(cors());

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "http://localhost:3000", // Таны Next.js ажиллаж буй хаяг
    methods: ["GET", "POST"],
  },
});

io.on("connection", (socket) => {
  console.log(`Хэрэглэгч холбогдлоо: ${socket.id}`);

  socket.on("join-room", ({ roomId, userName }) => {
    socket.join(roomId);
    socket.to(roomId).emit("user-joined", `${userName} нэгдлээ!`);
  });

  socket.on("draw-line", (data) => {
    if (data.roomId) {
      socket.to(data.roomId).emit("draw-line", data);
    }
  });

  socket.on("clear-canvas", (roomId) => {
    socket.to(roomId).emit("clear-canvas");
  });

  socket.on("disconnect", () => console.log("Хэрэглэгч саллаа"));
});
const rooms = {}; 
const timers = {}; // Өрөө бүрийн цагийг хадгалах

io.on("connection", (socket) => {
  // Өрөөнд нэгдэх
  socket.on("join-room", ({ roomId, userName }) => {
    socket.join(roomId);
    if (!rooms[roomId]) rooms[roomId] = [];
    if (!rooms[roomId].includes(userName)) rooms[roomId].push(userName);
    io.to(roomId).emit("update-players", rooms[roomId]);
  });

  // Тоглоом эхлүүлэх ба Таймер асаах
  socket.on("start-game", (roomId) => {
    let timeLeft = 60; // 60 секундээс тоолно

    // Өмнөх таймер байвал цэвэрлэх
    if (timers[roomId]) clearInterval(timers[roomId]);

    timers[roomId] = setInterval(() => {
      timeLeft--;
      io.to(roomId).emit("timer-update", timeLeft);

      if (timeLeft <= 0) {
        clearInterval(timers[roomId]);
        io.to(roomId).emit("time-up"); // Цаг дууссаныг мэдэгдэх
      }
    }, 1000);
  });

  // Бусад draw-line, clear-canvas логикууд...
});


io.on("connection", (socket) => {
  socket.on("join-room", ({ roomId, userName }) => {
    socket.join(roomId);
    
    if (!rooms[roomId]) rooms[roomId] = [];
    // Тоглогчийг id-тай нь хадгалбал дараа нь устгахад амар
    rooms[roomId].push({ id: socket.id, name: userName });

    // Жагсаалтыг зөвхөн нэрээр нь цэвэрлэж илгээх
    const playerNames = rooms[roomId].map(p => p.name);
    io.to(roomId).emit("update-players", playerNames);
  });

  // Холболт тасрах үед жагсаалтаас хасах
  socket.on("disconnect", () => {
    for (const roomId in rooms) {
      rooms[roomId] = rooms[roomId].filter(p => p.id !== socket.id);
      io.to(roomId).emit("update-players", rooms[roomId].map(p => p.name));
    }
  });
})

server.listen(3001, () => console.log("Backend 3001 дээр аслаа"));