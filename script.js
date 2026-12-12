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
      src: new URL('assets/couple-share.png', document.baseURI).href,
      sizes: '816x768',
      type: 'image/png'
    }]
  });
}
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
song.muted = true;
function setVideoPoster(video) {
  if (video.dataset.poster) video.poster = video.dataset.poster;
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

const backgroundVideos = [...document.querySelectorAll('#programme video[data-src]')];
if ('IntersectionObserver' in window) {
  const backgroundObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      const video = entry.target;
      if (entry.isIntersecting) {
        setVideoPoster(video);
        loadVideo(video);
        video.play().catch(error => {
          if (error?.name !== 'AbortError') console.warn('Unable to play an event background video.', error);
        });
      } else if (video.dataset.loaded) {
        video.pause();
      }
    });
  }, { rootMargin: '75% 0px' });
  backgroundVideos.forEach(video => backgroundObserver.observe(video));
} else {
  backgroundVideos.forEach(video => {
    setVideoPoster(video);
    loadVideo(video);
    video.play().catch(error => {
      if (error?.name !== 'AbortError') console.warn('Unable to play an event background video.', error);
    });
  });
}
const scrollPages = [stage, ...document.querySelectorAll('#programme > .event, #programme > .rsvp')];
let activePageIndex = 0;
let pageNavigationInProgress = false;
let pageNavigationTimeout;

function getPageTop(page) {
  return page.getBoundingClientRect().top + window.scrollY;
}

function getNearestPageIndex() {
  let nearestIndex = activePageIndex;
  let nearestDistance = Infinity;
  scrollPages.forEach((page, index) => {
    if (page.closest('[hidden]')) return;
    const distance = Math.abs(getPageTop(page) - window.scrollY);
    if (distance < nearestDistance) {
      nearestDistance = distance;
      nearestIndex = index;
    }
  });
  return nearestIndex;
}

function goToPage(index) {
  const targetIndex = Math.max(0, Math.min(scrollPages.length - 1, index));
  const targetPage = scrollPages[targetIndex];
  if (!targetPage || targetPage.closest('[hidden]')) return;

  activePageIndex = targetIndex;
  pageNavigationInProgress = true;
  window.clearTimeout(pageNavigationTimeout);
  window.scrollTo({
    top: getPageTop(targetPage),
    behavior: reducedMotion.matches ? 'auto' : 'smooth'
  });
  pageNavigationTimeout = window.setTimeout(() => {
    pageNavigationInProgress = false;
  }, 1200);
}

window.addEventListener('scroll', () => {
  if (pageNavigationInProgress) return;
  const currentPage = scrollPages[activePageIndex];
  if (!currentPage || currentPage.closest('[hidden]')) {
    activePageIndex = getNearestPageIndex();
  }
  const distance = window.scrollY - getPageTop(scrollPages[activePageIndex]);
  if (Math.abs(distance) >= window.innerHeight * 0.35) {
    goToPage(activePageIndex + Math.sign(distance));
  }
}, { passive: true });

window.addEventListener('wheel', event => {
  if (pageNavigationInProgress) {
    event.preventDefault();
    return;
  }
  if (Math.abs(event.deltaY) >= Math.abs(event.deltaX)) activePageIndex = getNearestPageIndex();
}, { passive: false });

window.addEventListener('touchstart', () => {
  if (pageNavigationInProgress) {
    window.clearTimeout(pageNavigationTimeout);
    pageNavigationInProgress = false;
  }
  activePageIndex = getNearestPageIndex();
}, { passive: true });

let playing = false;
let playRequest = null;
let userPaused = false;
let doorFallbackTimer;

function updateMusicButton() {
  const label = song.muted ? 'Enable sound' : playing ? 'Pause song' : 'Play song';
  music.classList.toggle('is-off', song.muted || song.paused);
  music.setAttribute('aria-label', label);
  music.querySelector('.music-label').textContent = label;
}

async function playSong() {
  if (playing) return;
  try {
    if (!playRequest) playRequest = song.play();
    await playRequest;
    playing = true;
  } catch (error) {
    playing = false;
    if (error?.name !== 'NotAllowedError') console.error('Unable to play the wedding song.', error);
  } finally {
    playRequest = null;
    updateMusicButton();
  }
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
  setVideoPoster(namaste);
  loadVideo(namaste);
  namaste.play().catch(() => stage.classList.add('media-fallback'));
}

function openDoors() {
  if (stage.classList.contains('is-opening') || stage.classList.contains('is-open')) return;
  void playSong();
  enter.hidden = true;
  if (reducedMotion.matches) {
    revealInvitation();
    return;
  }
  stage.classList.add('is-opening');
  enter.disabled = true;
  dance.pause();
  loadVideo(doors);
  doorFallbackTimer = window.setTimeout(revealInvitation, 8000);
  doors.play().catch(revealInvitation);
}

function enableSongAudio() {
  song.muted = false;
  song.defaultMuted = false;
  song.removeAttribute('muted');
  document.removeEventListener('pointerdown', enableSongAudioFromGesture);
  document.removeEventListener('keydown', enableSongAudioFromGesture);
  userPaused = false;
  if (song.paused) void playSong();
  updateMusicButton();
}

function enableSongAudioFromGesture(event) {
  const target = event.target;
  if (target instanceof Element && target.closest('#music')) return;
  enableSongAudio();
}

enter.addEventListener('click', openDoors);
doors.addEventListener('ended', revealInvitation);
doors.addEventListener('error', () => {
  if (stage.classList.contains('is-opening')) revealInvitation();
});

music.addEventListener('click', () => {
  if (song.muted) {
    enableSongAudio();
  } else if (playing) {
    userPaused = true;
    song.pause();
  } else {
    userPaused = false;
    playSong();
  }
});

song.addEventListener('canplay', () => {
  if (song.paused && !userPaused) playSong();
}, { once: true });

song.addEventListener('play', () => {
  playing = true;
  updateMusicButton();
});
song.addEventListener('volumechange', updateMusicButton);
song.addEventListener('pause', () => {
  playing = false;
  updateMusicButton();
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) song.pause();
});
document.addEventListener('pointerdown', enableSongAudioFromGesture, { passive: true });
document.addEventListener('keydown', enableSongAudioFromGesture);

if (!reducedMotion.matches) dance.play().catch(() => {});
updateMusicButton();
playSong();
