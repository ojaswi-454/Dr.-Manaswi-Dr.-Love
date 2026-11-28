const scroll = document.getElementById('scroll');
const openButton = document.getElementById('open');
const opening = document.getElementById('opening');
const programme = document.getElementById('programme');
const song = document.getElementById('song');
const music = document.getElementById('music');
let playing = false;

if ('mediaSession' in navigator && 'MediaMetadata' in window) {
  navigator.mediaSession.metadata = new MediaMetadata({
    title: 'Madhanya',
    artist: 'Dr. Manaswi & Dr. Love',
    album: 'Wedding Invitation',
    artwork: [{
      src: new URL('assets/og-couple.jpg', document.baseURI).href,
      sizes: '1169x1150',
      type: 'image/jpeg'
    }]
  });
}

function updateMusicButton() {
  music.innerHTML = playing ? '♫ <span>Pause song</span>' : '♫ <span>Play song</span>';
}

async function playSong() {
  try {
    await song.play();
    playing = true;
  } catch (error) {
    playing = false;
  }
  updateMusicButton();
}

function advanceInvitation() {
  if (scroll.classList.contains('opened')) return;
  scroll.classList.add('opened');
  opening.classList.add('unrolled');
  programme.classList.remove('hidden');
  openButton.textContent = 'Scroll down to celebrations ↓';
}

openButton.addEventListener('click', event => {
  event.stopPropagation();
  advanceInvitation();
});

opening.addEventListener('click', event => {
  if (event.target.closest('button, .music')) return;
  advanceInvitation();
});

music.addEventListener('click', async () => {
  if (playing) {
    song.pause();
    return;
  }
  await playSong();
});

song.addEventListener('play', () => { playing = true; updateMusicButton(); });
song.addEventListener('pause', () => { playing = false; updateMusicButton(); });

function pauseWhenPageLeavesView() {
  if (document.hidden || document.visibilityState === 'hidden') song.pause();
}

document.addEventListener('visibilitychange', pauseWhenPageLeavesView);
window.addEventListener('pagehide', pauseWhenPageLeavesView);

// Try audible autoplay immediately; some browsers require the visitor's first tap.
playSong();
['pointerdown', 'keydown', 'touchstart'].forEach(type => {
  document.addEventListener(type, () => {
    if (song.paused) playSong();
  }, { once: true, passive: true });
});
