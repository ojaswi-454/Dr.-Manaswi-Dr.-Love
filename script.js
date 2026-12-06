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
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
document.querySelectorAll('video').forEach(video => {
  const markReady = () => video.classList.add('is-ready');
  if (video.readyState >= 2) markReady();
  else video.addEventListener('loadeddata', markReady, { once: true });
});
let playing = false;
let playRequest = null;
let userPaused = false;

function updateMusicButton() {
  const label = playing ? 'Pause song' : 'Play song';
  music.setAttribute('aria-label', label);
  music.innerHTML = `♫ <span>${label}</span>`;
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
  stage.classList.remove('is-opening');
  stage.classList.add('is-open');
  dance.pause();
  doors.pause();
  enter.hidden = true;
  inviteCopy.hidden = false;
  invitation.hidden = false;
  programme.hidden = false;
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
  doors.play().catch(revealInvitation);
}

enter.addEventListener('click', openDoors);
doors.addEventListener('ended', revealInvitation);
doors.addEventListener('error', () => {
  if (stage.classList.contains('is-opening')) revealInvitation();
});

music.addEventListener('click', () => {
  if (playing) {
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
song.addEventListener('pause', () => {
  playing = false;
  updateMusicButton();
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) song.pause();
});
document.addEventListener('pointerdown', () => {
  if (song.paused) playSong();
}, { once: true, passive: true });

if (!reducedMotion.matches) dance.play().catch(() => {});
playSong();
