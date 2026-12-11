/* =========================================================
   TEMA ORBIT (B) — bento lembut + piringan berputar
   ========================================================= */
MM.theme({
  id: 'orbit',
  name: 'Orbit',
  tagline: 'Piringan berputar, serba bulat',
  bg: '#08070C',
  accents: [
    { id: 'violet', name: 'Ungu-pink', a1: '#C084FC', a2: '#F472B6', ink: '#FFFFFF' },
    { id: 'ocean', name: 'Biru-cyan', a1: '#60A5FA', a2: '#22D3EE', ink: '#04121F' },
    { id: 'sunset', name: 'Oranye-merah', a1: '#FB923C', a2: '#F43F5E', ink: '#FFFFFF' },
    { id: 'mint', name: 'Hijau-toska', a1: '#34D399', a2: '#14B8A6', ink: '#03140F' },
  ],

  preview() {
    return `<div class="tp-orbit">
      <i class="tp-glow"></i>
      <div class="tp-disc"><i></i></div>
      <svg class="tp-ring" viewBox="0 0 100 100"><circle cx="50" cy="50" r="46" pathLength="100"/></svg>
      <div class="tp-line"></div><div class="tp-line s"></div>
      <div class="tp-cap"><i></i><span></span><span></span></div>
    </div>`;
  },

  // piringan + cincin progres
  playerArt(song) {
    return `<div class="ob-wrap">
        <svg class="ob-ring" viewBox="0 0 100 100" aria-hidden="true">
          <defs><linearGradient id="obGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="var(--a1)"/><stop offset="1" stop-color="var(--a2)"/></linearGradient></defs>
          <circle class="ob-track" cx="50" cy="50" r="48"/>
          <circle class="ob-prog" id="obProg" cx="50" cy="50" r="48" pathLength="100"/>
        </svg>
        <i class="ob-dot" id="obDot"></i>
        <div class="ob-disc">
          ${MM.cover(song, 'ob-cover')}
          <i class="ob-grooves"></i><i class="ob-shine"></i><i class="ob-hole"></i>
        </div>
      </div>`;
  },

  onProgress(pct) {
    const p = document.getElementById('obProg');
    if (p) p.style.strokeDashoffset = String(100 - pct * 100);
    const d = document.getElementById('obDot');
    if (d) d.style.transform = `rotate(${pct * 360}deg)`;
  },

  onEnter() {
    document.documentElement.classList.add('ob-enter');
    setTimeout(() => document.documentElement.classList.remove('ob-enter'), 1300);
  },
});
