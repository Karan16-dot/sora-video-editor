// High-quality public domain and stock video links for simulation
// These are standard direct MP4 links that are highly reliable and play instantly in HTML5 video players
export const MOCK_VIDEOS = [
  {
    id: "v_cyberpunk",
    title: "Cyberpunk Neo-Tokyo Street",
    category: "Cyberpunk",
    url: "https://assets.mixkit.co/videos/preview/mixkit-futuristic-subway-station-with-neon-lights-43952-large.mp4",
    thumbnail: "https://images.unsplash.com/photo-1545569341-9eb8b30979d9?w=300&q=80",
    duration: 8,
    tags: ["cyberpunk", "tokyo", "neon", "street", "city", "rain", "future", "subway", "night"]
  },
  {
    id: "v_drone_mountains",
    title: "Cinematic Drone - Snowy Peaks",
    category: "Cinematic",
    url: "https://assets.mixkit.co/videos/preview/mixkit-clouds-and-mountains-under-a-blue-sky-42512-large.mp4",
    thumbnail: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=300&q=80",
    duration: 12,
    tags: ["drone", "mountain", "snow", "peaks", "scenic", "nature", "epic", "cinematic", "sky"]
  },
  {
    id: "v_robot_working",
    title: "AI Android Lab Synthesis",
    category: "Sci-Fi",
    url: "https://assets.mixkit.co/videos/preview/mixkit-close-up-of-a-robotic-arm-working-43187-large.mp4",
    thumbnail: "https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=300&q=80",
    duration: 6,
    tags: ["robot", "ai", "android", "lab", "tech", "arm", "futuristic", "science"]
  },
  {
    id: "v_ocean_waves",
    title: "Aerial Waves - Golden Sunset",
    category: "Nature",
    url: "https://assets.mixkit.co/videos/preview/mixkit-waves-crashing-on-rocks-from-above-41663-large.mp4",
    thumbnail: "https://images.unsplash.com/photo-1505118380757-91f5f5632de0?w=300&q=80",
    duration: 10,
    tags: ["ocean", "waves", "beach", "sunset", "water", "sea", "aerial", "nature"]
  },
  {
    id: "v_claymation_forest",
    title: "Claymation Forest Creature",
    category: "Claymation",
    url: "https://assets.mixkit.co/videos/preview/mixkit-green-chameleon-on-a-branch-40321-large.mp4", // Mocked representation
    thumbnail: "https://images.unsplash.com/photo-1534447677768-be436bb09401?w=300&q=80",
    duration: 7,
    tags: ["claymation", "creature", "forest", "chameleon", "art", "style", "animation"]
  },
  {
    id: "v_space_orbit",
    title: "Earth Orbit Cosmic View",
    category: "Sci-Fi",
    url: "https://assets.mixkit.co/videos/preview/mixkit-spinning-globe-in-a-dark-background-43574-large.mp4",
    thumbnail: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=300&q=80",
    duration: 15,
    tags: ["space", "orbit", "earth", "planet", "stars", "cosmos", "galaxy", "nasa", "sora"]
  },
  {
    id: "v_anime_rain",
    title: "Cyberpunk Anime - Rainy Night",
    category: "3D Anime",
    url: "https://assets.mixkit.co/videos/preview/mixkit-raindrops-falling-on-a-puddle-with-neon-lights-44249-large.mp4",
    thumbnail: "https://images.unsplash.com/photo-1578632767115-351597cf2477?w=300&q=80",
    duration: 9,
    tags: ["anime", "rain", "night", "cartoon", "water", "neon", "cyberpunk", "aesthetic"]
  },
  {
    id: "v_retro_car",
    title: "Retro 80s Drive - Synthwave",
    category: "Retro Film",
    url: "https://assets.mixkit.co/videos/preview/mixkit-car-driving-on-a-wet-road-at-night-42289-large.mp4",
    thumbnail: "https://images.unsplash.com/photo-1511919884226-fd3cad34687c?w=300&q=80",
    duration: 8,
    tags: ["retro", "car", "drive", "80s", "synthwave", "sunset", "highway", "night", "road"]
  }
];

