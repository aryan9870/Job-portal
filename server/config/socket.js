import { Server } from "socket.io";

export let io;

export const initializeSocket = (httpServer) => {

    io = new Server(httpServer, {
        cors: {
            origin: true,
            credentials: true,
        },
    });

    io.on("connection", (socket) => {

        console.log("User connected:", socket.id);

        socket.on("joinConversation", (conversationId) => {

            socket.join(`conversation_${conversationId}`);

            console.log(`Joined conversation: ${conversationId}`);

        });

        socket.on("disconnect", () => {
            console.log("User disconnected:", socket.id);
        });

    });

};