import { useEffect, useRef } from "react"

export default function Receiver() {
  const videoRef = useRef<HTMLVideoElement>(null)
  const wsRef = useRef<WebSocket | null>(null)
  const pcRef = useRef<RTCPeerConnection | null>(null)

  useEffect(() => {
    const ws = new WebSocket("ws://localhost:8080")
    wsRef.current = ws

    ws.onopen = () => ws.send(JSON.stringify({ type: "receiver" }))

    ws.onmessage = async (event) => {
      const msg = JSON.parse(event.data)

      if (msg.type === "offer") {
        const pc = new RTCPeerConnection({
          iceServers: [{ urls: "stun:stun.l.google.com:19302" }],
        })
        pcRef.current = pc

        pc.ontrack = (event) => {
          if (videoRef.current) videoRef.current.srcObject = event.streams[0]
        }

        pc.onicecandidate = (event) => {
          if (event.candidate) {
            ws.send(JSON.stringify({ type: "ice-candidate", side: "receiver", candidate: event.candidate }))
          }
        }

        await pc.setRemoteDescription(new RTCSessionDescription(msg.offer))
        const answer = await pc.createAnswer()
        await pc.setLocalDescription(answer)
        ws.send(JSON.stringify({ type: "answer", answer }))
      } else if (msg.type === "ice-candidate") {
        await pcRef.current?.addIceCandidate(new RTCIceCandidate(msg.candidate))
      }
    }

    return () => ws.close()
  }, [])

  return (
    <div>
      <h1>Receiver</h1>
      <video ref={videoRef} autoPlay playsInline />
    </div>
  )
}
