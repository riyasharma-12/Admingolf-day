import jwt from "jsonwebtoken";
import { Socket } from "socket.io";

export const authenticateSocket = (socket: Socket, next: any) => {
  try {
    const token = socket.handshake.auth?.token;
    if (!token) return next(new Error("Unauthorized"));

    const decoded: any = jwt.verify(token, process.env.JWT_SECRET!);
    socket.data.userId = decoded.userId; 
    next();
  } catch (err) {
    console.error("Socket authentication error:", err);
    next(new Error("Unauthorized"));
  }
};