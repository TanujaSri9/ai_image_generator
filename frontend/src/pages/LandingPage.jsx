import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, Video, Image as ImageIcon, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';

const LandingPage = () => {
    return (
        <div className="container" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', textAlign: 'center' }}>
            <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8 }}
                style={{ marginBottom: '4rem' }}
            >
                <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1.5rem' }}>
                    <div style={{ background: 'rgba(28, 176, 246, 0.1)', padding: '12px', borderRadius: '50px', border: '1px solid var(--secondary)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <Sparkles size={18} color="var(--secondary)" />
                        <span style={{ fontSize: '0.85rem', fontWeight: '700', color: 'var(--secondary)', textTransform: 'uppercase', letterSpacing: '1px' }}>AI Content Engine v2.0</span>
                    </div>
                </div>
                
                <h1 style={{ fontSize: '4.5rem', lineHeight: '1.1', marginBottom: '1.5rem', background: 'linear-gradient(to bottom, #fff 30%, #94a3b8 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                    AI Content <br /> Generator
                </h1>
                
                <p style={{ fontSize: '1.25rem', color: 'var(--text-dim)', maxWidth: '600px', margin: '0 auto' }}>
                    Unlock limitless creativity. Generate stunning high-fidelity images and cinematic videos in seconds using NVIDIA powered FLUX models.
                </p>
            </motion.div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '2rem', justifyContent: 'center', maxWidth: '900px', width: '100%' }}>
                <Link to="/image" className="mode-card" style={{ flex: '1', minWidth: '340px' }}>
                    <div style={{ background: 'rgba(28, 176, 246, 0.1)', padding: '24px', borderRadius: '24px', marginBottom: '1rem' }}>
                        <ImageIcon size={48} color="var(--secondary)" />
                    </div>
                    <h3>Generate Images</h3>
                    <p>Create hyper-realistic portraits, landscapes and digital art using FLUX.1-schnell.</p>
                    <div className="premium-button secondary" style={{ marginTop: 'auto', width: '100%' }}>
                        Start Imaging <ArrowRight size={18} />
                    </div>
                </Link>

                <Link to="/video" className="mode-card" style={{ flex: '1', minWidth: '340px' }}>
                    <div style={{ background: 'rgba(88, 204, 2, 0.1)', padding: '24px', borderRadius: '24px', marginBottom: '1rem' }}>
                        <Video size={48} color="var(--primary)" />
                    </div>
                    <h3 style={{ color: 'white' }}>Generate Videos</h3>
                    <p>Transform text into high-quality cinematic video sequences (Coming Soon).</p>
                    <div className="premium-button" style={{ marginTop: 'auto', width: '100%' }}>
                        Launch Video <ArrowRight size={18} />
                    </div>
                </Link>
            </div>

            <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1 }}
                style={{ marginTop: '5rem', color: 'var(--text-dim)' }}
            >
                <div style={{ fontSize: '0.9rem', marginBottom: '1rem' }}>Powered by</div>
                <div style={{ display: 'flex', gap: '2rem', justifyContent: 'center' }}>
                    <img src="https://upload.wikimedia.org/wikipedia/commons/2/21/Nvidia_logo.svg" alt="Nvidia" style={{ height: '24px', opacity: 0.5 }} />
                    <div style={{ fontSize: '1.2rem', fontWeight: '900', opacity: 0.5, fontStyle: 'italic' }}>FLUX.1</div>
                </div>
            </motion.div>
        </div>
    );
};

export default LandingPage;
