// ---------- DATA MODEL ----------
const STORAGE_KEY = "portfolio_videos_list";
const defaultVideos = [
  {
    id: "vid1",
    title: "Midnight Eclipse (Music Video)",
    description: "Director & editor — ethereal visual storytelling with color grading breakdown.",
    type: "youtube",
    source: "LrHXjZq0Bxk",
    thumbnail: "https://img.youtube.com/vi/LrHXjZq0Bxk/hqdefault.jpg"
  },
  {
    id: "vid2",
    title: "Urban Rhythms | Short Doc",
    description: "Co-producer & editor: capturing street dancers in NYC, won 'Best Short' at indie fest.",
    type: "youtube",
    source: "tgbNymZ7vqY",
    thumbnail: "https://img.youtube.com/vi/tgbNymZ7vqY/hqdefault.jpg"
  },
  {
    id: "vid3",
    title: "RE:GENERATE — Brand Film",
    description: "Commercial project for eco-startup. Directed & edited full campaign.",
    type: "youtube",
    source: "Zv11LZ-F7Ls",
    thumbnail: "https://img.youtube.com/vi/Zv11LZ-F7Ls/hqdefault.jpg"
  }
];

// Helper: extract YouTube ID
function extractYouTubeId(url) {
  if (!url) return null;
  const patterns = [
    /(?:youtube\.com\/watch\?v=)([\w-]+)/,
    /(?:youtu\.be\/)([\w-]+)/,
    /(?:youtube\.com\/embed\/)([\w-]+)/,
    /(?:youtube\.com\/v\/)([\w-]+)/
  ];
  for (let pattern of patterns) {
    const match = url.match(pattern);
    if (match && match[1]) return match[1];
  }
  const regExp = /^.*((youtu.be\/)|(v\/)|(\/u\/\w\/)|(embed\/)|(watch\?))\??v?=?([^#&?]*).*/;
  const match2 = url.match(regExp);
  return (match2 && match2[7].length === 11) ? match2[7] : null;
}

// Load videos from localStorage
function loadVideos() {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored) {
    try {
      let parsed = JSON.parse(stored);
      if (Array.isArray(parsed) && parsed.length) return parsed;
      else return [...defaultVideos];
    } catch(e) { return [...defaultVideos]; }
  } else {
    return [...defaultVideos];
  }
}

let videosArray = loadVideos();
let adminMode = false;

function persistVideos() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(videosArray));
}

// DOM elements
const gridContainer = document.getElementById('videoGridContainer');
const adminToolbarDiv = document.getElementById('adminToolbar');
const adminStatusSpan = document.getElementById('adminStatusArea');
let adminToggleBtn = document.getElementById('adminToggleBtn');
const addVideoBtn = document.getElementById('addVideoBtn');
const exitAdminBtn = document.getElementById('exitAdminBtn');
const addVideoModal = document.getElementById('addVideoModal');
const closeAddModalBtn = document.getElementById('closeAddModalBtn');
const cancelAddBtn = document.getElementById('cancelAddBtn');
const newVideoForm = document.getElementById('newVideoForm');
const videoModal = document.getElementById('videoModal');
const modalVideoWrapper = document.getElementById('modalVideoWrapper');
const closeModalBtn = document.getElementById('closeModalBtn');

function escapeHtml(str) {
  if (!str) return '';
  return str.replace(/[&<>]/g, function(m) {
    if (m === '&') return '&amp;';
    if (m === '<') return '&lt;';
    if (m === '>') return '&gt;';
    return m;
  });
}

