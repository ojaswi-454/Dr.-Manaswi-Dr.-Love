const scroll = document.getElementById('scroll');
const openButton = document.getElementById('open');
const opening = document.getElementById('opening');
const programme = document.getElementById('programme');
const song = document.getElementById('song');
const music = document.getElementById('music');
let playing = false;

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

// Try audible autoplay immediately; some browsers require the visitor's first tap.
playSong();
['pointerdown', 'keydown', 'touchstart'].forEach(type => {
  document.addEventListener(type, () => {
    if (song.paused) playSong();
  }, { once: true, passive: true });
});
