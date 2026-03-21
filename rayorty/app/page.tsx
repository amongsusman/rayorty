"use client";

import { useEffect, useRef, useState } from "react";

export default function Home() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [model, setModel] = useState<any>(null);
  const [imageData, setImageData] = useState<string | null>(null);
  const [predictions, setPredictions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const MODEL_URL = "/";

  useEffect(() => {
    const load = async () => {
      // Load TensorFlow
      await new Promise<void>((resolve) => {
        const tf = document.createElement("script");
        tf.src =
          "https://cdn.jsdelivr.net/npm/@tensorflow/tfjs@latest/dist/tf.min.js";
        tf.onload = () => resolve();
        document.body.appendChild(tf);
      });

      // Load Teachable Machine
      await new Promise<void>((resolve) => {
        const tm = document.createElement("script");
        tm.src =
          "https://cdn.jsdelivr.net/npm/@teachablemachine/image@latest/dist/teachablemachine-image.min.js";
        tm.onload = () => resolve();
        document.body.appendChild(tm);
      });

      const tmImage = (window as any).tmImage;

      const loadedModel = await tmImage.load(
        MODEL_URL + "model.json",
        MODEL_URL + "metadata.json"
      );

      setModel(loadedModel);
      setLoading(false);
    };

    load();
  }, []);

  const startCamera = async () => {
    const stream = await navigator.mediaDevices.getUserMedia({ video: true });
    if (videoRef.current) videoRef.current.srcObject = stream;
  };

  const capture = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    ctx.drawImage(video, 0, 0);
    setImageData(canvas.toDataURL("image/png"));
  };

  const predict = async () => {
    if (!model || !canvasRef.current) return;
    const results = await model.predict(canvasRef.current);
    setPredictions(results);
  };

  return (
    <main style={styles.page}>
      <div style={styles.card}>
        <h1 className="text-4xl" style={styles.title}>Ray or Tyler?</h1>

        {loading ? (
          <p style={styles.loading}>Loading model...</p>
        ) : (
          <>
            <div style={styles.videoWrapper}>
              <video ref={videoRef} autoPlay playsInline style={styles.video} />
            </div>

            <div style={styles.buttonRow}>
              <button style={styles.button} onClick={startCamera}>
                Start Camera
              </button>
              <button style={styles.button} onClick={capture}>
                Capture
              </button>
              <button style={styles.buttonPrimary} onClick={predict}>
                Predict
              </button>
            </div>

            <canvas ref={canvasRef} style={{ display: "none" }} />

            {imageData && (
              <div style={styles.preview}>
                <h3>Captured Image</h3>
                <img src={imageData} style={styles.image} />
              </div>
            )}

            {predictions.length > 0 && (
              <div style={styles.results}>
                <h3>Results</h3>
                {predictions.map((p, i) => (
                  <div key={i} style={styles.resultItem}>
                    <span>{p.className}</span>
                    <span>{(p.probability * 100).toFixed(1)}%</span>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </main>
  );
}

const styles: { [key: string]: React.CSSProperties } = {
  page: {
    minHeight: "100vh",
    background: "linear-gradient(135deg, #667eea, #764ba2)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    fontFamily: "Arial, sans-serif",
  },
  card: {
    background: "white",
    padding: "30px",
    borderRadius: "20px",
    width: "350px",
    boxShadow: "0 10px 30px rgba(0,0,0,0.2)",
    textAlign: "center",
    color: "#000", // ✅ ADD THIS
  },
  title: {
    marginBottom: "20px",
  },
  loading: {
    opacity: 0.7,
  },
  videoWrapper: {
    borderRadius: "12px",
    overflow: "hidden",
    marginBottom: "15px",
  },
  video: {
    width: "100%",
  },
  buttonRow: {
    display: "flex",
    gap: "10px",
    marginBottom: "15px",
  },
  button: {
    flex: 1,
    padding: "10px",
    borderRadius: "10px",
    border: "none",
    background: "#eee",
    cursor: "pointer",
  },
  buttonPrimary: {
    flex: 1,
    padding: "10px",
    borderRadius: "10px",
    border: "none",
    background: "#667eea",
    color: "white",
    fontWeight: "bold",
    cursor: "pointer",
  },
  preview: {
    marginTop: "15px",
  },
  image: {
    width: "100%",
    borderRadius: "10px",
  },
  results: {
    marginTop: "15px",
    textAlign: "left",
  },
  resultItem: {
    display: "flex",
    justifyContent: "space-between",
    padding: "6px 0",
    borderBottom: "1px solid #eee",
  },
};