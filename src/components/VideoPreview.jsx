import React, { useRef, useEffect, useState } from 'react';
import { Play, Pause, Square, SkipBack, Volume2, VolumeX, Maximize, Sparkles, Loader2, ArrowRight } from 'lucide-react';

export default function VideoPreview({
  clips,
  isPlaying,
  setIsPlaying,
  playheadTime,
  onSeek,
  generationQueue,
  totalTimelineDuration
}) {
  const videoRef = useRef(null);
  const audioRef = useRef(null);
  const [muted, setMuted] = useState(false);
  const [volume, setVolume] = useState(80);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const viewportRef = useRef(null);

  // 1. Find the active clips at the current playhead time
  const activeVideoClip = clips.find(c => 
    c.track === 'video' && 
    playheadTime >= c.start && 
    playheadTime < (c.start + c.duration)
  );

  const activeAudioClip = clips.find(c => 
    c.track === 'audio' && 
    playheadTime >= c.start && 
    playheadTime < (c.start + c.duration)
  );

  const activeTextClip = clips.find(c => 
    c.track === 'text' && 
    playheadTime >= c.start && 
    playheadTime < (c.start + c.duration)
  );

  // 2. Playback synchronization effect
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (activeVideoClip) {
      // If video source needs to change
      const expectedSrc = activeVideoClip.url;
      if (video.src !== expectedSrc) {
        video.src = expectedSrc;
        video.load();
      }

      // Sync playback rate
      video.playbackRate = activeVideoClip.speed || 1;

      // Sync current time
      const clipOffset = playheadTime - activeVideoClip.start;
      const expectedVideoTime = clipOffset * (activeVideoClip.speed || 1);
      
      // Prevent infinite loop adjustments (only seek if drift > 0.15s)
      if (Math.abs(video.currentTime - expectedVideoTime) > 0.15) {
        video.currentTime = expectedVideoTime;
      }

      // Sync play/pause state
      if (isPlaying) {
        video.play().catch(() => {});
      } else {
        video.pause();
      }
    } else {
      video.pause();
    }
  }, [activeVideoClip, isPlaying]);

  // Audio Sync
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    if (activeAudioClip) {
      const expectedSrc = activeAudioClip.url;
      if (audio.src !== expectedSrc) {
        audio.src = expectedSrc;
        audio.load();
      }

      audio.playbackRate = activeAudioClip.speed || 1;
      
      const clipOffset = playheadTime - activeAudioClip.start;
      const expectedAudioTime = clipOffset * (activeAudioClip.speed || 1);

      if (Math.abs(audio.currentTime - expectedAudioTime) > 0.15) {
        audio.currentTime = expectedAudioTime;
      }

      // Sync volume (combining user master volume and clip volume settings)
      audio.volume = (volume / 100) * ((activeAudioClip.volume ?? 100) / 100);

      if (isPlaying) {
        audio.play().catch(() => {});
      } else {
        audio.pause();
      }
    } else {
      audio.pause();
    }
  }, [activeAudioClip, isPlaying, volume]);

  // If playing but no video clip is active, we advance the playhead using a standard interval
  useEffect(() => {
    let lastTime = performance.now();
    let frameId;

    const tick = (now) => {
      if (!isPlaying) return;
      
      const delta = (now - lastTime) / 1000;
      lastTime = now;

      if (activeVideoClip) {
        // If there's a video running, sync the playhead to the video's actual progress
        const video = videoRef.current;
        if (video && !video.paused) {
          const videoProgress = video.currentTime / (activeVideoClip.speed || 1);
          const newPlayhead = activeVideoClip.start + videoProgress;
          onSeek(Math.min(totalTimelineDuration, newPlayhead));
        } else {
          // If video is loading/stalled, advance manually
          onSeek(prev => Math.min(totalTimelineDuration, prev + delta));
        }
      } else {
        // Advance manually
        onSeek(prev => Math.min(totalTimelineDuration, prev + delta));
      }

      // Loop project or stop at end
      if (playheadTime >= totalTimelineDuration) {
        setIsPlaying(false);
        onSeek(0);
      }

      frameId = requestAnimationFrame(tick);
    };

    if (isPlaying) {
      lastTime = performance.now();
      frameId = requestAnimationFrame(tick);
    }

    return () => cancelAnimationFrame(frameId);
  }, [isPlaying, activeVideoClip, playheadTime, totalTimelineDuration]);

  // Video ended handling
  const handleVideoEnded = () => {
    // If the active clip ends, the animation tick handles transitions, but let's force check
    if (activeVideoClip) {
      onSeek(activeVideoClip.start + activeVideoClip.duration);
    }
  };

  const toggleMute = () => {
    const v = videoRef.current;
    if (v) {
      v.muted = !muted;
    }
    setMuted(!muted);
  };

  const handleVolumeSliderChange = (e) => {
    const vol = parseInt(e.target.value);
    setVolume(vol);
    const v = videoRef.current;
    if (v) {
      v.volume = vol / 100;
    }
  };

  const handleFullscreen = () => {
    if (!viewportRef.current) return;
    if (!document.fullscreenElement) {
      viewportRef.current.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  const formatTime = (time) => {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    const ms = Math.floor((time % 1) * 10);
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}.${ms}`;
  };

  return (
    <div className="main-preview">
      {/* Viewport Canvas container */}
      <div className="preview-viewport" ref={viewportRef}>
        <div className="canvas-container" style={{ borderColor: activeVideoClip ? 'var(--border-light)' : 'var(--border-color)' }}>
          
          {/* Active Video Tag */}
          <video
            ref={videoRef}
            className="canvas-video"
            onEnded={handleVideoEnded}
            muted={muted}
            playsInline
            style={{ display: activeVideoClip ? 'block' : 'none' }}
          />

          {/* Hidden Audio Tag */}
          <audio ref={audioRef} />

          {/* Subtitle/Text Overlay */}
          {activeTextClip && (
            <div 
              className="canvas-overlay-text fade-in"
              style={{
                fontSize: '24px',
                color: activeTextClip.color || 'white',
                bottom: '15%'
              }}
            >
              {activeTextClip.textContent || "Subtitle Overlay"}
            </div>
          )}

          {/* Camera Motion Vector Simulation Graphic */}
          {isPlaying && activeVideoClip?.soraMetadata?.cameraMovement && (
            <div 
              style={{
                position: 'absolute',
                top: '12px',
                left: '12px',
                background: 'rgba(0,0,0,0.6)',
                border: '1px solid var(--accent-secondary)',
                borderRadius: '6px',
                padding: '4px 8px',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                fontSize: '10px',
                color: 'var(--accent-secondary)',
                pointerEvents: 'none'
              }}
            >
              <Sparkles size={10} style={{ animation: 'pulse 1s infinite' }} />
              <span>Sora Camera Active: {activeVideoClip.soraMetadata.cameraMovement}</span>
            </div>
          )}

          {/* Placeholder when timeline spot is empty */}
          {!activeVideoClip && (
            <div className="no-clip-placeholder">
              <FilmIconPlaceholder className="no-clip-icon" />
              <h3 style={{ fontSize: '16px', color: 'var(--text-primary)', fontWeight: 600 }}>Empty Timeline Position</h3>
              <p style={{ fontSize: '12px', color: 'var(--text-muted)', maxWidth: '280px', margin: '0 auto' }}>
                Drag a video clip here from the Library, or write a prompt on the left to generate new AI video clips using Sora!
              </p>
            </div>
          )}
        </div>

        {/* Playback Controls Toolbar */}
        <div className="preview-controls">
          <div className="play-controls">
            <button 
              className="btn-icon" 
              onClick={() => onSeek(0)}
              title="Rewind to start"
            >
              <SkipBack size={16} />
            </button>
            
            <button 
              className="btn-icon" 
              style={{ 
                background: isPlaying ? 'var(--accent-primary-glow)' : 'var(--bg-card)', 
                borderColor: isPlaying ? 'var(--accent-primary)' : 'var(--border-color)',
                color: isPlaying ? 'var(--accent-primary)' : 'var(--text-primary)' 
              }}
              onClick={() => setIsPlaying(!isPlaying)}
              title={isPlaying ? "Pause playback" : "Play timeline sequence"}
            >
              {isPlaying ? <Pause size={18} fill="currentColor" /> : <Play size={18} fill="currentColor" />}
            </button>

            <button 
              className="btn-icon" 
              onClick={() => {
                setIsPlaying(false);
                onSeek(0);
              }}
              title="Stop playback"
            >
              <Square size={14} fill="currentColor" />
            </button>
          </div>

          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            <span className="timecode-display">{formatTime(playheadTime)}</span>
            <span style={{ color: 'var(--text-muted)', fontSize: '12px' }}>/</span>
            <span style={{ fontSize: '12px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
              {formatTime(totalTimelineDuration)}
            </span>
          </div>

          <div className="preview-right-controls">
            <div className="volume-control">
              <button 
                className="btn-icon" 
                style={{ width: '28px', height: '28px', border: 'none', background: 'none' }}
                onClick={toggleMute}
              >
                {muted || volume === 0 ? <VolumeX size={14} /> : <Volume2 size={14} />}
              </button>
              <input
                type="range"
                className="range-slider"
                style={{ width: '60px' }}
                min={0}
                max={100}
                value={volume}
                onChange={handleVolumeSliderChange}
              />
            </div>
            
            <button 
              className="btn-icon" 
              onClick={handleFullscreen}
              title="Toggle fullscreen player"
            >
              <Maximize size={14} />
            </button>
          </div>
        </div>
      </div>

      {/* Sora Live Rendering Queue Overlay */}
      <div className="generation-queue-panel">
        <div className="queue-title">
          <span>Sora AI Generation Queue</span>
          {generationQueue.length > 0 && (
            <span style={{ color: 'var(--accent-primary)', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <Loader2 size={10} style={{ animation: 'spin 1.5s linear infinite' }} />
              {generationQueue.length} Active Job{generationQueue.length > 1 ? 's' : ''}
            </span>
          )}
        </div>

        <div className="queue-items">
          {generationQueue.length === 0 ? (
            <div 
              style={{ 
                color: 'var(--text-muted)', 
                fontSize: '12px', 
                display: 'flex', 
                alignItems: 'center', 
                gap: '8px',
                paddingLeft: '4px'
              }}
            >
              <Sparkles size={12} />
              <span>Queue is idle. Enter a prompt to generate videos.</span>
            </div>
          ) : (
            generationQueue.map((job) => (
              <div key={job.id} className="queue-card active">
                <div className="queue-prompt" title={job.prompt}>
                  "{job.prompt}"
                </div>
                
                <div className="queue-progress-container">
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '9px', color: 'var(--text-secondary)' }}>
                    <span>{job.status}</span>
                    <span>{job.progress}%</span>
                  </div>
                  <div className="queue-progress-bar-bg">
                    <div 
                      className="queue-progress-bar" 
                      style={{ width: `${job.progress}%` }} 
                    />
                  </div>
                </div>

                <div className="queue-meta">
                  <span>Aspect: {job.aspectRatio}</span>
                  <span>{job.duration}s clip</span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

// Simple helper fallback icon
function FilmIconPlaceholder({ className }) {
  return (
    <svg 
      className={className} 
      width="48" 
      height="48" 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="1.5" 
      strokeLinecap="round" 
      strokeLinejoin="round"
    >
      <rect width="18" height="18" x="3" y="3" rx="2" />
      <path d="M7 3v18" />
      <path d="M17 3v18" />
      <path d="M3 7.5h4" />
      <path d="M3 12h18" />
      <path d="M3 16.5h4" />
      <path d="M17 7.5h4" />
      <path d="M17 16.5h4" />
    </svg>
  );
}
