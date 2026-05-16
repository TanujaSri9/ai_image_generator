import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Sparkles, Edit3, Upload, Download, History, ArrowRight, RefreshCw, Home, Layers } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';

const API_BASE = 'http://localhost:8000';

const ImageGenerator = () => {
    const [mode, setMode] = useState(null); // 'generate' or 'edit'
    const [step, setStep] = useState(0); // 0: Choose Mode, 1: Input, 2: Result
    const [prompt, setPrompt] = useState('');
    const [file, setFile] = useState(null);
    const [preview, setPreview] = useState(null);
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState(null);
    const [history, setHistory] = useState([]);
    const [error, setError] = useState(null);

    useEffect(() => {
        // Load history from localStorage
        const saved = localStorage.getItem('flux_history');
        if (saved) setHistory(JSON.parse(saved));
    }, []);

    const saveToHistory = (imgData) => {
        const updated = [imgData, ...history].slice(0, 20);
        setHistory(updated);
        localStorage.setItem('flux_history', JSON.stringify(updated));
    };

    const handleFileChange = (e) => {
        const f = e.target.files[0];
        if (f) {
            setFile(f);
            setPreview(URL.createObjectURL(f));
        }
    };

    const handleGenerate = async () => {
        setLoading(true);
        setStep(2);
        setError(null);
        try {
            const response = await axios.post(`${API_BASE}/generate`, {
                prompt,
                width: 1024,
                height: 1024,
            });
            const imageData = response.data.image;
            setResult(imageData);
            saveToHistory({ mode: 'generate', prompt, url: imageData, date: new Date().toISOString() });
        } catch (err) {
            console.error(err);
            setError('Error generating image. Ensure your NVIDIA API Key is correct in backend/.env');
            setStep(1);
        } finally {
            setLoading(false);
        }
    };

    const handleEdit = async () => {
        setLoading(true);
        setStep(2);
        setError(null);
        const formData = new FormData();
        formData.append('prompt', prompt);
        formData.append('image', file);
        
        try {
            const response = await axios.post(`${API_BASE}/edit`, formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });
            const imageData = response.data.image;
            setResult(imageData);
            saveToHistory({ mode: 'edit', prompt, url: imageData, date: new Date().toISOString() });
        } catch (err) {
            console.error(err);
            setError('Error editing image. Check the backend logs for specific NVIDIA/Image errors.');
            setStep(1);
        } finally {
            setLoading(false);
        }
    };

    const reset = () => {
        setMode(null);
        setStep(0);
        setPrompt('');
        setFile(null);
        setPreview(null);
        setResult(null);
        setError(null);
    };

    const downloadImage = (base64Data) => {
        const link = document.createElement('a');
        link.href = base64Data.startsWith('data:') ? base64Data : `data:image/png;base64,${base64Data}`;
        link.download = 'ai-creation.png';
        link.click();
    };

    return (
        <div className="container" style={{ minHeight: '100vh', padding: '4rem 1rem' }}>
            <motion.header
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                style={{ marginBottom: '3rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
            >
                <Link to="/" style={{ color: 'var(--secondary)', display: 'flex', alignItems: 'center', gap: '8px', textDecoration: 'none', fontWeight: 'bold' }}>
                    <Home size={18} /> Back to Hub
                </Link>
                <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                    <div style={{ textAlign: 'right' }}>
                        <h1 style={{ fontSize: '1.5rem', margin: 0, textAlign: 'right' }}>Image Engine</h1>
                        <p style={{ color: 'var(--text-dim)', fontSize: '0.8rem', margin: 0 }}>FLUX.1-schnell & Kontext-dev</p>
                    </div>
                    <div style={{ background: 'var(--secondary)', padding: '10px', borderRadius: '12px' }}>
                        <Sparkles color="white" size={24} />
                    </div>
                </div>
            </motion.header>

            <main>
                <AnimatePresence mode="wait">
                    {step === 0 && (
                        <motion.div key="step0" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="glass-card" style={{ display: 'flex', flexWrap: 'wrap', gap: '2rem' }}>
                            <div className="mode-card" onClick={() => { setMode('generate'); setStep(1); }}>
                                <Sparkles size={40} />
                                <h3>Text to Image</h3>
                                <p>Generate new visuals from text prompts</p>
                                <button className="premium-button secondary" style={{ width: '100%', marginTop: 'auto' }}>Create Studio <ArrowRight size={18} /></button>
                            </div>
                            <div className="mode-card" onClick={() => { setMode('edit'); setStep(1); }}>
                                <Edit3 size={40} />
                                <h3>Image Editing</h3>
                                <p>Modify existing images with AI commands</p>
                                <button className="premium-button accent" style={{ width: '100%', marginTop: 'auto', background: 'var(--secondary)', borderBottomColor: '#1cb0f6' }}>Editor Suite <ArrowRight size={18} /></button>
                            </div>
                        </motion.div>
                    )}

                    {step === 1 && (
                        <motion.div key="step1" initial={{ x: 20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -25, opacity: 0 }} className="glass-card">
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                                <button onClick={() => setStep(0)} style={{ color: 'var(--secondary)', fontWeight: 'bold', background: 'none' }}>&lsaquo; Back</button>
                                <h2 style={{ fontSize: '1.5rem', margin: 0 }}>{mode === 'generate' ? 'Generate Visual' : 'Edit Command'}</h2>
                                <div />
                            </div>

                            {mode === 'edit' && (
                                <div style={{ marginBottom: '2.5rem' }}>
                                    <label className="upload-zone">
                                        {preview ? (
                                            <img src={preview} alt="Preview" style={{ maxWidth: '100%', maxHeight: '400px', borderRadius: '12px', border: '1px solid var(--border)' }} />
                                        ) : (
                                            <>
                                                <Upload size={48} color="var(--text-dim)" />
                                                <p style={{ marginTop: '1rem', color: 'var(--text-dim)', fontWeight: 'bold' }}>Drop or Click to Upload Source Image</p>
                                            </>
                                        )}
                                        <input type="file" hidden onChange={handleFileChange} accept="image/*" />
                                    </label>
                                </div>
                            )}

                            <div style={{ marginBottom: '2.5rem' }}>
                                <label style={{ display: 'block', marginBottom: '1rem', fontWeight: '700', fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '1px' }}>
                                    Your Prompt
                                </label>
                                <textarea 
                                    className="glass-input"
                                    style={{ width: '100%', minHeight: '120px', padding: '20px' }}
                                    placeholder={mode === 'generate' ? "e.g. A futuristic robot holding a glowing crystal orb..." : "e.g. Add purple neon lighting or make the sky look like space..."}
                                    value={prompt}
                                    onChange={(e) => setPrompt(e.target.value)}
                                />
                            </div>

                            <button 
                                className="premium-button" 
                                style={{ width: '100%', height: '64px', fontSize: '1.2rem' }}
                                onClick={mode === 'generate' ? handleGenerate : handleEdit}
                                disabled={!prompt || (mode === 'edit' && !file) || loading}
                            >
                                {loading ? <RefreshCw size={24} className="animate-spin" /> : <><Sparkles size={24} /> Create Magic</>}
                            </button>
                            
                            {error && <p style={{ color: 'var(--accent)', marginTop: '1rem', textAlign: 'center', fontWeight: 'bold' }}>{error}</p>}
                        </motion.div>
                    )}

                    {step === 2 && (
                        <motion.div key="step2" initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="glass-card" style={{ textAlign: 'center' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                                <button onClick={() => setStep(1)} style={{ color: 'var(--secondary)', fontWeight: 'bold', background: 'none' }}>&lsaquo; Back</button>
                                <h2 style={{ fontSize: '1.5rem', margin: 0 }}>AI Output</h2>
                                <div />
                            </div>

                            <div style={{ position: 'relative', minHeight: '400px', display: 'flex', justifyContent: 'center', alignItems: 'center', borderRadius: '16px', overflow: 'hidden', background: 'rgba(0,0,0,0.3)', border: '1px solid var(--border)' }}>
                                {loading ? (
                                    <div style={{ textAlign: 'center' }}>
                                        <RefreshCw size={48} className="animate-spin" color="var(--secondary)" />
                                        <p style={{ marginTop: '1.5rem', color: 'var(--text-dim)', fontWeight: 'bold' }}>NVIDIA is processing your command...</p>
                                    </div>
                                ) : (
                                    <img 
                                        src={result?.startsWith('data:') ? result : `data:image/png;base64,${result}`} 
                                        alt="Result" 
                                        style={{ maxWidth: '100%', maxHeight: '600px', display: 'block' }} 
                                    />
                                )}
                            </div>

                            {!loading && result && (
                                <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
                                    <button onClick={() => downloadImage(result)} className="premium-button secondary" style={{ flex: 1 }}><Download size={20} /> Download</button>
                                    <button onClick={reset} className="premium-button" style={{ flex: 1, background: 'rgba(255,255,255,0.05)', color: 'white', border: '1px solid var(--border)', borderBottom: 'none' }}>New Content</button>
                                </div>
                            )}
                        </motion.div>
                    )}
                </AnimatePresence>

                {history.length > 0 && (
                    <motion.section initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card" style={{ marginTop: '4rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '2rem' }}>
                            <History size={24} color="var(--secondary)" />
                            <h3 style={{ margin: 0, fontSize: '1.2rem' }}>Previous Creations</h3>
                        </div>
                        <div className="grid-history">
                            {history.map((item, i) => (
                                <div key={i} className="history-item" onClick={() => { setResult(item.url); setPrompt(item.prompt); setMode(item.mode); setStep(2); }}>
                                    <img 
                                        src={(typeof item.url === 'string' && item.url.startsWith('data:')) ? item.url : `data:image/png;base64,${item.url}`} 
                                        alt={item.prompt} 
                                        style={{ width: '100%', aspectRatio: '1/1', objectFit: 'cover' }} 
                                    />
                                    <div style={{ padding: '12px', fontSize: '0.75rem', color: 'var(--text-dim)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{item.prompt}</div>
                                </div>
                            ))}
                        </div>
                    </motion.section>
                )}
            </main>
        </div>
    );
};

export default ImageGenerator;
