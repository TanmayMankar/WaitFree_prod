import express from 'express';
import authRoutes from './routes/auth.routes.js';
import roomRoutes from './routes/room.routes.js';
import cookieParser from 'cookie-parser';
import cors from 'cors';

const app = express();


app.use(
    cors({
      origin: process.env.FRONTEND_URL || "http://localhost:5173",
      credentials: true,
    })
  );

app.use(express.json());
app.use(cookieParser());


app.use("/api/auth", authRoutes);
app.use("/api/room",roomRoutes);



export default app;