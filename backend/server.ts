import { Server } from "socket.io";

const io = new Server(3000, { cors: { origin: "*" } });

let waitingSocket: any = null;

io.on("connection", (socket) => {
  console.log("user connected:", socket.id);

  socket.on("join", () => {
    if (waitingSocket) {
      // Pair with the waiting peer
      waitingSocket.emit("role", "offerer");
      socket.emit("role", "answerer");
      waitingSocket.emit("partner", socket.id);
      socket.emit("partner", waitingSocket.id);
      waitingSocket = null;
    } else {
      waitingSocket = socket;
      socket.emit("role", "offerer");
    }
  });

  socket.on("offer", (offer) => socket.broadcast.emit("offer", offer));
  socket.on("answer", (answer) => socket.broadcast.emit("answer", answer));
  socket.on("ice-candidate", (candidate) => socket.broadcast.emit("ice-candidate", candidate));

  socket.on("disconnect", () => {
    if (waitingSocket === socket) waitingSocket = null;
    console.log("user disconnected:", socket.id);
  });
});

console.log("Signaling server running on http://localhost:3000");
