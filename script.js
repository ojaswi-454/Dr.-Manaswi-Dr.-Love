const stage = document.querySelector('.stage');
const dance = document.getElementById('dance');
const doors = document.getElementById('doors');
const namaste = document.getElementById('namaste');
const enter = document.getElementById('enter');
const invitation = document.getElementById('invitation');
const inviteCopy = document.getElementById('invite-copy');
const programme = document.getElementById('programme');
const song = document.getElementById('song');
const music = document.getElementById('music');
if ('mediaSession' in navigator && typeof MediaMetadata !== 'undefined') {
  navigator.mediaSession.metadata = new MediaMetadata({
    title: 'Dr. Manaswi & Dr. Love',
    artist: 'Wedding Invitation',
    artwork: [{
      src: new URL('assets/couple-new.jpeg?v=4', document.baseURI).href,
      sizes: '960x1280',
      type: 'image/jpeg'
    }]
  });
}
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
function setVideoPoster(video) {
  if (video.dataset.poster && !video.hasAttribute('poster')) video.poster = video.dataset.poster;
}

function loadVideo(video) {
  setVideoPoster(video);
  if (!video.dataset.loaded) {
    video.src = video.dataset.src;
    video.dataset.loaded = 'true';
    video.load();
  }
}

document.querySelectorAll('video:not([data-src])').forEach(video => {
  const markReady = () => video.classList.add('is-ready');
  if (video.readyState >= 2) markReady();
  else video.addEventListener('loadeddata', markReady, { once: true });
});

const backgroundVideos = [...programme.querySelectorAll('video[data-src]')];
const connection = navigator.connection;

function playBackground(video) {
  const usePherePoster = video.closest('.phere-event') &&
    (connection?.saveData || ['slow-2g', '2g'].includes(connection?.effectiveType));
  if (usePherePoster) {
    setVideoPoster(video);
    video.pause();
    return;
  }

  loadVideo(video);
  video.play().catch(error => {
    if (error?.name !== 'AbortError') console.warn('Unable to play an event background video.', error);
  });
}

if ('IntersectionObserver' in window) {
  const posterObserver = new IntersectionObserver(entries => {
    entries.forEach(({ target, isIntersecting }) => {
      if (!isIntersecting) return;
      setVideoPoster(target);
      posterObserver.unobserve(target);
    });
  }, { rootMargin: '650px 0px' });

  const backgroundObserver = new IntersectionObserver(entries => {
    entries.forEach(({ target, intersectionRatio }) => {
      if (intersectionRatio >= 0.15) playBackground(target);
      else if (target.dataset.loaded) target.pause();
    });
  }, { threshold: 0.15 });

  backgroundVideos.forEach(video => {
    posterObserver.observe(video);
    backgroundObserver.observe(video);
  });
}

let guestInteracted = false;
let doorFallbackTimer;

function updateMusicButton() {
  const label = song.muted ? 'Enable sound' : song.paused ? 'Play song' : 'Pause song';
  music.classList.toggle('is-off', song.muted || song.paused);
  music.setAttribute('aria-label', label);
  music.querySelector('.music-label').textContent = label;
}

async function playSong(allowMutedFallback = false) {
  try {
    await song.play();
  } catch (error) {
    if (allowMutedFallback && !guestInteracted && error?.name === 'NotAllowedError') {
      song.muted = true;
      await playSong();
    } else if (error?.name !== 'NotAllowedError' && error?.name !== 'AbortError') {
      console.error('Unable to play the wedding song.', error);
    }
  } finally {
    updateMusicButton();
  }
}

function enableSongOnFirstInteraction(event) {
  if (event.target instanceof Element && event.target.closest('#music')) return;
  guestInteracted = true;
  document.removeEventListener('pointerdown', enableSongOnFirstInteraction);
  document.removeEventListener('keydown', enableSongOnFirstInteraction);
  song.muted = false;
  if (song.paused) void playSong();
}

function revealInvitation() {
  if (stage.classList.contains('is-open')) return;
  window.clearTimeout(doorFallbackTimer);
  stage.classList.remove('is-opening');
  stage.classList.add('is-open');
  dance.pause();
  doors.pause();
  enter.hidden = true;
  inviteCopy.hidden = false;
  invitation.hidden = false;
  programme.hidden = false;
  if (!('IntersectionObserver' in window)) backgroundVideos.forEach(setVideoPoster);
  loadVideo(namaste);
  namaste.play().catch(() => stage.classList.add('media-fallback'));
}

function openDoors() {
  if (stage.classList.contains('is-opening') || stage.classList.contains('is-open')) return;
  enter.hidden = true;
  if (reducedMotion.matches) {
    revealInvitation();
    return;
  }
  stage.classList.add('is-opening');
  enter.disabled = true;
  dance.pause();
  loadVideo(doors);
  waitForDoors();
  doors.play().catch(revealInvitation);
}

function waitForDoors() {
  if (!stage.classList.contains('is-opening')) return;
  window.clearTimeout(doorFallbackTimer);
  doorFallbackTimer = window.setTimeout(revealInvitation, 20000);
}

dance.addEventListener('playing', () => {
  if (!stage.classList.contains('is-opening') && !stage.classList.contains('is-open')) {
    doors.preload = 'metadata';
    loadVideo(doors);
  }
}, { once: true });

enter.addEventListener('click', openDoors);
doors.addEventListener('playing', () => {
  window.clearTimeout(doorFallbackTimer);
  if (backgroundVideos[0]) setVideoPoster(backgroundVideos[0]);
});
doors.addEventListener('waiting', waitForDoors);
doors.addEventListener('ended', revealInvitation);
doors.addEventListener('error', () => {
  if (stage.classList.contains('is-opening')) revealInvitation();
});

music.addEventListener('click', () => {
  guestInteracted = true;
  document.removeEventListener('pointerdown', enableSongOnFirstInteraction);
  document.removeEventListener('keydown', enableSongOnFirstInteraction);
  if (song.muted || song.paused) {
    song.muted = false;
    void playSong();
  } else {
    song.pause();
  }
});

song.addEventListener('play', updateMusicButton);
song.addEventListener('pause', updateMusicButton);
song.addEventListener('volumechange', updateMusicButton);
document.addEventListener('pointerdown', enableSongOnFirstInteraction, { passive: true });
document.addEventListener('keydown', enableSongOnFirstInteraction);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) song.pause();
});

if (!reducedMotion.matches) dance.play().catch(() => {});
updateMusicButton();
void playSong(true);
