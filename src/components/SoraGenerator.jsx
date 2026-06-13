import React, { useState } from 'react';
import { Sparkles, Video, ArrowLeft, ArrowRight, ArrowUp, ArrowDown, ZoomIn, ZoomOut, RotateCw, RefreshCw, VideoOff, Info } from 'lucide-react';
import { STYLE_PRESETS, CAMERA_MOVEMENTS } from '../mockData';

export default function SoraGenerator({ onGenerate, isGenerating }) {
  const [prompt, setPrompt] = useState('A drone shot sweeping over a neon-lit cyberpunk city street, raining, reflections on the pavement, 8k');
  const [negativePrompt, setNegativePrompt] = useState('blurry, low quality, static, text, watermark');
  const [aspectRatio, setAspectRatio] = useState('16:9');
  const [duration, setDuration] = useState(10);
  const [selectedStyle, setSelectedStyle] = useState('s_cyberpunk');
  const [selectedCamera, setSelectedCamera] = useState('cam_orbit');
  const [cameraSpeed, setCameraSpeed] = useState(5);
  const [showAdvanced, setShowAdvanced] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!prompt.trim() || isGenerating) return;

    onGenerate({
      prompt,
      negativePrompt,
      aspectRatio,
      duration,
      styleId: selectedStyle,
      cameraMovement: selectedCamera,
      cameraSpeed,
    });
  };

  const getCameraIcon = (iconName) => {
    switch (iconName) {
      case 'arrow-left': return <ArrowLeft size={16} />;
      case 'arrow-right': return <ArrowRight size={16} />;
      case 'arrow-up': return <ArrowUp size={16} />;
      case 'arrow-down': return <ArrowDown size={16} />;
      case 'zoom-in': return <ZoomIn size={16} />;
      case 'zoom-out': return <ZoomOut size={16} />;
      case 'rotate-cw': return <RotateCw size={16} />;
      case 'refresh-cw': return <RefreshCw size={16} />;
      default: return <VideoOff size={16} />;
    }
  };

  const loadPresetPrompt = (text) => {
    setPrompt(text);
  };

  return (
    <div className="left-sidebar">
      <div className="sidebar-title">
        <Sparkles size={18} className="logo-icon" style={{ color: 'white', padding: '3px' }} />
        <span>Sora AI Engine</span>
      </div>

      <form onSubmit={handleSubmit} className="generator-form">
        {/* Prompts presets */}
        <div className="form-group">
          <label className="form-label">
            <span>AI Prompt</span>
            <span 
              className="form-label-desc" 
              style={{ color: 'var(--accent-secondary)', cursor: 'pointer', fontWeight: 500 }}
              onClick={() => {
                const presets = [
                  "A majestic woolly mammoth walking through a snowy meadow, cinematic drone shot, high detail",
                  "Close up of an astronaut walking in a glowing red alien desert, reflection in visor",
                  "A giant robot painting a canvas in a modern art gallery, claymation style, stop motion",
                  "Waves crashing on black volcanic sand beach, golden hour light, high frame rate"
                ];
                const rand = presets[Math.floor(Math.random() * presets.length)];
                loadPresetPrompt(rand);
              }}
            >
              Surprise Me!
            </span>
          </label>
          <textarea
            className="prompt-textarea"
            placeholder="Describe the video scene you want Sora to generate..."
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
          />
        </div>

        {/* Aspect Ratio */}
        <div className="form-group">
          <label className="form-label">Aspect Ratio</label>
          <div className="aspect-ratio-grid">
            {[
              { label: '16:9', desc: 'Widescreen', w: 18, h: 10 },
              { label: '9:16', desc: 'Vertical', w: 10, h: 18 },
              { label: '1:1', desc: 'Square', w: 14, h: 14 }
            ].map((ratio) => (
              <button
                key={ratio.label}
                type="button"
                className={`ratio-btn ${aspectRatio === ratio.label ? 'active' : ''}`}
                onClick={() => setAspectRatio(ratio.label)}
              >
                <div 
                  className="ratio-box" 
                  style={{ width: `${ratio.w}px`, height: `${ratio.h}px` }} 
                />
                <span className="ratio-text">{ratio.label}</span>
                <span style={{ fontSize: '9px', color: 'var(--text-muted)' }}>{ratio.desc}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Duration */}
        <div className="form-group">
          <label className="form-label">
            <span>Clip Duration</span>
            <span>{duration}s</span>
          </label>
          <input
            type="range"
            className="range-slider"
            min={5}
            max={15}
            step={1}
            value={duration}
            onChange={(e) => setDuration(Number(e.target.value))}
          />
        </div>

        {/* Style Presets */}
        <div className="form-group">
          <label className="form-label">Artistic Style Preset</label>
          <div className="style-grid">
            {STYLE_PRESETS.map((style) => (
              <div
                key={style.id}
                className={`style-card ${selectedStyle === style.id ? 'active' : ''}`}
                onClick={() => setSelectedStyle(style.id)}
                title={style.description}
              >
                <img src={style.thumbnail} alt={style.name} className="style-card-image" />
                <div className="style-card-overlay">
                  <span className="style-card-name">{style.name}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Camera Movements */}
        <div className="form-group">
          <label className="form-label">Sora Camera Motion</label>
          <div className="camera-control-container">
            <div className="camera-controls-grid">
              {CAMERA_MOVEMENTS.map((cam) => (
                <button
                  key={cam.id}
                  type="button"
                  className={`cam-btn ${selectedCamera === cam.id ? 'active' : ''}`}
                  onClick={() => setSelectedCamera(cam.id)}
                >
                  {getCameraIcon(cam.icon)}
                  <span>{cam.name}</span>
                </button>
              ))}
            </div>
            
            <div className="form-group" style={{ marginTop: '4px' }}>
              <label className="form-label" style={{ fontSize: '10px' }}>
                <span>Motion Intensity</span>
                <span>{cameraSpeed}x</span>
              </label>
              <input
                type="range"
                className="range-slider"
                min={1}
                max={10}
                value={cameraSpeed}
                onChange={(e) => setCameraSpeed(Number(e.target.value))}
              />
            </div>
          </div>
        </div>

        {/* Advanced Toggle */}
        <div className="switch-container">
          <span className="form-label" style={{ margin: 0 }}>Advanced Parameters</span>
          <label className="switch">
            <input 
              type="checkbox" 
              checked={showAdvanced}
              onChange={(e) => setShowAdvanced(e.target.checked)}
            />
            <span className="slider-switch"></span>
          </label>
        </div>

        {showAdvanced && (
          <div className="form-group fade-in">
            <label className="form-label">Negative Prompt</label>
            <input
              type="text"
              className="inspector-text-input"
              value={negativePrompt}
              onChange={(e) => setNegativePrompt(e.target.value)}
              placeholder="Features to avoid..."
            />
            <div style={{ display: 'flex', gap: '6px', alignItems: 'center', marginTop: '4px' }}>
              <Info size={12} style={{ color: 'var(--text-muted)' }} />
              <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>
                Sora will penalize tokens in negative prompt.
              </span>
            </div>
          </div>
        )}

        {/* Submit */}
        <button
          type="submit"
          className="btn btn-primary w-full"
          disabled={isGenerating || !prompt.trim()}
          style={{ height: '44px', marginTop: '10px' }}
        >
          <Sparkles size={16} />
          {isGenerating ? 'Generating Sora Clip...' : 'Generate with Sora'}
        </button>
      </form>
    </div>
  );
}
