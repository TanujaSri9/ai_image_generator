import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Video, Home, Sparkles, RefreshCw, Send, Lock, Download, AlertCircle, Clock, Zap } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';

const API_BASE = 'http://localhost:8000';

const VideoGenerator = () => {
    const [prompt, setPrompt] = useState('');
    const [loading, setLoading] = useState(false);
    const [statusMessage, setStatusMessage] = useState('');
    const [videoResult, setVideoResult] = useState(null);
    const [error, setError] = useState(null);

    const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

    const handleGenerate = async () => {
        setLoading(true);
        setError(null);
        setVideoResult(null);
        setStatusMessage('Connecting to Replicate Engines...');
        
        const maxRetries = 3;
        let attempt = 0;
        let success = false;

        while (attempt < maxRetries && !success) {
            try {
                if (attempt > 0) {
                    setStatusMessage(`Retrying Production (Attempt ${attempt + 1}/${maxRetries})...`);
                } else {
                    setStatusMessage('Directing Wan-Video-2.1 Sequence...');
                }

                // Call the Replicate-powered backend
                const response = await axios.post(`${API_BASE}/generate-video`, {
                    prompt: prompt
                });
                
                if (response.data.video) {
                    setVideoResult(response.data.video);
                    success = true;
                }
            } catch (err) {
                console.error(`Attempt ${attempt + 1} failed:`, err);
                
                const isLoadingError = err.response?.status === 503 || 
                                     JSON.stringify(err.response?.data).toLowerCase().includes("model loading") ||
                                     JSON.stringify(err.response?.data).toLowerCase().includes("loading");

                if (isLoadingError && attempt < maxRetries - 1) {
                    setStatusMessage(`Model is warming up. Rescheduling in 8s...`);
                    await sleep(8000); 
                    attempt++;
                } else {
                    const msg = err.response?.data?.detail?.message || err.response?.data?.detail || "Sequence creation failed. Check Replicate API limits.";
                    setError(msg);
                    break; 
                }
            }
        }

        if (!success && attempt >= maxRetries) {
            setError("The video engine is at peak capacity. Please try your scene again in 5 minutes.");
        }

        setLoading(false);
        setStatusMessage('');
    }

    const downloadVideo = () => {
        if (!videoResult) return;
        const link = document.createElement('a');
        const videoBlob = b64toBlob(videoResult, 'video/mp4');
        const videoUrl = URL.createObjectURL(videoBlob);
        link.href = videoUrl;
        link.download = `wan-video-${Date.now()}.mp4`;
        link.click();
        URL.revokeObjectURL(videoUrl);
    };

    // Helper to convert b64 to Blob as requested for "Response Handling"
    const b64toBlob = (b64Data, contentType = '', sliceSize = 512) => {
        const byteCharacters = atob(b64Data);
        const byteArrays = [];
        for (let offset = 0; offset < byteCharacters.length; offset += sliceSize) {
            const slice = byteCharacters.slice(offset, offset + sliceSize);
            const byteNumbers = new Array(slice.length);
            for (let i = 0; i < slice.length; i++) {
                byteNumbers[i] = slice.charCodeAt(i);
            }
            const byteArray = new Uint8Array(byteNumbers);
            byteArrays.push(byteArray);
        }
        return new Blob(byteArrays, { type: contentType });
    }

    return (
        <div className="container" style={{ minHeight: '100vh', padding: '4rem 1rem' }}>
            <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="glass-card" style={{ maxWidth: '1000px', margin: '0 auto' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '3rem' }}>
                    <Link to="/" style={{ color: 'var(--secondary)', display: 'flex', alignItems: 'center', gap: '8px', textDecoration: 'none', fontWeight: 'bold' }}>
                        <Home size={18} /> Back to Hub
                    </Link>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                        <h2 style={{ fontSize: '1.8rem', margin: 0, fontWeight: '800', background: 'linear-gradient(90deg, #fff, var(--secondary))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                            <Zap size={24} style={{ display: 'inline', marginRight: '10px' }} />
                            Wan Video Suite
                        </h2>
                        <div style={{ background: 'rgba(255, 255, 255, 0.05)', color: 'var(--secondary)', padding: '6px 14px', borderRadius: '50px', fontSize: '0.75rem', fontWeight: 'bold', border: '1px solid var(--border)' }}>1.3B / 480P</div>
                    </div>
                </div>

                <div style={{ position: 'relative', minHeight: '450px', background: 'var(--bg-main)', borderRadius: '24px', border: '1px solid var(--border)', marginBottom: '3rem', display: 'flex', justifyContent: 'center', alignItems: 'center', overflow: 'hidden', boxShadow: 'inset 0 0 50px rgba(0,0,0,0.5)' }}>
                    {loading ? (
                        <div style={{ textAlign: 'center', padding: '0 20px' }}>
                            <RefreshCw size={60} className="animate-spin" color="var(--secondary)" style={{ marginBottom: '2rem' }} />
                            <h3 style={{ color: 'white', marginBottom: '1rem' }}>{statusMessage}</h3>
                            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px', color: 'var(--text-dim)' }}>
                                <Clock size={16} />
                                <p style={{ margin: 0 }}>This professional render takes ~60 seconds</p>
                            </div>
                        </div>
                    ) : videoResult ? (
                        <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                            <video 
                                src={`data:video/mp4;base64,${videoResult}`} 
                                controls 
                                autoPlay 
                                loop
                                style={{ maxWidth: '100%', maxHeight: '500px', borderRadius: '12px', boxShadow: '0 30px 60px rgba(0,0,0,0.8)' }} 
                            />
                            <div style={{ display: 'flex', gap: '15px', marginTop: '2rem' }}>
                                <button onClick={downloadVideo} className="premium-button secondary" style={{ padding: '15px 30px' }}>
                                    <Download size={20} /> Export High Quality
                                </button>
                                <button onClick={() => { setVideoResult(null); setPrompt(''); }} className="premium-button" style={{ background: 'transparent', border: '1px solid var(--border)', borderBottom: 'none' }}>
                                    Reset Studio
                                </button>
                            </div>
                        </div>
                    ) : (
                        <div style={{ textAlign: 'center', opacity: 0.3 }}>
                            <Video size={100} color="var(--text-dim)" style={{ marginBottom: '2rem' }} />
                            <h3 style={{ fontSize: '1.5rem' }}>Awaiting Production</h3>
                            <p>Wan-Video-2.1 is ready for your text-to-motion script</p>
                        </div>
                    )}
                </div>

                <div className="glass-card" style={{ padding: '2.5rem', background: 'rgba(255,255,255,0.02)' }}>
                    <div style={{ marginBottom: '2.5rem' }}>
                        <label style={{ display: 'block', marginBottom: '1rem', fontWeight: '700', fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '2px', color: 'var(--secondary)' }}>
                            Director's Script (Prompt)
                        </label>
                        <textarea 
                            className="glass-input"
                            style={{ width: '100%', minHeight: '140px', padding: '24px', fontSize: '1.2rem', lineHeight: '1.6' }}
                            placeholder="A majestic golden dragon soaring through swirling galactic clouds, cosmic lighting, 4k cinematic style..."
                            value={prompt}
                            onChange={(e) => setPrompt(e.target.value)}
                            disabled={loading}
                        />
                    </div>

                    <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                        <button 
                            className="premium-button" 
                            style={{ flex: 1, height: '70px', fontSize: '1.3rem', gap: '15px', background: 'linear-gradient(90deg, var(--primary), var(--secondary))' }}
                            onClick={handleGenerate}
                            disabled={!prompt || loading}
                        >
                            {loading ? <RefreshCw size={28} className="animate-spin" /> : <><Sparkles size={28} /> Action! Final Render</>}
                        </button>
                    </div>
                    
                    {error && (
                        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} style={{ marginTop: '2rem', padding: '20px', background: 'rgba(255, 75, 75, 0.08)', border: '1px solid var(--accent)', borderRadius: '16px', color: '#ff7676', display: 'flex', alignItems: 'center', gap: '15px' }}>
                            <AlertCircle size={28} />
                            <div>
                                <span style={{ fontSize: '1.1rem', fontWeight: 'bold', display: 'block', marginBottom: '4px' }}>Production Error</span>
                                <span style={{ fontSize: '0.9rem', opacity: 0.9 }}>{typeof error === 'string' ? error : "The model failed to execute. Check Replicate status."}</span>
                            </div>
                        </motion.div>
                    )}

                    <div style={{ marginTop: '2.5rem', display: 'flex', alignItems: 'center', gap: '15px', color: 'var(--text-dim)', fontSize: '0.85rem', justifyContent: 'center', borderTop: '1px solid var(--border)', paddingTop: '1.5rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                            <Lock size={14} />
                            <span>Replicate Secured</span>
                        </div>
                        <span>|</span>
                        <span>Wan-Video-2.1-1.3B</span>
                        <span>|</span>
                        <span>81 Frames / 480P</span>
                    </div>
                </div>
            </motion.div>
        </div>
    );
};

export default VideoGenerator;
