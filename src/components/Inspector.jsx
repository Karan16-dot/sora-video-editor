import React from 'react';
import { Settings, Sliders, Trash2, Scissors, Type, Info, Volume2 } from 'lucide-react';

export default function Inspector({ 
  selectedClip, 
  onUpdateClip, 
  onDeleteClip, 
  onSplitClip, 
  playheadTime 
}) {
  if (!selectedClip) {
    return (
      <div className="inspector-empty">
        <Settings size={32} style={{ color: 'var(--border-light)', marginBottom: '10px' }} />
        <p>No clip selected</p>
        <p style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>
          Select a clip on the timeline to inspect and edit its properties.
        </p>
      </div>
    );
  }

  const isVideo = selectedClip.track === 'video';
  const isAudio = selectedClip.track === 'audio';
  const isText = selectedClip.track === 'text';

  const handleTextChange = (e) => {
    onUpdateClip(selectedClip.id, { textContent: e.target.value });
  };

  const handleNameChange = (e) => {
    onUpdateClip(selectedClip.id, { name: e.target.value });
  };

  const handleSpeedChange = (e) => {
    onUpdateClip(selectedClip.id, { speed: parseFloat(e.target.value) });
  };

  const handleVolumeChange = (e) => {
    onUpdateClip(selectedClip.id, { volume: parseInt(e.target.value) });
  };

  const handleColorChange = (color) => {
    onUpdateClip(selectedClip.id, { color });
  };

  // Determine if split is valid (playhead falls within clip start & end)
  const isPlayheadInside = playheadTime > selectedClip.start && playheadTime < (selectedClip.start + selectedClip.duration);

  return (
    <div className="inspector-section fade-in">
      <div className="inspector-header">
        <Sliders size={16} />
        <span>Clip Inspector</span>
      </div>

      {/* Name / Title */}
      <div className="form-group">
        <label className="form-label">Clip Title</label>
        <input
          type="text"
          className="inspector-text-input"
          value={selectedClip.name || ''}
          onChange={handleNameChange}
        />
      </div>

      {/* Text Overlay Field (Subtitles Track Only) */}
      {isText && (
        <div className="form-group">
          <label className="form-label">
            <span>Overlay Subtitle</span>
            <Type size={12} style={{ color: 'var(--accent-tertiary)' }} />
          </label>
          <textarea
            className="prompt-textarea"
            style={{ height: '60px' }}
            value={selectedClip.textContent || ''}
            onChange={handleTextChange}
            placeholder="Type subtitles or captions to display on the video preview..."
          />
        </div>
      )}

      {/* Speed Multiplier */}
      <div className="form-group">
        <label className="form-label">
          <span>Speed Factor</span>
          <span>{selectedClip.speed || 1}x</span>
        </label>
        <div className="inspector-range-container">
          <input
            type="range"
            className="range-slider"
            min={0.25}
            max={2.0}
            step={0.25}
            value={selectedClip.speed || 1}
            onChange={handleSpeedChange}
          />
        </div>
      </div>

      {/* Volume (Video / Audio tracks only) */}
      {(isVideo || isAudio) && (
        <div className="form-group">
          <label className="form-label">
            <span>Audio Volume</span>
            <span>{selectedClip.volume ?? 100}%</span>
          </label>
          <div className="inspector-range-container">
            <Volume2 size={14} style={{ color: 'var(--text-muted)' }} />
            <input
              type="range"
              className="range-slider"
              min={0}
              max={100}
              step={5}
              value={selectedClip.volume ?? 100}
              onChange={handleVolumeChange}
            />
          </div>
        </div>
      )}

      {/* Block Color Picker */}
      <div className="form-group">
        <label className="form-label">Timeline Color Theme</label>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          {[
            '#8b5cf6', // Indigo
            '#06b6d4', // Cyan
            '#ec4899', // Pink
            '#10b981', // Green
            '#f59e0b', // Yellow
            '#ef4444', // Red
          ].map((col) => (
            <button
              key={col}
              type="button"
              style={{
                width: '24px',
                height: '24px',
                borderRadius: '50%',
                backgroundColor: col,
                border: selectedClip.color === col ? '2px solid white' : '1px solid var(--border-color)',
                cursor: 'pointer',
                scale: selectedClip.color === col ? '1.1' : '1',
                boxShadow: selectedClip.color === col ? `0 0 8px ${col}` : 'none',
                transition: 'var(--transition-fast)'
              }}
              onClick={() => handleColorChange(col)}
            />
          ))}
        </div>
      </div>

      {/* Quick Action buttons */}
      <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
        <button
          className="btn btn-secondary"
          style={{ flex: 1, padding: '8px' }}
          disabled={!isPlayheadInside}
          onClick={() => onSplitClip(selectedClip.id)}
          title={isPlayheadInside ? "Split this clip into two at current playhead position" : "Move playhead over this clip to split it"}
        >
          <Scissors size={14} />
          Split Clip
        </button>
        <button
          className="btn btn-secondary"
          style={{ 
            flex: 1, 
            padding: '8px', 
            borderColor: 'rgba(239, 68, 68, 0.3)',
            color: '#ef4444'
          }}
          onClick={() => onDeleteClip(selectedClip.id)}
        >
          <Trash2 size={14} />
          Delete
        </button>
      </div>

      {/* Sora AI Metadata Details */}
      {selectedClip.soraMetadata && (
        <div 
          style={{ 
            background: 'var(--bg-input)', 
            border: '1px solid var(--border-color)', 
            borderRadius: '8px',
            padding: '12px',
            marginTop: '15px',
            display: 'flex',
            flexDirection: 'column',
            gap: '8px'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', fontWeight: 700, color: 'var(--accent-primary)' }}>
            <Info size={12} />
            <span>Sora Generation Metadata</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '11px', color: 'var(--text-secondary)' }}>
            <div>
              <span style={{ color: 'var(--text-muted)' }}>Sora Prompt:</span>
              <p style={{ marginTop: '2px', color: 'var(--text-primary)', fontStyle: 'italic', lineHeight: '1.4' }}>
                "{selectedClip.soraMetadata.prompt}"
              </p>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid var(--border-color)', paddingTop: '6px' }}>
              <span>Aspect Ratio:</span>
              <span style={{ color: 'var(--text-primary)', fontFamily: 'var(--font-mono)' }}>{selectedClip.soraMetadata.aspectRatio}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Camera Move:</span>
              <span style={{ color: 'var(--text-primary)' }}>{selectedClip.soraMetadata.cameraMovement}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Seed ID:</span>
              <span style={{ color: 'var(--text-primary)', fontFamily: 'var(--font-mono)' }}>{selectedClip.soraMetadata.seed}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Render Time:</span>
              <span>{selectedClip.soraMetadata.timestamp}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
