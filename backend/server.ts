import { WebSocketServer } from 'ws'
const wss = new WebSocketServer({ port: 8080 });

let senderSocket: null | any
let receiverSocket: null | any

wss.on("connection", (ws) => {
  ws.on("message", (data: any) => {
    const message = JSON.parse(data)

    switch (message.type) {
      case "sender":
        senderSocket = ws
        break
      case "receiver":
        receiverSocket = ws
        break
      case "offer":
        receiverSocket?.send(JSON.stringify({ type: "offer", offer: message.offer }))
        break
      case "answer":
        senderSocket?.send(JSON.stringify({ type: "answer", answer: message.answer }))
        break
      case "ice-candidate": {
        const target = message.side === "sender" ? receiverSocket : senderSocket
        target?.send(JSON.stringify({ type: "ice-candidate", candidate: message.candidate }))
        break
      }
    }
  })
});
