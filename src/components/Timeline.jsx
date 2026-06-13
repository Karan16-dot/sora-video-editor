import React, { useRef, useState, useEffect } from 'react';
import { Play, Scissors, Trash2, Plus, ZoomIn, ZoomOut, Type, Music, Video, RefreshCcw } from 'lucide-react';

export default function Timeline({
  clips,
  selectedClipId,
  onSelectClip,
  playheadTime,
  onSeek,
  zoomLevel,
  setZoomLevel,
  onUpdateClip,
  onDeleteClip,
  onSplitClip,
  onAddTextClip,
  totalDuration = 45 // visible scroll duration
}) {
  const rulerRef = useRef(null);
  const tracksContainerRef = useRef(null);
  const [isScrubbing, setIsScrubbing] = useState(false);
  const [draggedClip, setDraggedClip] = useState(null); // { id, type: 'move' | 'trim-left' | 'trim-right', initialStart, initialDuration, startX }

  // Generate ruler tick marks
  const tickSpacing = zoomLevel; // pixels per second
  const ticks = [];
  for (let i = 0; i <= totalDuration; i++) {
    ticks.push(i);
  }

  // Handle Scrubbing (Playhead seeking)
  const handleRulerMouseDown = (e) => {
    setIsScrubbing(true);
    scrub(e);
  };

  const scrub = (e) => {
    if (!rulerRef.current) return;
    const rect = rulerRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const time = Math.max(0, Math.min(totalDuration, x / zoomLevel));
    onSeek(time);
  };

  // Drag and Trim Handlers
  const handleClipMouseDown = (e, clip, action) => {
    e.stopPropagation();
    onSelectClip(clip.id);
    
    setDraggedClip({
      id: clip.id,
      action, // 'move' | 'trim-left' | 'trim-right'
      initialStart: clip.start,
      initialDuration: clip.duration,
      startX: e.clientX,
      originalDuration: clip.originalDuration || clip.duration
    });
  };

  useEffect(() => {
    const handleMouseMove = (e) => {
      if (isScrubbing) {
        scrub(e);
      } else if (draggedClip) {
        const deltaX = e.clientX - draggedClip.startX;
        const deltaSeconds = deltaX / zoomLevel;
        
        if (draggedClip.action === 'move') {
          let newStart = Math.max(0, draggedClip.initialStart + deltaSeconds);
          // Snap to integer seconds or another clip boundary could be added, let's keep it smooth
          onUpdateClip(draggedClip.id, { start: newStart });
        } else if (draggedClip.action === 'trim-right') {
          // Adjust duration, cap at original asset duration if applicable
          let newDuration = Math.max(0.5, draggedClip.initialDuration + deltaSeconds);
          if (draggedClip.originalDuration) {
            newDuration = Math.min(draggedClip.originalDuration, newDuration);
          }
          onUpdateClip(draggedClip.id, { duration: newDuration });
        } else if (draggedClip.action === 'trim-left') {
          // Adjust start time and offset duration
          let newStart = Math.max(0, draggedClip.initialStart + deltaSeconds);
          let durationReduction = newStart - draggedClip.initialStart;
          let newDuration = Math.max(0.5, draggedClip.initialDuration - durationReduction);
          
          if (newDuration > 0.5) {
            onUpdateClip(draggedClip.id, { start: newStart, duration: newDuration });
          }
        }
      }
    };

    const handleMouseUp = () => {
      setIsScrubbing(false);
      setDraggedClip(null);
    };

    if (isScrubbing || draggedClip) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isScrubbing, draggedClip, zoomLevel]);

  // Format time in MM:SS
  const formatTime = (time) => {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    const ms = Math.floor((time % 1) * 10);
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}.${ms}`;
  };

  const selectedClip = clips.find(c => c.id === selectedClipId);
  const isPlayheadInsideSelected = selectedClip && 
    playheadTime > selectedClip.start && 
    playheadTime < (selectedClip.start + selectedClip.duration);

  return (
    <div className="timeline-panel">
      {/* Timeline Toolbar */}
      <div className="timeline-toolbar">
        <div className="timeline-tools-left">
          <button 
            className="btn btn-secondary btn-icon" 
            style={{ width: 'auto', height: '28px', padding: '0 10px', fontSize: '11px' }}
            onClick={onAddTextClip}
            title="Insert a customizable text overlay track block"
          >
            <Plus size={12} />
            <Type size={12} style={{ marginRight: '4px' }} />
            Add Title Overlay
          </button>
          
          <div style={{ width: '1px', height: '16px', background: 'var(--border-color)', margin: '0 8px' }} />

          <button
            className="timeline-tool-btn"
            disabled={!selectedClipId || !isPlayheadInsideSelected}
            onClick={() => onSplitClip(selectedClipId)}
            title="Split selected clip at playhead"
          >
            <Scissors size={14} />
          </button>

          <button
            className="timeline-tool-btn"
            disabled={!selectedClipId}
            onClick={() => onDeleteClip(selectedClipId)}
            title="Delete selected clip"
          >
            <Trash2 size={14} />
          </button>
        </div>

        <div className="timeline-tools-right">
          {/* Zoom controls */}
          <div className="timeline-zoom-slider">
            <ZoomOut size={12} />
            <input
              type="range"
              className="range-slider"
              style={{ width: '80px' }}
              min={10}
              max={60}
              value={zoomLevel}
              onChange={(e) => setZoomLevel(Number(e.target.value))}
            />
            <ZoomIn size={12} />
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '10px' }}>zoom: {zoomLevel}px/s</span>
          </div>

          <div className="timecode-display" style={{ padding: '2px 8px', fontSize: '12px' }}>
            {formatTime(playheadTime)}
          </div>
        </div>
      </div>

      {/* Tracks Area */}
      <div className="timeline-editor-area">
        
        {/* Track Headers Column (Static) */}
        <div className="timeline-headers-column">
          {/* Empty spacer for the ruler height */}
          <div style={{ height: '24px', borderBottom: '1px solid var(--border-color)', background: 'var(--bg-timeline)' }} />
          
          <div className="timeline-track-header">
            <span className="track-name">Video Track</span>
            <span className="track-type" style={{ color: 'var(--accent-primary)' }}>Sora AI / MP4</span>
          </div>
          
          <div className="timeline-track-header">
            <span className="track-name">Audio Track</span>
            <span className="track-type" style={{ color: 'var(--accent-secondary)' }}>Music / FX</span>
          </div>
          
          <div className="timeline-track-header">
            <span className="track-name">Subtitle Track</span>
            <span className="track-type" style={{ color: 'var(--accent-tertiary)' }}>Text overlay</span>
          </div>
        </div>

        {/* Tracks Blocks Column (Scrollable) */}
        <div 
          className="timeline-tracks-column" 
          ref={tracksContainerRef}
          style={{ position: 'relative' }}
        >
          {/* Ruler Section */}
          <div 
            className="timeline-ruler" 
            ref={rulerRef} 
            onMouseDown={handleRulerMouseDown}
            style={{ width: `${totalDuration * zoomLevel}px`, cursor: 'ew-resize' }}
          >
            {ticks.map((tick) => (
              <div 
                key={tick} 
                className={`ruler-tick ${tick % 5 === 0 ? 'major' : ''}`}
                style={{ left: `${tick * zoomLevel}px`, height: tick % 5 === 0 ? '100%' : '50%' }}
              >
                {tick % 5 === 0 && (
                  <span className="ruler-time-label">
                    {tick}s
                  </span>
                )}
              </div>
            ))}
          </div>

          {/* Interactive Playhead Line */}
          <div 
            className="timeline-playhead-line"
            style={{ left: `${playheadTime * zoomLevel}px` }}
          >
            <div className="timeline-playhead-handle" />
          </div>

          {/* Track 1: Video Track */}
          <div 
            className="timeline-track-row"
            style={{ width: `${totalDuration * zoomLevel}px` }}
          >
            {clips.filter(c => c.track === 'video').map(clip => (
              <div
                key={clip.id}
                className={`timeline-item-block video ${selectedClipId === clip.id ? 'selected' : ''}`}
                style={{
                  left: `${clip.start * zoomLevel}px`,
                  width: `${clip.duration * zoomLevel}px`,
                  borderLeftColor: clip.color || 'var(--accent-primary)',
                  boxShadow: selectedClipId === clip.id ? `0 0 10px ${clip.color || 'var(--accent-primary)'}` : 'none'
                }}
                onMouseDown={(e) => handleClipMouseDown(e, clip, 'move')}
              >
                {/* Trim Left Handle */}
                <div 
                  className="block-trim-handle left" 
                  onMouseDown={(e) => handleClipMouseDown(e, clip, 'trim-left')} 
                />
                
                <div className="timeline-block-content">
                  <Video size={12} className="timeline-block-icon" style={{ color: clip.color }} />
                  <span className="timeline-block-text">{clip.name}</span>
                  <span className="timeline-block-duration">{clip.duration.toFixed(1)}s</span>
                </div>

                {/* Trim Right Handle */}
                <div 
                  className="block-trim-handle right" 
                  onMouseDown={(e) => handleClipMouseDown(e, clip, 'trim-right')} 
                />
              </div>
            ))}
          </div>

          {/* Track 2: Audio Track */}
          <div 
            className="timeline-track-row"
            style={{ width: `${totalDuration * zoomLevel}px` }}
          >
            {clips.filter(c => c.track === 'audio').map(clip => (
              <div
                key={clip.id}
                className={`timeline-item-block audio ${selectedClipId === clip.id ? 'selected' : ''}`}
                style={{
                  left: `${clip.start * zoomLevel}px`,
                  width: `${clip.duration * zoomLevel}px`,
                  borderLeftColor: clip.color || 'var(--accent-secondary)',
                  boxShadow: selectedClipId === clip.id ? `0 0 10px ${clip.color || 'var(--accent-secondary)'}` : 'none'
                }}
                onMouseDown={(e) => handleClipMouseDown(e, clip, 'move')}
              >
                <div 
                  className="block-trim-handle left" 
                  onMouseDown={(e) => handleClipMouseDown(e, clip, 'trim-left')} 
                />
                <div className="timeline-block-content">
                  <Music size={12} className="timeline-block-icon" style={{ color: clip.color }} />
                  <span className="timeline-block-text">{clip.name}</span>
                  <span className="timeline-block-duration">{clip.duration.toFixed(1)}s</span>
                </div>
                <div 
                  className="block-trim-handle right" 
                  onMouseDown={(e) => handleClipMouseDown(e, clip, 'trim-right')} 
                />
              </div>
            ))}
          </div>

          {/* Track 3: Subtitle/Text Track */}
          <div 
            className="timeline-track-row"
            style={{ width: `${totalDuration * zoomLevel}px` }}
          >
            {clips.filter(c => c.track === 'text').map(clip => (
              <div
                key={clip.id}
                className={`timeline-item-block text ${selectedClipId === clip.id ? 'selected' : ''}`}
                style={{
                  left: `${clip.start * zoomLevel}px`,
                  width: `${clip.duration * zoomLevel}px`,
                  borderLeftColor: clip.color || 'var(--accent-tertiary)',
                  boxShadow: selectedClipId === clip.id ? `0 0 10px ${clip.color || 'var(--accent-tertiary)'}` : 'none'
                }}
                onMouseDown={(e) => handleClipMouseDown(e, clip, 'move')}
              >
                <div 
                  className="block-trim-handle left" 
                  onMouseDown={(e) => handleClipMouseDown(e, clip, 'trim-left')} 
                />
                <div className="timeline-block-content">
                  <Type size={12} className="timeline-block-icon" style={{ color: clip.color }} />
                  <span className="timeline-block-text">"{clip.textContent || clip.name}"</span>
                  <span className="timeline-block-duration">{clip.duration.toFixed(1)}s</span>
                </div>
                <div 
                  className="block-trim-handle right" 
                  onMouseDown={(e) => handleClipMouseDown(e, clip, 'trim-right')} 
                />
              </div>
            ))}
          </div>

        </div>
      </div>
    </div>
  );
}
