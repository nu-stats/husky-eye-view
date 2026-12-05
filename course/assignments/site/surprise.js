'use strict';
// "A little surprise": a button in the Part 3 heading that opens a card with a random photo.
// The ONLY list of photos is dogs/index.json. To add a photo: put the file in dogs/ and add its name there.
// The button shows only for Part 3 while Part 3 is open (surpriseSync is called from gatesRender in gates.js).
let dogPhotos = [], dogLast = -1, dogOverlay = null, dogOpener = null, dogLoaded = false;
const dogsReady = fetch('dogs/index.json').then((r) => r.json()).then((l) => { dogPhotos = Array.isArray(l) ? l : []; })
  .catch(() => { dogPhotos = []; }).then(() => { dogLoaded = true; surpriseSync(); });

function surpriseAllowed() {
  return dogLoaded && dogPhotos.length > 0 && typeof partOpen === 'function' && $('part').value === '3' && partOpen('3');
}
function surpriseSync() {
  const b = document.getElementById('surprise');
  if (!b) return;
  const ok = surpriseAllowed();
  b.hidden = !ok;
  if (!ok) dogClose(true);
}
function dogPick(count, prev) {
  if (count <= 1) return 0;
  const n = Math.floor(Math.random() * (count - 1));
  return n >= prev && prev >= 0 ? n + 1 : n;
}
function dogClose(quiet) {
  if (!dogOverlay) return;
  dogOverlay.remove(); dogOverlay = null;
  document.removeEventListener('keydown', dogKey);
  if (!quiet && dogOpener && document.contains(dogOpener)) dogOpener.focus();
}
function dogKey(e) {
  if (e.key === 'Escape') { dogClose(); return; }
  if (e.key === 'Tab' && dogOverlay) { // keep Tab inside the card
    const f = dogOverlay.querySelectorAll('button'), first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }
}
function dogShow() {
  if (!surpriseAllowed()) return;
  if (!dogOverlay) {
    dogOpener = document.activeElement;
    dogOverlay = document.createElement('div');
    dogOverlay.className = 'dog-surprise';
    dogOverlay.setAttribute('role', 'dialog');
    dogOverlay.setAttribute('aria-modal', 'true');
    dogOverlay.setAttribute('aria-label', 'A little surprise');
    const card = document.createElement('figure');
    card.className = 'dog-surprise-card';
    const img = document.createElement('img');
    img.alt = 'One of the instructor’s dogs';
    const bar = document.createElement('figcaption');
    const another = document.createElement('button');
    another.type = 'button'; another.textContent = 'ANOTHER';
    another.addEventListener('click', dogShow);
    const x = document.createElement('button');
    x.type = 'button'; x.className = 'close'; x.setAttribute('aria-label', 'Close'); x.textContent = '×';
    x.addEventListener('click', () => dogClose());
    bar.append(another, x);
    card.append(img, bar);
    dogOverlay.append(card);
    dogOverlay.addEventListener('click', (e) => { if (e.target === dogOverlay) dogClose(); });
    document.addEventListener('keydown', dogKey);
    document.body.append(dogOverlay);
    another.focus();
  }
  dogLast = dogPick(dogPhotos.length, dogLast);
  dogOverlay.querySelector('img').src = 'dogs/' + dogPhotos[dogLast];
}
document.getElementById('surprise').addEventListener('click', dogShow);
