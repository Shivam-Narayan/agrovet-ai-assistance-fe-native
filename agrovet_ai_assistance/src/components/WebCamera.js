import React, { useRef, useState } from "react";

const WebCamera = ({ onCapture, onClose }) => {
    const videoRef = useRef(null);
    const canvasRef = useRef(null);
    const [stream, setStream] = useState(null);

    React.useEffect(() => {
        async function startCamera() {
            try {
                const mediaStream = await navigator.mediaDevices.getUserMedia({ video: true });
                setStream(mediaStream);
                if (videoRef.current) {
                    videoRef.current.srcObject = mediaStream;
                }
            } catch (err) {
                alert("Camera access denied or not available.");
                onClose();
            }
        }
        startCamera();
        return () => {
            if (stream) {
                stream.getTracks().forEach(track => track.stop());
            }
        };
    }, []);

    const handleCapture = () => {
        const video = videoRef.current;
        const canvas = canvasRef.current;
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        canvas.toBlob(blob => {
            const url = URL.createObjectURL(blob);
            onCapture(url);
            onClose();
        }, "image/jpeg");
    };

    return (
        <div style={{
            position: "fixed",
            top: 0, left: 0, right: 0, bottom: 0,
            background: "rgba(0,0,0,0.8)",
            zIndex: 9999,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center"
        }}>
            <video ref={videoRef} autoPlay style={{ width: 320, height: 240, borderRadius: 10 }} />
            <canvas ref={canvasRef} style={{ display: "none" }} />
            <div style={{ marginTop: 20 }}>
                <button onClick={handleCapture} style={{ marginRight: 10 }}>Capture</button>
                <button onClick={onClose}>Cancel</button>
            </div>
        </div>
    );
};

export default WebCamera;