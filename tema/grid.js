/* =========================================================
   TEMA GRID (C) — HUD / terminal futuristik
   ========================================================= */
MM.theme({
  id: 'grid',
  name: 'Grid',
  tagline: 'HUD terminal, paling futuristik',
  bg: '#060806',
  accents: [
    { id: 'lime', name: 'Lime', a1: '#B6FF3B', a2: '#6FD62A', ink: '#060806' },
    { id: 'cyan', name: 'Cyan', a1: '#00F0FF', a2: '#00A3FF', ink: '#020A0C' },
    { id: 'amber', name: 'Amber', a1: '#FFB020', a2: '#FF7A00', ink: '#120A00' },
    { id: 'magenta', name: 'Magenta', a1: '#FF2BD6', a2: '#B026FF', ink: '#FFFFFF' },
  ],

  preview() {
    return `<div class="tp-grid">
      <div class="tp-frame"><i></i><i></i><i></i><i></i><div class="tp-cv"></div></div>
      <div class="tp-spec">${'<i></i>'.repeat(12)}</div>
      <div class="tp-txt">&gt; NOW_PLAYING</div>
      <div class="tp-bar"><i></i></div>
    </div>`;
  },

  // cover berbingkai siku + data teknis + spektrum
  playerArt(song) {
    const kbps = song.duration ? Math.round((song.size * 8) / song.duration / 1000) : 0;
    let seed = song.hue + 3;
    const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
    const spec = Array.from({ length: 36 }, () => `<i style="--h:${(0.2 + rnd() * 0.8).toFixed(2)};--d:${(0.45 + rnd() * 0.7).toFixed(2)}s;--l:${(-rnd()).toFixed(2)}s"></i>`).join('');
    const q = MM.queueInfo();
    return `<div class="gr-frame">
        <i class="gr-c tl"></i><i class="gr-c tr"></i><i class="gr-c bl"></i><i class="gr-c br"></i>
        ${MM.cover(song, 'gr-cover')}
        <i class="gr-scan"></i>
        <span class="gr-tag">TRK ${String(q.pos).padStart(2, '0')}/${String(q.total).padStart(2, '0')}</span>
      </div>
      <div class="gr-data">
        <span>MP3${kbps ? ` · ${kbps}KBPS` : ''}</span>
        <span>${MM.isFav(song.id) ? '♥ FAV' : '♡ —'}</span>
        <span>PLAY ${MM.plays(song.id)}×</span>
      </div>
      <div class="gr-spec">${spec}</div>`;
  },

  // layar "booting" singkat saat masuk tema
  onEnter() {
    const lines = ['MYMUSIC//OS v1.0', 'MEMUAT TEMA ......... GRID', 'SINKRON PUSTAKA ..... OK', 'SIAP_'];
    const b = document.createElement('div');
    b.className = 'gr-boot';
    b.innerHTML = lines.map((l, i) => `<p style="--i:${i}">${l}</p>`).join('');
    document.body.appendChild(b);
    setTimeout(() => b.classList.add('out'), 1000);
    setTimeout(() => b.remove(), 1500);
  },
});
