import { useEffect, useRef, useState } from "react"

export default function Sender() {
  const [connected, setConnected] = useState(false)
  const videoRef = useRef<HTMLVideoElement>(null)
  const wsRef = useRef<WebSocket | null>(null)
  const pcRef = useRef<RTCPeerConnection | null>(null)

  useEffect(() => {
    const ws = new WebSocket("ws://localhost:8080")
    wsRef.current = ws

    ws.onopen = () => ws.send(JSON.stringify({ type: "sender" }))

    ws.onmessage = async (event) => {
      const msg = JSON.parse(event.data)

      if (msg.type === "answer") {
        await pcRef.current?.setRemoteDescription(new RTCSessionDescription(msg.answer))
      } else if (msg.type === "ice-candidate") {
        await pcRef.current?.addIceCandidate(new RTCIceCandidate(msg.candidate))
      }
    }

    return () => ws.close()
  }, [])

  const startCall = async () => {
    const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true })
    if (videoRef.current) videoRef.current.srcObject = stream

    const pc = new RTCPeerConnection({
      iceServers: [{ urls: "stun:stun.l.google.com:19302" }],
    })
    pcRef.current = pc

    stream.getTracks().forEach((track) => pc.addTrack(track, stream))

    pc.onicecandidate = (event) => {
      if (event.candidate) {
        wsRef.current?.send(JSON.stringify({ type: "ice-candidate", side: "sender", candidate: event.candidate }))
      }
    }

    const offer = await pc.createOffer()
    await pc.setLocalDescription(offer)
    wsRef.current?.send(JSON.stringify({ type: "offer", offer }))

    setConnected(true)
  }

  return (
    <div>
      <h1>Sender</h1>
      <video ref={videoRef} autoPlay playsInline muted />
      {!connected && <button onClick={startCall}>Start Call</button>}
    </div>
  )
}
