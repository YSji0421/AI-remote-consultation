import { useEffect, useRef, useState } from 'react';

export const useWebRTC = (roomId: string | undefined) => {
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);
  const [isConnected, setIsConnected] = useState(false);

  const pcRef = useRef<RTCPeerConnection | null>(null);
  const wsRef = useRef<WebSocket | null>(null);
  const localStreamRef = useRef<MediaStream | null>(null);
  const initialized = useRef(false);

  useEffect(() => {
    if (!roomId || initialized.current) return;
    initialized.current = true;

    const init = async () => {
        let stream: MediaStream | null = null;
        try {
            stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        } catch (e) {
            console.warn("Video+Audio failed, trying Audio only...", e);
            try {
                stream = await navigator.mediaDevices.getUserMedia({ video: false, audio: true });
            } catch (err2) {
                console.warn("Audio only failed. Proceeding without local media stream.", err2);
            }
        }

        if (stream) {
            setLocalStream(stream);
            localStreamRef.current = stream;
        }

        try {
            const host = window.location.hostname;
            const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
            const ws = new WebSocket(`${protocol}//${host}:8080/ws/signaling`);
            wsRef.current = ws;

            const pc = new RTCPeerConnection({
                iceServers: [{ urls: 'stun:stun.l.google.com:19302' }]
            });
            pcRef.current = pc;

            if (stream) {
                stream.getTracks().forEach(track => pc.addTrack(track, stream));
            }

            pc.ontrack = (event) => {
                setRemoteStream(event.streams[0]);
            };

            pc.onconnectionstatechange = () => {
                if (pc.connectionState === 'connected') {
                    setIsConnected(true);
                }
            };

            ws.onopen = () => {
                ws.send(JSON.stringify({ type: 'join', roomId }));
            };

            const iceQueue: RTCIceCandidateInit[] = [];

            pc.onicecandidate = (event) => {
                if (event.candidate) {
                    ws.send(JSON.stringify({ type: 'ice', roomId, data: event.candidate }));
                }
            };

            ws.onmessage = async (message) => {
                const data = JSON.parse(message.data);
                
                if (data.type === 'join') {
                    const offer = await pc.createOffer();
                    await pc.setLocalDescription(offer);
                    ws.send(JSON.stringify({ type: 'offer', roomId, data: offer }));
                } else if (data.type === 'offer') {
                    await pc.setRemoteDescription(new RTCSessionDescription(data.data));
                    const answer = await pc.createAnswer();
                    await pc.setLocalDescription(answer);
                    ws.send(JSON.stringify({ type: 'answer', roomId, data: answer }));
                    while (iceQueue.length) pc.addIceCandidate(new RTCIceCandidate(iceQueue.shift()!));
                } else if (data.type === 'answer') {
                    if (pc.signalingState !== 'stable') {
                        await pc.setRemoteDescription(new RTCSessionDescription(data.data));
                        while (iceQueue.length) pc.addIceCandidate(new RTCIceCandidate(iceQueue.shift()!));
                    }
                } else if (data.type === 'ice') {
                    if (pc.remoteDescription) {
                        await pc.addIceCandidate(new RTCIceCandidate(data.data));
                    } else {
                        iceQueue.push(data.data);
                    }
                }
            };
        } catch (e) {
            console.error("WebRTC Signaling Error: ", e);
        }
    };

    init();

    return () => {
        localStreamRef.current?.getTracks().forEach(t => t.stop());
        pcRef.current?.close();
        wsRef.current?.close();
        initialized.current = false;
    };
  }, [roomId]);

  return { localStream, remoteStream, isConnected };
};
