import React, { useState } from 'react';
import { Film, Music, Plus, Upload, Trash2, Search, Play, Pause } from 'lucide-react';

export default function MediaLibrary({ 
  clips, 
  audioTracks, 
  onAddToTimeline, 
  onDeleteClip 
}) {
  const [activeTab, setActiveTab] = useState('video');
  const [searchQuery, setSearchQuery] = useState('');
  const [playingAudioId, setPlayingAudioId] = useState(null);
  const [audioElement, setAudioElement] = useState(null);

  const filteredClips = clips.filter(clip => 
    clip.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
    clip.prompt?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredAudio = audioTracks.filter(track =>
    track.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const togglePlayAudio = (track) => {
    if (playingAudioId === track.id) {
      if (audioElement) {
        audioElement.pause();
      }
      setPlayingAudioId(null);
    } else {
      if (audioElement) {
        audioElement.pause();
      }
      const audio = new Audio(track.url);
      audio.volume = 0.5;
      audio.play();
      audio.onended = () => setPlayingAudioId(null);
      setAudioElement(audio);
      setPlayingAudioId(track.id);
    }
  };

  const handleSimulatedUpload = () => {
    // Simulate uploading a file by creating a random generated clip
    const randomTitles = [
      "Local Drone Shot - City Skyline",
      "Macro Shot - Raindrop Leaf",
      "Slowmo Skate Park Jump",
      "Vlog B-Roll - Coffee Pouring"
    ];
    const urls = [
      "https://assets.mixkit.co/videos/preview/mixkit-coffee-maker-pouring-coffee-41710-large.mp4",
      "https://assets.mixkit.co/videos/preview/mixkit-raindrops-on-a-window-41618-large.mp4",
      "https://assets.mixkit.co/videos/preview/mixkit-aerial-view-of-city-buildings-42283-large.mp4"
    ];
    const thumbs = [
      "https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=150&q=80",
      "https://images.unsplash.com/photo-1515694346937-94d85e41e6f0?w=150&q=80",
      "https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?w=150&q=80"
    ];

    const randomIndex = Math.floor(Math.random() * urls.length);
    const mockUploadedClip = {
      id: `uploaded_${Date.now()}`,
      title: randomTitles[randomIndex] || "Imported Clip",
      category: "Uploads",
      url: urls[randomIndex],
      thumbnail: thumbs[randomIndex],
      duration: Math.floor(Math.random() * 5) + 5,
      tags: ["upload", "local", "b-roll"],
      prompt: "Simulated local MP4 video file import.",
      seed: 8888888,
      timestamp: new Date().toLocaleTimeString()
    };
    
    // Add to clips list via onAddToTimeline parent state or direct handler
    onAddToTimeline(mockUploadedClip, 'video', true); // Third param: isLibraryOnly
  };

  React.useEffect(() => {
    return () => {
      if (audioElement) {
        audioElement.pause();
      }
    };
  }, [audioElement]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', gap: '15px' }}>
      {/* Search and Upload */}
      <div style={{ display: 'flex', gap: '8px' }}>
        <div style={{ position: 'relative', flex: 1 }}>
          <Search size={14} style={{ position: 'absolute', left: '10px', top: '11px', color: 'var(--text-muted)' }} />
          <input
            type="text"
            className="inspector-text-input"
            style={{ paddingLeft: '32px' }}
            placeholder="Search assets..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <button 
          className="btn btn-secondary btn-icon" 
          onClick={handleSimulatedUpload}
          title="Simulate Local File Import"
        >
          <Upload size={16} />
        </button>
      </div>

      {/* Internal Tabs: Video vs Audio */}
      <div style={{ display: 'flex', borderBottom: '1px solid var(--border-color)', gap: '4px' }}>
        <button
          className={`tab-btn ${activeTab === 'video' ? 'active' : ''}`}
          style={{ flex: 1, padding: '8px', fontSize: '12px' }}
          onClick={() => setActiveTab('video')}
        >
          <Film size={14} style={{ marginRight: '6px', verticalAlign: 'middle' }} />
          Video Clips ({filteredClips.length})
        </button>
        <button
          className={`tab-btn ${activeTab === 'audio' ? 'active' : ''}`}
          style={{ flex: 1, padding: '8px', fontSize: '12px' }}
          onClick={() => setActiveTab('audio')}
        >
          <Music size={14} style={{ marginRight: '6px', verticalAlign: 'middle' }} />
          Audio Track ({filteredAudio.length})
        </button>
      </div>

      {/* Assets container */}
      <div style={{ flex: 1, overflowY: 'auto' }}>
        {activeTab === 'video' ? (
          filteredClips.length === 0 ? (
            <div className="inspector-empty">
              No videos generated yet. Write a prompt on the left and run Sora!
            </div>
          ) : (
            <div className="media-grid fade-in">
              {filteredClips.map((clip) => (
                <div key={clip.id} className="media-card" title={clip.prompt}>
                  <div className="media-thumbnail-container">
                    <img src={clip.thumbnail} className="media-thumbnail" alt={clip.title} />
                    <span className="media-duration">{clip.duration}s</span>
                    
                    {/* Hover actions */}
                    <div className="media-hover-overlay">
                      <button 
                        className="media-add-btn"
                        onClick={() => onAddToTimeline(clip, 'video')}
                        title="Add to Timeline"
                      >
                        <Plus size={16} />
                      </button>
                      
                      {clip.id.startsWith('gen_') && (
                        <button 
                          className="btn-icon"
                          style={{ 
                            position: 'absolute', 
                            top: '4px', 
                            right: '4px', 
                            width: '24px', 
                            height: '24px',
                            background: 'rgba(0,0,0,0.6)',
                            border: 'none',
                            color: '#ef4444'
                          }}
                          onClick={() => onDeleteClip(clip.id)}
                          title="Delete generated clip"
                        >
                          <Trash2 size={12} />
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="media-card-title">{clip.title}</div>
                </div>
              ))}
            </div>
          )
        ) : (
          <div className="audio-list fade-in">
            {filteredAudio.map((track) => (
              <div key={track.id} className="audio-item">
                <div className="audio-info">
                  <button 
                    onClick={() => togglePlayAudio(track)}
                    style={{
                      background: playingAudioId === track.id ? 'var(--accent-secondary)' : 'var(--bg-input)',
                      border: 'none',
                      borderRadius: '50%',
                      width: '28px',
                      height: '28px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'white',
                      cursor: 'pointer'
                    }}
                  >
                    {playingAudioId === track.id ? <Pause size={12} fill="white" /> : <Play size={12} fill="white" />}
                  </button>
                  <div>
                    <div className="audio-title">{track.title}</div>
                    <div className="audio-duration">{track.duration}s • MP3</div>
                  </div>
                </div>
                
                <button
                  className="btn-icon"
                  style={{ width: '28px', height: '28px' }}
                  onClick={() => onAddToTimeline(track, 'audio')}
                  title="Add to Audio Track"
                >
                  <Plus size={14} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
