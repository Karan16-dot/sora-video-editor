import React, { useState } from 'react';
import { Sparkles, Film, Trash2, Download, HelpCircle, User, RefreshCw, FolderPlus } from 'lucide-react';
import SoraGenerator from './components/SoraGenerator';
import VideoPreview from './components/VideoPreview';
import Timeline from './components/Timeline';
import MediaLibrary from './components/MediaLibrary';
import Inspector from './components/Inspector';
import ExportModal from './components/ExportModal';
import { MOCK_VIDEOS, MOCK_AUDIO, getSimulatedVideo } from './mockData';

export default function App() {
  // 1. Initial starter assets
  const [libraryClips, setLibraryClips] = useState([...MOCK_VIDEOS]);
  const [audioTracks] = useState([...MOCK_AUDIO]);

  // 2. Demo timeline initialization (for high-fidelity initial experience)
  const initialTimeline = [
    {
      id: 'demo_video_1',
      mediaId: 'v_cyberpunk',
      name: 'Cyberpunk Neo-Tokyo Street',
      track: 'video',
      start: 0,
      duration: 8,
      originalDuration: 8,
      speed: 1.0,
      volume: 100,
      color: '#8b5cf6',
      url: 'https://assets.mixkit.co/videos/preview/mixkit-futuristic-subway-station-with-neon-lights-43952-large.mp4',
      soraMetadata: {
        prompt: 'A drone shot sweeping over a neon-lit cyberpunk city street, raining, reflections on the pavement, 8k',
        aspectRatio: '16:9',
        cameraMovement: 'Pan Left',
        seed: 749204859,
        timestamp: '12:35:10 PM'
      }
    },
    {
      id: 'demo_video_2',
      mediaId: 'v_space_orbit',
      name: 'Earth Orbit Cosmic View',
      track: 'video',
      start: 8,
      duration: 10,
      originalDuration: 15,
      speed: 1.0,
      volume: 80,
      color: '#8b5cf6',
      url: 'https://assets.mixkit.co/videos/preview/mixkit-spinning-globe-in-a-dark-background-43574-large.mp4',
      soraMetadata: {
        prompt: 'Cosmic satellite orbit shot of Earth spinning slowly in outer space, high resolution NASA style',
        aspectRatio: '16:9',
        cameraMovement: 'Zoom Out',
        seed: 394029482,
        timestamp: '12:38:02 PM'
      }
    },
    {
      id: 'demo_audio',
      mediaId: 'a_ambient',
      name: 'Ambient Space Glow (Music)',
      track: 'audio',
      start: 0,
      duration: 18,
      originalDuration: 30,
      speed: 1.0,
      volume: 50,
      color: '#06b6d4',
      url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3'
    },
    {
      id: 'demo_text_1',
      name: 'Title Caption',
      track: 'text',
      start: 1.5,
      duration: 4.5,
      textContent: 'SORA STUDIO: Neo-Tokyo Orbit',
      color: '#ec4899'
    },
    {
      id: 'demo_text_2',
      name: 'Title Caption',
      track: 'text',
      start: 9.0,
      duration: 5.0,
      textContent: 'Synthesized via Sora AI',
      color: '#ec4899'
    }
  ];

  const [timelineClips, setTimelineClips] = useState(initialTimeline);
  
  // 3. Selection & Playback State
  const [selectedClipId, setSelectedClipId] = useState('demo_video_1');
  const [isPlaying, setIsPlaying] = useState(false);
  const [playheadTime, setPlayheadTime] = useState(0);
  const [zoomLevel, setZoomLevel] = useState(25); // pixels per second
  const [sidebarTab, setSidebarTab] = useState('inspector'); // 'library' | 'inspector'

  // 4. Sora Simulation Queue State
  const [generationQueue, setGenerationQueue] = useState([]);
  const [isGenerating, setIsGenerating] = useState(false);

  // 5. Export Modal State
  const [exportOpen, setExportOpen] = useState(false);

  // Calculate dynamic project length based on clip ends
  const getProjectDuration = () => {
    if (timelineClips.length === 0) return 30;
    const maxTime = Math.max(...timelineClips.map(c => c.start + c.duration));
    return Math.max(30, maxTime + 5); // padding of 5s at the end
  };

  const totalTimelineDuration = getProjectDuration();

  // Sora Video Generation Simulator Action
  const handleGenerateVideo = (settings) => {
    setIsGenerating(true);
    const jobId = `job_${Date.now()}`;
    
    const newJob = {
      id: jobId,
      prompt: settings.prompt,
      aspectRatio: settings.aspectRatio,
      duration: settings.duration,
      progress: 0,
      status: 'Connecting to Sora cluster...'
    };

    setGenerationQueue(prev => [...prev, newJob]);

    // Animate progress simulation
    let progress = 0;
    const interval = setInterval(() => {
      progress += 5;
      
      setGenerationQueue(prev => prev.map(job => {
        if (job.id === jobId) {
          let statusText = 'Processing...';
          if (progress < 25) statusText = 'Parsing prompt vectors & seeds...';
          else if (progress < 55) statusText = 'Applying Sora temporal diffusion...';
          else if (progress < 80) statusText = 'Rendering camera movement physics...';
          else if (progress < 95) statusText = 'Stitching high-res frames...';
          else statusText = 'Synthesizing final MP4...';

          return { ...job, progress, status: statusText };
        }
        return job;
      }));

      if (progress >= 100) {
        clearInterval(interval);
        
        // Match and compile the final simulated video
        const simulatedVideo = getSimulatedVideo(settings.prompt, settings.styleId);
        // Force the video settings from prompt form
        simulatedVideo.duration = settings.duration;
        simulatedVideo.title = settings.prompt.slice(0, 30) + (settings.prompt.length > 30 ? '...' : '');
        
        // Add to library
        setLibraryClips(prev => [simulatedVideo, ...prev]);

        // Place directly on the timeline at the current playhead, avoiding overlap
        const trackClips = timelineClips.filter(c => c.track === 'video');
        const lastClipEnd = trackClips.reduce((max, c) => Math.max(max, c.start + c.duration), 0);
        const start = Math.max(playheadTime, lastClipEnd);

        const videoTimelineBlock = {
          id: `timeline_clip_${Date.now()}`,
          mediaId: simulatedVideo.id,
          name: simulatedVideo.title,
          track: 'video',
          start: start,
          duration: simulatedVideo.duration,
          originalDuration: simulatedVideo.duration,
          speed: 1.0,
          volume: 100,
          color: '#8b5cf6',
          url: simulatedVideo.url,
          soraMetadata: {
            prompt: settings.prompt,
            aspectRatio: settings.aspectRatio,
            cameraMovement: settings.cameraMovement,
            seed: simulatedVideo.seed,
            timestamp: simulatedVideo.timestamp
          }
        };

        setTimelineClips(prev => [...prev, videoTimelineBlock]);
        setSelectedClipId(videoTimelineBlock.id);
        setSidebarTab('inspector');

        // Clear job
        setGenerationQueue(prev => prev.filter(job => job.id !== jobId));
        setIsGenerating(false);
      }
    }, 250);
  };

  // Add items from library to timeline
  const handleAddToTimeline = (mediaItem, trackType, isLibraryOnly = false) => {
    if (isLibraryOnly) {
      // Direct library upload simulation
      setLibraryClips(prev => [mediaItem, ...prev]);
      return;
    }

    const trackClips = timelineClips.filter(c => c.track === trackType);
    const lastClipEnd = trackClips.reduce((max, c) => Math.max(max, c.start + c.duration), 0);
    const start = Math.max(playheadTime, lastClipEnd);

    const newClip = {
      id: `timeline_clip_${Date.now()}`,
      mediaId: mediaItem.id,
      name: mediaItem.title,
      track: trackType,
      start: start,
      duration: mediaItem.duration,
      originalDuration: mediaItem.duration,
      speed: 1.0,
      volume: 100,
      color: trackType === 'video' ? '#8b5cf6' : '#06b6d4',
      url: mediaItem.url
    };

    if (trackType === 'video' && mediaItem.soraMetadata) {
      newClip.soraMetadata = mediaItem.soraMetadata;
    }

    setTimelineClips(prev => [...prev, newClip]);
    setSelectedClipId(newClip.id);
    setSidebarTab('inspector');
  };

  // Delete clip from timeline or library
  const handleDeleteTimelineClip = (clipId) => {
    setTimelineClips(prev => prev.filter(c => c.id !== clipId));
    if (selectedClipId === clipId) {
      setSelectedClipId(null);
    }
  };

  const handleDeleteLibraryClip = (clipId) => {
    setLibraryClips(prev => prev.filter(c => c.id !== clipId));
  };

  // Update clip attributes in inspector
  const handleUpdateClip = (clipId, updatedFields) => {
    setTimelineClips(prev => prev.map(c => {
      if (c.id === clipId) {
        let updated = { ...c, ...updatedFields };
        
        // If speed changed, adjust duration accordingly
        if (updatedFields.speed) {
          const original = c.originalDuration || c.duration;
          updated.duration = original / updatedFields.speed;
        }
        
        return updated;
      }
      return c;
    }));
  };

  // Split a clip at the current playhead
  const handleSplitClip = (clipId) => {
    const clip = timelineClips.find(c => c.id === clipId);
    if (!clip) return;

    const isInside = playheadTime > clip.start && playheadTime < (clip.start + clip.duration);
    if (!isInside) return;

    const duration1 = playheadTime - clip.start;
    const duration2 = clip.duration - duration1;

    setTimelineClips(prev => {
      // 1. Update existing clip duration
      const nextClips = prev.map(c => {
        if (c.id === clipId) {
          return { ...c, duration: duration1 };
        }
        return c;
      });

      // 2. Create the second part clip
      const secondPart = {
        ...clip,
        id: `split_${Date.now()}`,
        start: playheadTime,
        duration: duration2,
        name: `${clip.name} (Part 2)`
      };

      return [...nextClips, secondPart];
    });
  };

  // Add title subtitle overlay block
  const handleAddTextClip = () => {
    const newTextClip = {
      id: `text_clip_${Date.now()}`,
      name: 'Title Caption',
      track: 'text',
      start: playheadTime,
      duration: 4,
      textContent: 'Enter subtitle text...',
      color: '#ec4899'
    };

    setTimelineClips(prev => [...prev, newTextClip]);
    setSelectedClipId(newTextClip.id);
    setSidebarTab('inspector');
  };

  const handleClearTimeline = () => {
    if (window.confirm("Are you sure you want to clear your current timeline project?")) {
      setTimelineClips([]);
      setSelectedClipId(null);
      setPlayheadTime(0);
      setIsPlaying(false);
    }
  };

  return (
    <div className="app-container">
      {/* Header Panel */}
      <header className="app-header">
        <div className="logo-section">
          <div className="logo-icon">
            <Sparkles size={18} color="white" />
          </div>
          <span className="logo-text">Sora Studio</span>
          <span className="logo-badge">Pro</span>
        </div>

        <div className="header-center">
          <div className={`header-status-dot ${isGenerating ? 'generating' : ''}`} />
          <span className="header-status-text">
            {isGenerating ? 'Sora rendering active...' : 'Sora Engine Idle'}
          </span>
        </div>

        <div className="header-controls">
          <button className="btn btn-secondary" onClick={handleClearTimeline}>
            Clear Project
          </button>
          <button className="btn btn-primary" onClick={() => setExportOpen(true)}>
            <Download size={14} />
            Export Project
          </button>
          <div style={{ width: '1px', height: '24px', background: 'var(--border-color)', margin: '0 4px' }} />
          <button className="btn-icon" title="Documentation">
            <HelpCircle size={16} />
          </button>
          <button className="btn-icon" title="Account">
            <User size={16} />
          </button>
        </div>
      </header>

      {/* Left Sidebar - AI Generator panel */}
      <SoraGenerator 
        onGenerate={handleGenerateVideo} 
        isGenerating={isGenerating} 
      />

      {/* Main Center - Video Preview & Live Playback Sync */}
      <VideoPreview
        clips={timelineClips}
        isPlaying={isPlaying}
        setIsPlaying={setIsPlaying}
        playheadTime={playheadTime}
        onSeek={setPlayheadTime}
        generationQueue={generationQueue}
        totalTimelineDuration={totalTimelineDuration}
      />

      {/* Right Sidebar - Library or Inspector */}
      <div className="right-sidebar">
        <div className="tabs-header">
          <button
            className={`tab-btn ${sidebarTab === 'library' ? 'active' : ''}`}
            onClick={() => setSidebarTab('library')}
          >
            Media Bin
          </button>
          <button
            className={`tab-btn ${sidebarTab === 'inspector' ? 'active' : ''}`}
            onClick={() => setSidebarTab('inspector')}
          >
            Inspector
          </button>
        </div>

        <div className="right-sidebar-content">
          {sidebarTab === 'library' ? (
            <MediaLibrary
              clips={libraryClips}
              audioTracks={audioTracks}
              onAddToTimeline={handleAddToTimeline}
              onDeleteClip={handleDeleteLibraryClip}
            />
          ) : (
            <Inspector
              selectedClip={timelineClips.find(c => c.id === selectedClipId)}
              onUpdateClip={handleUpdateClip}
              onDeleteClip={handleDeleteTimelineClip}
              onSplitClip={handleSplitClip}
              playheadTime={playheadTime}
            />
          )}
        </div>
      </div>

      {/* Bottom Panel - Multi-track Timeline */}
      <Timeline
        clips={timelineClips}
        selectedClipId={selectedClipId}
        onSelectClip={(id) => {
          setSelectedClipId(id);
          setSidebarTab('inspector');
        }}
        playheadTime={playheadTime}
        onSeek={setPlayheadTime}
        zoomLevel={zoomLevel}
        setZoomLevel={setZoomLevel}
        onUpdateClip={handleUpdateClip}
        onDeleteClip={handleDeleteTimelineClip}
        onSplitClip={handleSplitClip}
        onAddTextClip={handleAddTextClip}
        totalDuration={totalTimelineDuration}
      />

      {/* Export & Render Dialog Modal */}
      <ExportModal
        isOpen={exportOpen}
        onClose={() => setExportOpen(false)}
        clips={timelineClips}
      />
    </div>
  );
}