export const STYLE_PRESETS = [
  {
    id: "s_cinematic",
    name: "Cinematic Film",
    description: "35mm look, deep contrast, warm tones",
    thumbnail: "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=150&q=80"
  },
  {
    id: "s_cyberpunk",
    name: "Neon Cyberpunk",
    description: "Vibrant pink & blue, rain slicked surfaces",
    thumbnail: "https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=150&q=80"
  },
  {
    id: "s_claymation",
    name: "Claymation",
    description: "Stop-motion clay texture, detailed hand-craft",
    thumbnail: "https://images.unsplash.com/photo-1560942485-b2a11cc13456?w=150&q=80"
  },
  {
    id: "s_anime",
    name: "3D Anime Render",
    description: "Cell-shaded, hyper-detailed anime aesthetic",
    thumbnail: "https://images.unsplash.com/photo-1578632767115-351597cf2477?w=150&q=80"
  },
  {
    id: "s_retro",
    name: "Retro VHS",
    description: "80s color bleeding, tracking lines, analog warmth",
    thumbnail: "https://images.unsplash.com/photo-1535016120720-40c646be5580?w=150&q=80"
  },
  {
    id: "s_watercolor",
    name: "Watercolor Art",
    description: "Flowing ink textures, soft bleeding edge illustrations",
    thumbnail: "https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?w=150&q=80"
  }
];

export const CAMERA_MOVEMENTS = [
  { id: "cam_pan_left", name: "Pan Left", icon: "arrow-left" },
  { id: "cam_pan_right", name: "Pan Right", icon: "arrow-right" },
  { id: "cam_tilt_up", name: "Tilt Up", icon: "arrow-up" },
  { id: "cam_tilt_down", name: "Tilt Down", icon: "arrow-down" },
  { id: "cam_zoom_in", name: "Zoom In", icon: "zoom-in" },
  { id: "cam_zoom_out", name: "Zoom Out", icon: "zoom-out" },
  { id: "cam_orbit", name: "Orbit View", icon: "rotate-cw" },
  { id: "cam_roll", name: "Roll Camera", icon: "refresh-cw" },
  { id: "cam_static", name: "Static Shot", icon: "video-off" }
];

export const MOCK_AUDIO = [
  { id: "a_ambient", title: "Ambient Space Glow", duration: 30, url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3" },
  { id: "a_synthwave", title: "Retro Synthwave Loop", duration: 30, url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3" },
  { id: "a_cinematic", title: "Orchestral AI Awakening", duration: 30, url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3" },
  { id: "a_drums", title: "Cybernetic Heavy Drums", duration: 30, url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3" }
];

// Helper to match a text prompt and style to the best mock video
export function getSimulatedVideo(prompt, styleId) {
  const lowercasePrompt = prompt.toLowerCase();
  
  // 1. Try style match first
  let styleCategory = "";
  if (styleId === "s_cyberpunk") styleCategory = "Cyberpunk";
  if (styleId === "s_claymation") styleCategory = "Claymation";
  if (styleId === "s_anime") styleCategory = "3D Anime";
  if (styleId === "s_retro") styleCategory = "Retro Film";

  // Score each video based on prompt tags & category
  let bestVideo = MOCK_VIDEOS[0];
  let highestScore = -1;

  for (const video of MOCK_VIDEOS) {
    let score = 0;
    
    // Tag matches
    for (const tag of video.tags) {
      if (lowercasePrompt.includes(tag)) {
        score += 3;
      }
    }

    // Category matches
    if (styleCategory && video.category === styleCategory) {
      score += 5;
    }

    // General context match
    if (lowercasePrompt.includes("drone") && video.id === "v_drone_mountains") score += 4;
    if (lowercasePrompt.includes("robot") && video.id === "v_robot_working") score += 4;
    if (lowercasePrompt.includes("ocean") && video.id === "v_ocean_waves") score += 4;
    if (lowercasePrompt.includes("space") && video.id === "v_space_orbit") score += 4;

    if (score > highestScore) {
      highestScore = score;
      bestVideo = video;
    }
  }

  // Generate a realistic random seed and metadata
  const seed = Math.floor(Math.random() * 9999999999);
  
  return {
    ...bestVideo,
    id: `gen_${Date.now()}`,
    prompt: prompt,
    styleId: styleId,
    seed: seed,
    timestamp: new Date().toLocaleTimeString()
  };
}
