import { io } from "socket.io-client";
const socket = io("http://localhost:3000");

const pc = new RTCPeerConnection({
    iceServers: [
        { urls: "stun:stun.l.google.com:19302" }
    ]
});

pc.onicecandidate = (event: any) => {
    if (event.candidate) {
        socket.emit("ice-candidate", event.candidate);
    }
};

socket.emit("join");

socket.on("role", async (role: string) => {
    const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
    stream.getTracks().forEach((track: MediaStreamTrack) => pc.addTrack(track, stream));

    if (role === "offerer") {
        const offer = await pc.createOffer();
        await pc.setLocalDescription(offer);
        socket.emit("offer", offer);
    }
});

socket.on("offer", async (offer: any) => {
    await pc.setRemoteDescription(new RTCSessionDescription(offer));
    const answer = await pc.createAnswer();
    await pc.setLocalDescription(answer);
    socket.emit("answer", answer);
});

socket.on("answer", async (answer: any) => {
    await pc.setRemoteDescription(new RTCSessionDescription(answer));
});

socket.on("ice-candidate", async (candidate: any) => {
    await pc.addIceCandidate(new RTCIceCandidate(candidate));
});