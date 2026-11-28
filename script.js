const openButton = document.getElementById("openInvite");
const invitation = document.getElementById("invitation");
const cover = document.getElementById("cover");
const song = document.getElementById("weddingSong");
const musicToggle = document.getElementById("musicToggle");
let playing = false;

openButton.addEventListener("click", async () => {
  cover.classList.add("hidden");
  invitation.classList.remove("hidden");
  window.scrollTo({top:0, behavior:"smooth"});
  try { await song.play(); playing = true; updateMusicButton(); }
  catch (_) { /* Music can be started with the music button if the browser blocks it. */ }
});
musicToggle.addEventListener("click", async () => {
  if (playing) { song.pause(); playing = false; }
  else { try { await song.play(); playing = true; } catch (_) { playing = false; } }
  updateMusicButton();
});
function updateMusicButton() {
  musicToggle.innerHTML = playing ? "♫ <span>Pause music</span>" : "♫ <span>Play music</span>";
  musicToggle.setAttribute("aria-label", playing ? "Pause wedding music" : "Play wedding music");
}