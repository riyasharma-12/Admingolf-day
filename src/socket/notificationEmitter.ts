import { io } from "@/server";

export const emitUserNotification = (userId: string, payload: any) => {
    io.to(userId).emit("notification:new", payload);
};