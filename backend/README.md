# WebRTC Learning Project

## Architecture

```
Browser 1 (index.ts)  <-->  Signaling Server (server.ts:3000)  <-->  Browser 2 (index.ts)
```

- **`server.ts`** — Socket.IO signaling server that relays SDP offers/answers and ICE candidates between peers.
- **`index.ts`** — Browser client that creates an `RTCPeerConnection`, captures media via `getUserMedia`, and exchanges WebRTC data through the signaling server.

## RTCPeerConnection

The core WebRTC API that manages a peer-to-peer connection between two browsers. It handles:

- **ICE** — finds the best network path (STUN/TURN)
- **SDP exchange** — negotiates audio/video codecs and capabilities
- **DTLS** — encrypts the media/data channel

Media flows directly P2P after the signaling server helps peers find each other.

## MCU (Multipoint Control Unit)

A server-based architecture where all participants send media to a central server, which decodes, mixes, and re-encodes a single composite stream back to each participant.

```
Browser 1 ---\
Browser 2 ---->  MCU (mixes all streams) ----> Each browser gets 1 stream
Browser 3 ---/
```

- **Pros:** Low bandwidth on clients, works with legacy endpoints.
- **Cons:** High server CPU (transcoding), higher latency, single point of failure.

## SFU (Selective Forwarding Unit)

The server just forwards streams without decoding/mixing. Each browser sends 1 stream and receives N-1 streams.

```
Browser 1 ---\
Browser 2 ---->  SFU (forwards streams) ----> Browser 1 gets streams 2,3
Browser 3 ---/                               Browser 2 gets streams 1,3
                                              Browser 3 gets streams 1,2
```

- **Pros:** Lower latency, less CPU, scalable — used by Jitsi, Zoom, Google Meet.
- **Cons:** Higher upload/download bandwidth on clients.

## Simulcast

A sender encodes and sends **multiple resolutions/bitrates** simultaneously (e.g., 360p, 720p, 1080p). The SFU forwards the appropriate layer to each receiver.

```
Sender encodes: [360p] [720p] [1080p]
                      \    |    /
                       SFU
                      /    |    \
Receiver A (mobile)  -->   360p
Receiver B (desktop) -->  1080p
```

- No transcoding needed on the server.
- Each participant gets the best quality their connection can handle.
- A poor connection on one receiver doesn't force everyone else to downgrade.

## Setup

```bash
bun install
# Start the signaling server
bun run server.ts
# Serve index.ts in a browser (use Vite or any static server)
```

This project was created using `bun init` in bun v1.3.14. [Bun](https://bun.com) is a fast all-in-one JavaScript runtime.
