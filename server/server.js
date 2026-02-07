// server/server.js дотор
// const io = require("socket.io")(http, {
//   cors: {
//     origin: "*", // Бүх портоос хандахыг зөвшөөрөх (Хөгжүүлэлтийн үед)
//     methods: ["GET", "POST"]
//   }
// });

const express = require('express');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);

// CORS тохиргоо (Next.js-ээс хандахыг зөвшөөрөх)
const io = new Server(server, {
    cors: {
        origin: "http://localhost:3000", // Next.js ажиллаж буй хаяг
        methods: ["GET", "POST"]
    }
});

io.on('connection', (socket) => {
    console.log('Хэрэглэгч холбогдлоо:', socket.id);

    // Зургийн датаг хүлээж аваад бусад руу илгээх
    socket.on('draw-line', (data) => {
        socket.broadcast.emit('draw-line', data);
    });

    socket.on('disconnect', () => {
        console.log('Хэрэглэгч гарлаа');
    });
});






// server/server.js
io.on('connection', (socket) => {
    console.log('Хэрэглэгч холбогдлоо:', socket.id);

    socket.on('join-game', (username) => {
        socket.username = username;
        console.log(`${username} тоглоомд орлоо.`);
    });

    socket.on('draw-line', (data) => {
        socket.broadcast.emit('draw-line', data);
    });

    socket.on('clear-canvas', () => {
        socket.broadcast.emit('clear-canvas');
    });

    socket.on('disconnect', () => {
        console.log('Тоглогч гарлаа:', socket.username);
    });
});





server.listen(3001, () => {
    console.log('Сервер 3001 порт дээр ажиллаж байна');
});