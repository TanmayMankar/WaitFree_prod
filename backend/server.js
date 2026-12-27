import 'dotenv/config';
import http from 'http';
import { Server } from 'socket.io';

import app from './src/app.js';
import connectDB from './src/config/db.js';

connectDB();

// Wrap Express app inside a Node HTTP server
const server = http.createServer(app);

// Attach Socket.IO to that server and export `io` for controllers
export const io = new Server(server, {
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    credentials: true,
  },
});

io.on('connection', (socket) => {

  socket.on('joinRoom', (roomCode) => {
    socket.join(roomCode);
  });

  socket.on('disconnect', () => {});
});

const PORT = process.env.PORT || 3000;

server.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});