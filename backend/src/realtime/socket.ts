import type { Server as HttpServer } from "node:http";
import { Server as SocketIOServer } from "socket.io";

let io: SocketIOServer | undefined;

export const initSocket = (server: HttpServer): SocketIOServer => {
  io = new SocketIOServer(server, {
    cors: {
      origin: "*",
    },
  });

  io.on("connection", (socket) => {
    socket.emit("ready", { ok: true });

    socket.on("disconnect", () => {});
  });

  return io;
};

export const getIo = (): SocketIOServer => {
  if (!io) throw new Error("Socket.io not initialized");
  return io;
};