function renderGallery() {
  if (!gridContainer) return;
  if (!videosArray.length) {
    gridContainer.innerHTML = `<div class="empty-message glass-card"><i class="fas fa-video-slash"></i> No videos yet. Go to admin panel and add your first project!</div>`;
    return;
  }
  let html = '';
  videosArray.forEach(video => {
    let thumbnailSrc = '';
    let dataSource = '';
    let videoType = video.type || 'youtube';
    
    if (videoType === 'youtube') {
      const ytId = video.source;
      thumbnailSrc = video.thumbnail || `https://img.youtube.com/vi/${ytId}/hqdefault.jpg`;
      dataSource = ytId;
    } else { // local video
      thumbnailSrc = video.thumbnail || 'https://placehold.co/640x360/1e293b/3b82f6?text=Local+Video';
      dataSource = video.source; // file path
    }
    
    html += `
      <div class="video-card" data-video-type="${videoType}" data-video-source="${escapeHtml(dataSource)}" data-video-id="${video.id}">
        <img class="thumbnail" src="${thumbnailSrc}" alt="${escapeHtml(video.title)}" loading="lazy" onerror="this.src='https://placehold.co/640x360/1e293b/3b82f6?text=Preview+not+available'">
        <div class="card-content">
          <div class="card-title">
            <span>${escapeHtml(video.title)}</span>
            ${adminMode ? `<button class="delete-btn" data-id="${video.id}" title="Delete video"><i class="fas fa-trash-alt"></i></button>` : ''}
          </div>
          <div class="card-desc">${escapeHtml(video.description || 'No description provided.')}</div>
        </div>
      </div>
    `;
  });
  gridContainer.innerHTML = html;

  // attach click events for video cards (play modal)
  document.querySelectorAll('.video-card').forEach(card => {
    card.addEventListener('click', (e) => {
      if (e.target.closest('.delete-btn')) return;
      const videoType = card.getAttribute('data-video-type');
      const videoSource = card.getAttribute('data-video-source');
      if (videoSource) openPlayModal(videoType, videoSource);
    });
  });

  if (adminMode) {
    document.querySelectorAll('.delete-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = btn.getAttribute('data-id');
        if (confirm('Delete this video from portfolio?')) {
          videosArray = videosArray.filter(v => v.id !== id);
          persistVideos();
          renderGallery();
        }
      });
    });
  }
}

function openPlayModal(type, source) {
  if (!source) return;
  // Clear previous content
  modalVideoWrapper.innerHTML = '';
  if (type === 'youtube') {
    const iframe = document.createElement('iframe');
    iframe.src = `https://www.youtube.com/embed/${source}?autoplay=1&rel=0`;
    iframe.frameborder = "0";
    iframe.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture";
    iframe.allowFullscreen = true;
    iframe.style.width = "100%";
    iframe.style.height = "100%";
    iframe.style.borderRadius = "1.2rem";
    modalVideoWrapper.appendChild(iframe);
  } else { // local video
    const video = document.createElement('video');
    video.src = source;
    video.controls = true;
    video.autoplay = true;
    video.style.width = "100%";
    video.style.height = "100%";
    video.style.borderRadius = "1.2rem";
    modalVideoWrapper.appendChild(video);
  }
  videoModal.style.display = 'flex';
}

function closePlayModal() {
  modalVideoWrapper.innerHTML = ''; // stop video playback
  videoModal.style.display = 'none';
}

function showAddVideoModal() {
  if (!adminMode) {
    alert("Admin mode required. Click 'Admin panel' and enter PIN to add videos.");
    return;
  }
  // Reset form
  document.getElementById('videoTitle').value = '';
  document.getElementById('videoDesc').value = '';
  document.getElementById('videoTypeSelect').value = 'youtube';
  document.getElementById('youtubeUrlGroup').style.display = 'block';
  document.getElementById('localPathGroup').style.display = 'none';
  document.getElementById('videoUrl').value = '';
  document.getElementById('localVideoPath').value = '';
  addVideoModal.style.display = 'flex';
}

function closeAddVideoModal() {
  addVideoModal.style.display = 'none';
}

// Toggle between YouTube and local video fields
function onVideoTypeChange() {
  const type = document.getElementById('videoTypeSelect').value;
  const youtubeGroup = document.getElementById('youtubeUrlGroup');
  const localGroup = document.getElementById('localPathGroup');
  if (type === 'youtube') {
    youtubeGroup.style.display = 'block';
    localGroup.style.display = 'none';
  } else {
    youtubeGroup.style.display = 'none';
    localGroup.style.display = 'block';
  }
}

