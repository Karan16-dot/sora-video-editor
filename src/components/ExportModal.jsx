import React, { useState, useEffect } from 'react';
import { X, Film, Check, Download, Loader2 } from 'lucide-react';

export default function ExportModal({ isOpen, onClose, clips }) {
  const [exportState, setExportState] = useState('config'); // 'config' | 'rendering' | 'finished'
  const [progress, setProgress] = useState(0);
  const [currentPhase, setCurrentPhase] = useState('');
  const [fileName, setFileName] = useState('My_Sora_Masterpiece');
  const [resolution, setResolution] = useState('1080p');
  const [format, setFormat] = useState('mp4');

  const videoClips = clips.filter(c => c.track === 'video');
  const totalClips = clips.length;

  useEffect(() => {
    let interval;
    if (exportState === 'rendering') {
      interval = setInterval(() => {
        setProgress((prev) => {
          const next = prev + 1.5;
          if (next >= 100) {
            clearInterval(interval);
            setExportState('finished');
            return 100;
          }

          // Dynamic rendering phase titles
          if (next < 20) {
            setCurrentPhase('Stitching video blocks and camera tracks...');
          } else if (next < 45) {
            setCurrentPhase('Synthesizing Sora frame gaps...');
          } else if (next < 70) {
            setCurrentPhase('Blending audio channels and volumes...');
          } else if (next < 85) {
            setCurrentPhase('Injecting subtitles and titles...');
          } else {
            setCurrentPhase('Encoding MP4 container...');
          }
          return next;
        });
      }, 50);
    }
    return () => clearInterval(interval);
  }, [exportState]);

  if (!isOpen) return null;

  const handleStartExport = () => {
    setExportState('rendering');
    setProgress(0);
  };

  const handleDownload = () => {
    // Perform simulated browser download
    // Trigger download of a sample stock MP4 URL
    const videoUrl = videoClips[0]?.url || "https://assets.mixkit.co/videos/preview/mixkit-waves-crashing-on-rocks-from-above-41663-large.mp4";
    const link = document.createElement("a");
    link.href = videoUrl;
    link.download = `${fileName}.${format}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content fade-in">
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Film size={18} style={{ color: 'var(--accent-primary)' }} />
            <span className="modal-title">Export Project</span>
          </div>
          <button className="modal-close-btn" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        {exportState === 'config' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div className="form-group">
              <label className="form-label">File Name</label>
              <input
                type="text"
                className="inspector-text-input"
                value={fileName}
                onChange={(e) => setFileName(e.target.value)}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div className="form-group">
                <label className="form-label">Resolution</label>
                <select 
                  className="inspector-text-input" 
                  value={resolution}
                  onChange={(e) => setResolution(e.target.value)}
                  style={{ background: 'var(--bg-input)' }}
                >
                  <option value="720p">720p (Fast)</option>
                  <option value="1080p">1080p (Standard HD)</option>
                  <option value="4k">4k (Ultra HD - AI Upscaled)</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Format</label>
                <select 
                  className="inspector-text-input" 
                  value={format}
                  onChange={(e) => setFormat(e.target.value)}
                  style={{ background: 'var(--bg-input)' }}
                >
                  <option value="mp4">MP4 (H.264)</option>
                  <option value="mov">MOV (Apple ProRes)</option>
                  <option value="webm">WebM (VP9)</option>
                </select>
              </div>
            </div>

            {/* Project Summary */}
            <div style={{ padding: '12px', background: 'var(--bg-input)', border: '1px solid var(--border-color)', borderRadius: '8px', fontSize: '12px' }}>
              <div style={{ fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '6px' }}>Project Summary</div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                <span>Total Timeline Tracks:</span>
                <span style={{ color: 'var(--text-primary)' }}>3 Tracks</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                <span>Timeline Blocks:</span>
                <span style={{ color: 'var(--text-primary)' }}>{totalClips} clips</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Sora Generated:</span>
                <span style={{ color: 'var(--accent-primary)' }}>{videoClips.length} clips</span>
              </div>
            </div>

            <button className="btn btn-primary w-full" onClick={handleStartExport} disabled={totalClips === 0}>
              {totalClips === 0 ? 'Add clips to timeline first' : 'Start Video Render'}
            </button>
          </div>
        )}

        {exportState === 'rendering' && (
          <div className="render-progress-section">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="render-status-text">{currentPhase}</span>
              <Loader2 size={16} className="logo-icon" style={{ color: 'white', animation: 'spin 1.5s linear infinite', padding: '0px' }} />
            </div>

            <div className="render-progress-bar-bg">
              <div className="render-progress-bar" style={{ width: `${progress}%` }} />
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: 'var(--text-muted)' }}>
              <span>Rendering Frame {Math.round(progress * 4.5)}/450</span>
              <span>{Math.round(progress)}%</span>
            </div>
          </div>
        )}

        {exportState === 'finished' && (
          <div className="render-success-msg">
            <div className="render-success-icon">
              <Check size={32} />
            </div>
            <div>
              <h3 style={{ fontSize: '18px', fontWeight: 700, color: 'white' }}>Render Complete!</h3>
              <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '4px' }}>
                "{fileName}.{format}" is synthesized and ready to download.
              </p>
            </div>

            <div style={{ display: 'flex', gap: '10px', width: '100%', marginTop: '10px' }}>
              <button className="btn btn-primary" style={{ flex: 1 }} onClick={handleDownload}>
                <Download size={16} />
                Download Video
              </button>
              <button 
                className="btn btn-secondary" 
                style={{ flex: 1 }} 
                onClick={() => {
                  setExportState('config');
                  onClose();
                }}
              >
                Close Editor
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
