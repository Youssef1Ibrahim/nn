// JavaScript Application for Premium Romantic Website

document.addEventListener('DOMContentLoaded', () => {
  // --- Preloader & Initialization ---
  const preloader = document.getElementById('preloader');
  window.addEventListener('load', () => {
    // Fade out preloader once all images & fonts are ready
    setTimeout(() => {
      preloader.classList.add('fade-out');
    }, 1500);
  });

  // Fallback: remove preloader if window load takes too long
  setTimeout(() => {
    if (!preloader.classList.contains('fade-out')) {
      preloader.classList.add('fade-out');
    }
  }, 4000);

  // --- State Configuration ---
  const CONFIG = {
    correctPasswords: ['love', 'habibi', 'حب', 'حبيبي', 'forever'],
    defaultAnniversary: '2025-10-02T00:00:00',
    tracks: [
      {
        title: 'isma3ini bi kilma',
        artist: 'George Wassouf',
        url: 'assets/music/george.mp3',
        cover: 'assets/images/love.png'
      }
     
    ]
  };

  let appState = {
    isUnlocked: false,
    theme: 'light',
    anniversaryDate: localStorage.getItem('anniversaryDate') || CONFIG.defaultAnniversary,
    currentTrackIndex: 0,
    isPlaying: false,
    favorites: JSON.parse(localStorage.getItem('favMemories') || '[]')
  };

  // --- Elements Cache ---
  const body = document.body;
  const landingPage = document.getElementById('landing-page');
  const mainContent = document.getElementById('main-content');
  const scrollContent = document.getElementById('scroll-content');
  const envelope = document.getElementById('love-envelope');
  const passwordInput = document.getElementById('secret-word');
  const unlockBtn = document.getElementById('unlock-btn');
  const errorMessage = document.getElementById('error-message');
  const themeToggle = document.getElementById('theme-toggle');
  const timelineBtn = document.getElementById('timeline-btn');
  
  // Welcome section
  const welcomeSection = document.getElementById('welcome-section');
  const welcomeNextBtn = document.getElementById('welcome-next-btn');

  // Music Player elements
  const audio = document.getElementById('bg-audio');
  const musicPlayer = document.getElementById('music-player');
  const playPauseBtn = document.getElementById('player-play-pause');
  const prevBtn = document.getElementById('player-prev');
  const nextBtn = document.getElementById('player-next');
  const albumArt = document.getElementById('player-album-art');
  const trackTitle = document.getElementById('player-track-title');
  const trackArtist = document.getElementById('player-track-artist');
  const progressBar = document.getElementById('player-progress-bar');
  const progressContainer = document.getElementById('player-progress-container');
  const equalizer = document.getElementById('equalizer');

  // Modal elements
  const dateModal = document.getElementById('date-modal');
  const editDateBtn = document.getElementById('edit-date-btn');
  const closeDateModal = document.getElementById('close-date-modal');
  const anniversaryInput = document.getElementById('anniversary-date-input');
  const saveDateBtn = document.getElementById('save-date-btn');

  const timelineModal = document.getElementById('timeline-modal');
  const closeTimelineModal = document.getElementById('close-timeline-modal');

  const letterModal = document.getElementById('letter-modal');
  const closeLetterModal = document.getElementById('close-letter-modal');
  const sendLetterBtn = document.getElementById('send-letter-btn');
  const letterRendered = document.getElementById('letter-text-rendered');

  // --- Custom Cursor & Trails ---
  const customCursor = document.getElementById('custom-cursor');
  const cursorParticles = document.getElementById('cursor-particles-container');

  document.addEventListener('mousemove', (e) => {
    customCursor.style.left = `${e.clientX}px`;
    customCursor.style.top = `${e.clientY}px`;
    
    // Spawn tiny cursor trailing heart occasionally
    if (Math.random() < 0.08) {
      spawnCursorHeart(e.clientX, e.clientY);
    }
  });

  document.addEventListener('mousedown', () => {
    customCursor.classList.add('hover');
  });

  document.addEventListener('mouseup', () => {
    customCursor.classList.remove('hover');
  });

  // Track hoverable elements to resize cursor
  const addCursorHover = (elements) => {
    elements.forEach(el => {
      el.addEventListener('mouseenter', () => customCursor.classList.add('hover'));
      el.addEventListener('mouseleave', () => customCursor.classList.remove('hover'));
    });
  };

  // Run hover setup initially
  setupHoverBindings();

  function setupHoverBindings() {
    const hoverables = document.querySelectorAll('button, input, textarea, a, .wax-seal, .gallery-card, .polaroid');
    addCursorHover(hoverables);
  }

  function spawnCursorHeart(x, y) {
    const heart = document.createElement('div');
    heart.className = 'cursor-heart-particle';
    heart.innerText = '❤️';
    heart.style.left = `${x}px`;
    heart.style.top = `${y}px`;
    
    // Random size & rotation
    const size = Math.random() * 8 + 8;
    heart.style.fontSize = `${size}px`;
    
    cursorParticles.appendChild(heart);
    setTimeout(() => heart.remove(), 1000);
  }

  // --- Left-click heart confetti burst ---
  document.addEventListener('click', (e) => {
    // Only trigger if clicking inside layout and not on inputs/buttons
    if (e.target.tagName !== 'INPUT' && e.target.tagName !== 'TEXTAREA' && e.target.tagName !== 'BUTTON') {
      triggerConfettiBurst(e.clientX, e.clientY);
    }
  });

  function triggerConfettiBurst(x, y) {
    const hearts = ['❤️', '💖', '💝', '💕', '🌸', '✨'];
    const count = 12;
    for (let i = 0; i < count; i++) {
      const confetti = document.createElement('div');
      confetti.className = 'confetti-heart';
      confetti.innerText = hearts[Math.floor(Math.random() * hearts.length)];
      confetti.style.left = `${x}px`;
      confetti.style.top = `${y}px`;

      // Set random movement variables for CSS animation
      const angle = Math.random() * Math.PI * 2;
      const distance = Math.random() * 120 + 40;
      const tx = Math.cos(angle) * distance;
      const ty = Math.sin(angle) * distance;
      const scale = Math.random() * 0.8 + 0.6;
      const rot = Math.random() * 360;

      confetti.style.setProperty('--tx', `${tx}px`);
      confetti.style.setProperty('--ty', `${ty}px`);
      confetti.style.setProperty('--scale', scale);
      confetti.style.setProperty('--rot', `${rot}deg`);

      document.body.appendChild(confetti);
      setTimeout(() => confetti.remove(), 2000);
    }
  }

  // --- Canvas Particle Engine (Hearts & Petals) ---
  const canvas = document.getElementById('effects-canvas');
  const ctx = canvas.getContext('2d');
  
  let particles = [];
  
  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  
  window.addEventListener('resize', resizeCanvas);
  resizeCanvas();

  class HeartPetalParticle {
    constructor() {
      this.reset();
      this.y = Math.random() * canvas.height; // distribute on startup
    }

    reset() {
      this.x = Math.random() * canvas.width;
      this.y = canvas.height + 20;
      this.size = Math.random() * 12 + 6;
      this.speedY = -(Math.random() * 1.5 + 0.6);
      this.speedX = Math.sin(Math.random() * 2) * 0.5;
      this.type = Math.random() < 0.55 ? 'heart' : 'petal';
      this.opacity = Math.random() * 0.5 + 0.3;
      this.rot = Math.random() * 360;
      this.rotSpeed = (Math.random() - 0.5) * 0.02;
      // Soft pastel colors
      this.color = this.type === 'heart' ? 'rgba(255, 107, 139, ' : 'rgba(248, 220, 230, ';
      if (this.type === 'heart' && Math.random() < 0.3) {
        this.color = 'rgba(226, 149, 120, '; // Rose gold particle
      }
    }

    update() {
      this.y += this.speedY;
      this.x += this.speedX + Math.sin(this.y * 0.01) * 0.3; // wind sway
      this.rot += this.rotSpeed;

      // Reset when particle goes off screen
      if (this.y < -20 || this.x < -20 || this.x > canvas.width + 20) {
        this.reset();
      }
    }

    draw() {
      ctx.save();
      ctx.translate(this.x, this.y);
      ctx.rotate(this.rot);
      ctx.globalAlpha = this.opacity;
      
      if (this.type === 'heart') {
        // Draw standard heart path
        ctx.fillStyle = this.color + this.opacity + ')';
        ctx.beginPath();
        const d = this.size;
        ctx.moveTo(0, d / 4);
        ctx.quadraticCurveTo(0, 0, d / 4, 0);
        ctx.quadraticCurveTo(d / 2, 0, d / 2, d / 4);
        ctx.quadraticCurveTo(d / 2, 0, d * 3 / 4, 0);
        ctx.quadraticCurveTo(d, 0, d, d / 4);
        ctx.quadraticCurveTo(d, d / 2, d * 3 / 4, d * 3 / 4);
        ctx.lineTo(d / 2, d);
        ctx.lineTo(d / 4, d * 3 / 4);
        ctx.quadraticCurveTo(0, d / 2, 0, d / 4);
        ctx.closePath();
        ctx.fill();
      } else {
        // Draw petal shape
        ctx.fillStyle = this.color + this.opacity + ')';
        ctx.beginPath();
        ctx.ellipse(0, 0, this.size, this.size / 2, 0, 0, Math.PI * 2);
        ctx.closePath();
        ctx.fill();
      }
      
      ctx.restore();
    }
  }

  // Populate particles
  const totalParticles = 40;
  for (let i = 0; i < totalParticles; i++) {
    particles.push(new HeartPetalParticle());
  }

  function animateParticles() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Draw soft vignette background dynamic blobs in code
    drawBackgroundBlobs();

    particles.forEach(p => {
      p.update();
      p.draw();
    });

    requestAnimationFrame(animateParticles);
  }

  // Draw animated blurred blobs on canvas to complement CSS blobs
  let blobAngle = 0;
  function drawBackgroundBlobs() {
    blobAngle += 0.002;
    const center1X = canvas.width * 0.2 + Math.cos(blobAngle) * 50;
    const center1Y = canvas.height * 0.3 + Math.sin(blobAngle) * 50;
    const center2X = canvas.width * 0.8 + Math.sin(blobAngle * 1.5) * 60;
    const center2Y = canvas.height * 0.7 + Math.cos(blobAngle * 1.5) * 60;

    // Glowing pink blob left
    let grad1 = ctx.createRadialGradient(center1X, center1Y, 10, center1X, center1Y, 250);
    grad1.addColorStop(0, appState.theme === 'light' ? 'rgba(248, 220, 230, 0.25)' : 'rgba(94, 46, 62, 0.2)');
    grad1.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad1;
    ctx.beginPath();
    ctx.arc(center1X, center1Y, 250, 0, Math.PI * 2);
    ctx.fill();

    // Glowing orange/beige blob right
    let grad2 = ctx.createRadialGradient(center2X, center2Y, 10, center2X, center2Y, 300);
    grad2.addColorStop(0, appState.theme === 'light' ? 'rgba(226, 149, 120, 0.15)' : 'rgba(232, 167, 147, 0.1)');
    grad2.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad2;
    ctx.beginPath();
    ctx.arc(center2X, center2Y, 300, 0, Math.PI * 2);
    ctx.fill();
  }

  animateParticles();

  // --- Password Gate & Unlock Logic ---
  const waxSeal = document.getElementById('envelope-seal');
  
  waxSeal.addEventListener('click', () => {
    passwordInput.focus();
    triggerConfettiBurst(window.innerWidth / 2, window.innerHeight / 2 - 50);
  });

  unlockBtn.addEventListener('click', attemptUnlock);
  passwordInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') attemptUnlock();
  });

  function attemptUnlock() {
    const inputVal = passwordInput.value.trim().toLowerCase();
    
    if (CONFIG.correctPasswords.includes(inputVal)) {
      unlockWebsite();
    } else {
      shakeEnvelope();
      showError('Incorrect secret word, try again... 💌');
    }
  }

  function shakeEnvelope() {
    envelope.style.animation = 'none';
    // Force reflow
    void envelope.offsetWidth;
    envelope.style.animation = 'shake 0.5s cubic-bezier(.36,.07,.19,.97) both';
  }

  function showError(msg) {
    errorMessage.innerText = msg;
    errorMessage.classList.add('visible');
    setTimeout(() => {
      errorMessage.classList.remove('visible');
    }, 3000);
  }

  // CSS injection for shake keyframes
  const style = document.createElement('style');
  style.innerHTML = `
    @keyframes shake {
      10%, 90% { transform: translate3d(-2px, 0, 0); }
      20%, 80% { transform: translate3d(4px, 0, 0); }
      30%, 50%, 70% { transform: translate3d(-6px, 0, 0); }
      40%, 60% { transform: translate3d(6px, 0, 0); }
    }
  `;
  document.head.appendChild(style);

  function unlockWebsite() {
    appState.isUnlocked = true;
    
    // 1. Envelope opening animation
    envelope.classList.add('opened');
    
    // Heart burst
    triggerConfettiBurst(window.innerWidth / 2, window.innerHeight / 2 - 50);
    setTimeout(() => triggerConfettiBurst(window.innerWidth / 2, window.innerHeight / 2 + 50), 300);

    // 2. Play Audio (Autoplay approved on click)
    initAudio();

    // 3. Page transition into welcome screen
    setTimeout(() => {
      landingPage.classList.add('unlocked-fade');
      mainContent.classList.remove('hidden');
      
      // Load favorites grid count
      updateFavoritesUI();
      
      // Process polaroid image dynamic highlights
      setupDynamicColors();

      setTimeout(() => {
        landingPage.style.display = 'none';
      }, 1000);
    }, 1500);
  }

  // --- Welcome Section Controls ---
  welcomeNextBtn.addEventListener('click', () => {
    welcomeSection.classList.add('dismissed');
    scrollContent.classList.remove('hidden');
    
    // Force a tiny lag for render state
    setTimeout(() => {
      scrollContent.classList.add('visible-opacity');
      // Start checking scroll reveal
      handleScrollReveal();
    }, 200);
    
    // Setup interval to keep countdown updating
    setInterval(updateAnniversaryCounter, 1000);
    updateAnniversaryCounter();
  });

  // --- Dark/Light Romantic Mode Toggle ---
  const sunIcon = themeToggle.querySelector('.sun-icon');
  const moonIcon = themeToggle.querySelector('.moon-icon');

  // Read saved theme
  const savedTheme = localStorage.getItem('romanticTheme');
  if (savedTheme === 'dark') {
    body.classList.add('dark-theme');
    appState.theme = 'dark';
    sunIcon.classList.add('hidden');
    moonIcon.classList.remove('hidden');
  }

  themeToggle.addEventListener('click', () => {
    if (appState.theme === 'light') {
      body.classList.add('dark-theme');
      appState.theme = 'dark';
      sunIcon.classList.add('hidden');
      moonIcon.classList.remove('hidden');
      localStorage.setItem('romanticTheme', 'dark');
    } else {
      body.classList.remove('dark-theme');
      appState.theme = 'light';
      sunIcon.classList.remove('hidden');
      moonIcon.classList.add('hidden');
      localStorage.setItem('romanticTheme', 'light');
    }
    
    // Spawn hearts on theme switch
    triggerConfettiBurst(window.innerWidth / 2, window.innerHeight / 2);
  });

  // --- Relationship Countdown/Count-up Logic ---
  function updateAnniversaryCounter() {
    const anniversary = new Date(appState.anniversaryDate);
    const now = new Date();
    
    // Count time difference (either count-up or countdown, standard is count-up since anniversary)
    let difference = now.getTime() - anniversary.getTime();
    
    const countDays = document.getElementById('count-days');
    const countHours = document.getElementById('count-hours');
    const countMinutes = document.getElementById('count-minutes');
    const countSeconds = document.getElementById('count-seconds');

    if (difference < 0) {
      // Future anniversary countdown
      difference = Math.abs(difference);
    }
    
    const days = Math.floor(difference / (1000 * 60 * 60 * 24));
    const hours = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((difference % (1000 * 60)) / 1000);

    // Update markup
    countDays.innerText = String(days).padStart(2, '0');
    countHours.innerText = String(hours).padStart(2, '0');
    countMinutes.innerText = String(minutes).padStart(2, '0');
    countSeconds.innerText = String(seconds).padStart(2, '0');
  }

  // Edit anniversary date modal controls
  editDateBtn.addEventListener('click', () => {
    // Set default value in input
    anniversaryInput.value = appState.anniversaryDate.split('T')[0];
    dateModal.classList.add('active');
  });

  closeDateModal.addEventListener('click', () => {
    dateModal.classList.remove('active');
  });

  saveDateBtn.addEventListener('click', () => {
    const dateVal = anniversaryInput.value;
    if (dateVal) {
      const finalDateString = `${dateVal}T00:00:00`;
      appState.anniversaryDate = finalDateString;
      localStorage.setItem('anniversaryDate', finalDateString);
      updateAnniversaryCounter();
      dateModal.classList.remove('active');
      triggerConfettiBurst(window.innerWidth / 2, window.innerHeight / 2);
    }
  });

  // --- Dynamic Polaroid Color Extractor ---
  function setupDynamicColors() {
    const milestoneCards = document.querySelectorAll('.milestone-card');
    
    milestoneCards.forEach(card => {
      const img = card.querySelector('.polaroid-img');
      if (img) {
        if (img.complete) {
          extractDominantColor(img, card);
        } else {
          img.addEventListener('load', () => extractDominantColor(img, card));
        }
      }
    });
  }

  function extractDominantColor(imgElement, cardElement) {
    try {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      canvas.width = 12;
      canvas.height = 12;
      
      // Draw image small
      ctx.drawImage(imgElement, 0, 0, 12, 12);
      const data = ctx.getImageData(0, 0, 12, 12).data;
      
      let r = 0, g = 0, b = 0, count = 0;
      for (let i = 0; i < data.length; i += 4) {
        const brightness = (data[i] + data[i+1] + data[i+2]) / 3;
        // Exclude highly bright (white frame) and very dark pixels
        if (brightness > 20 && brightness < 235) {
          r += data[i];
          g += data[i+1];
          b += data[i+2];
          count++;
        }
      }
      
      if (count > 0) {
        r = Math.round(r / count);
        g = Math.round(g / count);
        b = Math.round(b / count);
      } else {
        r = 255; g = 107; b = 139; // default blush pink
      }

      // Set styles on the milestone card glass container
      cardElement.style.setProperty('--panel-border', `rgba(${r}, ${g}, ${b}, 0.5)`);
      cardElement.style.setProperty('--card-glow', `rgba(${r}, ${g}, ${b}, 0.15)`);
      cardElement.style.boxShadow = `0 12px 35px rgba(${r}, ${g}, ${b}, 0.22)`;
      
    } catch(e) {
      console.warn("Unable to extract canvas colors due to browser constraints, using presets", e);
    }
  }

  // --- Scroll Reveal Animations ---
  const scrollReveals = document.querySelectorAll('.scroll-reveal');

  function handleScrollReveal() {
    const triggerBottom = window.innerHeight * 0.88;
    
    scrollReveals.forEach(reveal => {
      const top = reveal.getBoundingClientRect().top;
      
      if (top < triggerBottom) {
        reveal.classList.add('active-reveal');
      }
    });
  }

  window.addEventListener('scroll', handleScrollReveal);

  // --- Memory Gallery Favorites & Filtering ---
  const galleryFilterBtns = document.querySelectorAll('.filter-btn');
  const galleryItems = document.querySelectorAll('.gallery-item');
  const favCountSpan = document.querySelector('.filter-btn[data-filter="favs"] span');

  function updateFavoritesUI() {
    favCountSpan.innerText = appState.favorites.length;
    
    // Set active status on favorite buttons
    const heartButtons = document.querySelectorAll('.fav-heart-btn');
    heartButtons.forEach(btn => {
      const item = btn.closest('.gallery-item');
      const itemId = item.getAttribute('data-id');
      if (appState.favorites.includes(itemId)) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });
  }

  // Heart button triggers favoriting
  document.getElementById('gallery-grid').addEventListener('click', (e) => {
    const heartBtn = e.target.closest('.fav-heart-btn');
    if (heartBtn) {
      e.stopPropagation();
      const item = heartBtn.closest('.gallery-item');
      const itemId = item.getAttribute('data-id');
      
      if (appState.favorites.includes(itemId)) {
        // remove
        appState.favorites = appState.favorites.filter(id => id !== itemId);
        heartBtn.classList.remove('active');
      } else {
        // add
        appState.favorites.push(itemId);
        heartBtn.classList.add('active');
        // Confetti burst from heart button
        const rect = heartBtn.getBoundingClientRect();
        triggerConfettiBurst(rect.left + rect.width / 2, rect.top + rect.height / 2);
      }
      
      localStorage.setItem('favMemories', JSON.stringify(appState.favorites));
      updateFavoritesUI();

      // If active filter is favorites, update grid display immediately
      const activeFilter = document.querySelector('.filter-btn.active').getAttribute('data-filter');
      if (activeFilter === 'favs') {
        applyGalleryFilter('favs');
      }
    }
  });

  // Filter clicks
  galleryFilterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      galleryFilterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      
      const filter = btn.getAttribute('data-filter');
      applyGalleryFilter(filter);
      triggerConfettiBurst(window.innerWidth / 2, window.innerHeight / 2);
    });
  });

  function applyGalleryFilter(filter) {
    galleryItems.forEach(item => {
      const id = item.getAttribute('data-id');
      if (filter === 'all') {
        item.style.display = 'block';
        setTimeout(() => { item.style.opacity = '1'; item.style.transform = 'scale(1)'; }, 10);
      } else if (filter === 'favs') {
        if (appState.favorites.includes(id)) {
          item.style.display = 'block';
          setTimeout(() => { item.style.opacity = '1'; item.style.transform = 'scale(1)'; }, 10);
        } else {
          item.style.opacity = '0';
          item.style.transform = 'scale(0.9)';
          setTimeout(() => { item.style.display = 'none'; }, 400);
        }
      }
    });
  }

  // --- Floating Music Player Engine ---
  let eqAnimationId;
  
  function initAudio() {
    audio.src = CONFIG.tracks[appState.currentTrackIndex].url;
    audio.load();
    
    // Play with automatic fallback in case of strict browser blocking
    const playPromise = audio.play();
    if (playPromise !== undefined) {
      playPromise.then(() => {
        appState.isPlaying = true;
        musicPlayer.classList.add('playing');
        playPauseBtn.querySelector('.play-svg').classList.add('hidden');
        playPauseBtn.querySelector('.pause-svg').classList.remove('hidden');
        albumArt.style.animationPlayState = 'running';
        startEqualizerAnimation();
      }).catch(error => {
        console.log("Audio play blocked by browser, waiting for user interactions", error);
        appState.isPlaying = false;
        musicPlayer.classList.remove('playing');
      });
    }
    
    updatePlayerMeta();
  }

  function updatePlayerMeta() {
    const track = CONFIG.tracks[appState.currentTrackIndex];
    trackTitle.innerText = track.title;
    trackArtist.innerText = track.artist;
    albumArt.src = track.cover;
  }

  playPauseBtn.addEventListener('click', toggleAudio);
  
  function toggleAudio() {
    if (appState.isPlaying) {
      audio.pause();
      appState.isPlaying = false;
      musicPlayer.classList.remove('playing');
      playPauseBtn.querySelector('.play-svg').classList.remove('hidden');
      playPauseBtn.querySelector('.pause-svg').classList.add('hidden');
      albumArt.style.animationPlayState = 'paused';
      stopEqualizerAnimation();
    } else {
      audio.play().then(() => {
        appState.isPlaying = true;
        musicPlayer.classList.add('playing');
        playPauseBtn.querySelector('.play-svg').classList.add('hidden');
        playPauseBtn.querySelector('.pause-svg').classList.remove('hidden');
        albumArt.style.animationPlayState = 'running';
        startEqualizerAnimation();
      }).catch(err => console.log(err));
    }
  }

  prevBtn.addEventListener('click', () => changeTrack(-1));
  nextBtn.addEventListener('click', () => changeTrack(1));

  function changeTrack(direction) {
    appState.currentTrackIndex = (appState.currentTrackIndex + direction + CONFIG.tracks.length) % CONFIG.tracks.length;
    initAudio();
  }

  // Update progress bar
  audio.addEventListener('timeupdate', () => {
    if (audio.duration) {
      const percentage = (audio.currentTime / audio.duration) * 100;
      progressBar.style.width = `${percentage}%`;
    }
  });

  // Track finished next track autoplay
  audio.addEventListener('ended', () => {
    changeTrack(1);
  });

  // Seek audio click on progress bar container
  progressContainer.addEventListener('click', (e) => {
    const width = progressContainer.offsetWidth;
    const clickX = e.offsetX;
    if (audio.duration) {
      audio.currentTime = (clickX / width) * audio.duration;
    }
  });

  // Equalizer animation
  function startEqualizerAnimation() {
    const bars = equalizer.querySelectorAll('.eq-bar');
    
    function animate() {
      bars.forEach(bar => {
        // Random height scale representing amplitude
        const height = Math.random() * 12 + 2;
        bar.style.height = `${height}px`;
      });
      eqAnimationId = requestAnimationFrame(animate);
    }
    
    animate();
  }

  function stopEqualizerAnimation() {
    cancelAnimationFrame(eqAnimationId);
    const bars = equalizer.querySelectorAll('.eq-bar');
    bars.forEach(bar => {
      bar.style.height = '2px';
    });
  }

  // --- Modals Toggle Listeners ---
  
  // Memories Timeline Modal
  timelineBtn.addEventListener('click', () => {
    timelineModal.classList.add('active');
    triggerConfettiBurst(window.innerWidth / 2, window.innerHeight / 2);
  });

  closeTimelineModal.addEventListener('click', () => {
    timelineModal.classList.remove('active');
  });

  // Pre-written Love letter text for typewriter effect
  const prewrittenLoveLetter = `كتابة هذه الكلمات لكِ هي محاولة بسيطة للتعبير عن شيء أعظم بكثير من الحروف. منذ اليوم الأول الذي دخلتِ فيه حياتي، وكل شيء حولي أصبح يحمل طعماً مختلفاً، طعماً مليئاً بالأمل والحب والدفء.

أنتِ لستِ مجرد صدفة جميلة، بل أنتِ الدعاء المستجاب الذي لطالما تمنيته. كل ثانية نقضيها معاً تُسجل في قلبي كذكرى خالدة لا يمكن للزمن أن يمحوها. أعدكِ أن أظل بجانبكِ، وأن نحقق كل أحلامناً معاً خطوة بخطوة...`;

  let typingTimeoutId = null;
  let currentLetterCharIndex = 0;

  // Open pre-written Love Letter Modal with Typewriter effect
  sendLetterBtn.addEventListener('click', () => {
    // Reset typewriter state
    clearTimeout(typingTimeoutId);
    letterRendered.innerHTML = '';
    letterRendered.classList.remove('done-typing');
    currentLetterCharIndex = 0;
    
    const signature = document.getElementById('letter-signature-rendered');
    if (signature) signature.style.opacity = '0';

    // Open modal
    letterModal.classList.add('active');
    triggerConfettiBurst(window.innerWidth / 2, window.innerHeight / 2);

    // Start typewriter typing after modal transition completes (approx 450ms)
    setTimeout(() => {
      startLetterTypewriter();
    }, 450);
  });

  function startLetterTypewriter() {
    if (currentLetterCharIndex < prewrittenLoveLetter.length) {
      const char = prewrittenLoveLetter.charAt(currentLetterCharIndex);
      if (char === '\n') {
        letterRendered.innerHTML += '<br>';
      } else {
        letterRendered.innerHTML += char;
      }
      currentLetterCharIndex++;
      // Typewriter delay (50ms per letter)
      typingTimeoutId = setTimeout(startLetterTypewriter, 50);
    } else {
      // Done typing
      letterRendered.classList.add('done-typing');
      const signature = document.getElementById('letter-signature-rendered');
      if (signature) signature.style.opacity = '1';
    }
  }

  closeLetterModal.addEventListener('click', () => {
    letterModal.classList.remove('active');
    clearTimeout(typingTimeoutId);
  });

  // Close modals when clicking on background overlay
  const modals = document.querySelectorAll('.modal-overlay');
  modals.forEach(modal => {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        modal.classList.remove('active');
      }
    });
  });

});