function addNewVideo(event) {
  event.preventDefault();
  if (!adminMode) return;
  
  const title = document.getElementById('videoTitle').value.trim();
  const desc = document.getElementById('videoDesc').value.trim();
  const videoType = document.getElementById('videoTypeSelect').value;
  
  if (!title) {
    alert("Please enter a video title");
    return;
  }
  
  let source = '';
  let thumbnail = '';
  
  if (videoType === 'youtube') {
    const url = document.getElementById('videoUrl').value.trim();
    if (!url) {
      alert("Please enter a YouTube URL");
      return;
    }
    const youtubeId = extractYouTubeId(url);
    if (!youtubeId) {
      alert("Invalid YouTube URL");
      return;
    }
    source = youtubeId;
    thumbnail = `https://img.youtube.com/vi/${youtubeId}/hqdefault.jpg`;
  } else { // local
    const localPath = document.getElementById('localVideoPath').value.trim();
    if (!localPath) {
      alert("Please enter the local video file path (e.g., videos/my-film.mp4)");
      return;
    }
    source = localPath;
    thumbnail = ''; // will use placeholder in render
  }
  
  const newVideo = {
    id: Date.now().toString() + '-' + Math.random().toString(36).substr(2, 6),
    title: title,
    description: desc || "New project — added via admin panel.",
    type: videoType,
    source: source,
    thumbnail: thumbnail
  };
  
  videosArray.push(newVideo);
  persistVideos();
  renderGallery();
  closeAddVideoModal();
}

function enableAdminMode() {
  const pin = prompt("Enter admin PIN to add/manage videos:", "");
  if (pin === "port123") {
    adminMode = true;
    updateAdminUI();
    renderGallery();
  } else if (pin !== null) {
    alert("Wrong PIN. Access denied.");
    adminMode = false;
    updateAdminUI();
    renderGallery();
  } else {
    adminMode = false;
    updateAdminUI();
    renderGallery();
  }
}

function disableAdminMode() {
  adminMode = false;
  updateAdminUI();
  renderGallery();
}

function updateAdminUI() {
  if (adminMode) {
    adminToolbarDiv.style.display = 'flex';
    adminStatusSpan.innerHTML = `<span><i class="fas fa-shield-alt"></i> Admin mode ACTIVE</span><span class="admin-badge"><i class="fas fa-pen"></i> Can add/delete</span><button id="adminToggleBtn" class="btn-like" style="margin-left:0.5rem;"><i class="fas fa-lock-open"></i> Exit?</button>`;
    const newToggle = document.getElementById('adminToggleBtn');
    if (newToggle) newToggle.onclick = () => { disableAdminMode(); };
  } else {
    adminToolbarDiv.style.display = 'none';
    adminStatusSpan.innerHTML = `<span><i class="fas fa-lock"></i> Guest mode</span><button id="adminToggleBtn" class="btn-like"><i class="fas fa-key"></i> Admin panel</button>`;
    const newToggle = document.getElementById('adminToggleBtn');
    if (newToggle) newToggle.onclick = () => { enableAdminMode(); };
  }
  const addBtn = document.getElementById('addVideoBtn');
  if (addBtn) addBtn.onclick = () => { showAddVideoModal(); };
  const exitBtn = document.getElementById('exitAdminBtn');
  if (exitBtn) exitBtn.onclick = () => { disableAdminMode(); };
}

// attach global event listeners
if (adminToggleBtn) adminToggleBtn.onclick = () => { enableAdminMode(); };
if (addVideoBtn) addVideoBtn.onclick = () => { showAddVideoModal(); };
if (exitAdminBtn) exitAdminBtn.onclick = () => { disableAdminMode(); };

closeModalBtn.onclick = closePlayModal;
videoModal.onclick = (e) => { if(e.target === videoModal) closePlayModal(); };
closeAddModalBtn.onclick = closeAddVideoModal;
cancelAddBtn.onclick = closeAddVideoModal;
window.onclick = (e) => { if (e.target === addVideoModal) closeAddVideoModal(); };
newVideoForm.onsubmit = addNewVideo;

// initial render
adminMode = false;
updateAdminUI();
renderGallery();

if (!localStorage.getItem(STORAGE_KEY)) {
  persistVideos();
} else {
  let needFix = false;
  videosArray.forEach(v => { if (!v.id) { v.id = 'fix-'+Date.now()+'-'+Math.random(); needFix=true; } });
  if (needFix) persistVideos();
  renderGallery();
}