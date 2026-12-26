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
    origin: 'http://localhost:5173',
    credentials: true,
  },
});

io.on('connection', (socket) => {

  socket.on('joinRoom', (roomCode) => {
    socket.join(roomCode);
  });

  socket.on('disconnect', () => {});
});

// Listen on `server`, not `app`
server.listen(3000, () => {
  console.log('Server is running on port 3000');
});