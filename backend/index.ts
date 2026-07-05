// create a rtcpeerconnection
const pc = new RTCPeerConnection({
    iceServers: [
        {
            urls: "stun:stun.l.google.com:19302"
        }
    ]
});

console.log("checking what is inside pc connection", pc);


// atteching my local media 

const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
stream.getTracks().forEach(track => pc.addTrack(track, stream));

console.log("checking what is inside stream", stream);


// listing the ice condidate 
pc.onicecandidate = (event) => {
    if (event.candidate) {
        console.log("checking what is inside event", event.candidate);
        socket.emit("ice-candidate", event.candidate);
    }
}

// creating an offer

const offer = await pc.createOffer();
await pc.setLocalDescription(offer);
socket.emit("offer", offer);
