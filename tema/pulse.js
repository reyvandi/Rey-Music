/* =========================================================
   TEMA PULSE (A) — klasik neon, latar berdenyut ikut cover
   ========================================================= */
MM.theme({
  id: 'pulse',
  name: 'Pulse',
  tagline: 'Neon lembut, ikut warna cover',
  bg: '#050608',
  accents: [
    { id: 'cyan', name: 'Cyan neon', a1: '#00E5FF', a2: '#0091FF', ink: '#03141A' },
    { id: 'violet', name: 'Ungu-pink', a1: '#C084FC', a2: '#EC4899', ink: '#FFFFFF' },
    { id: 'lime', name: 'Lime', a1: '#B6FF3B', a2: '#3BD16F', ink: '#0A1400' },
    { id: 'red', name: 'Merah neon', a1: '#FF3D6E', a2: '#FF8A3D', ink: '#FFFFFF' },
    { id: 'cover', name: 'Ikut cover', a1: '#888', a2: '#555', ink: '#FFFFFF', dynamic: true },
  ],

  // pratinjau kecil di menu Tema
  preview() {
    return `<div class="tp-pulse">
      <i class="tp-blob a"></i><i class="tp-blob b"></i>
      <div class="tp-cover"></div>
      <div class="tp-wave">${'<i></i>'.repeat(14)}</div>
      <div class="tp-line"></div><div class="tp-line s"></div>
      <div class="tp-pill"><i></i><i></i><i></i></div>
    </div>`;
  },

  // bagian gambar di pemutar penuh: cover besar + gelombang
  playerArt(song) {
    let seed = song.hue + 7;
    const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
    const bars = Array.from({ length: 42 }, (_, i) => {
      const edge = Math.sin((i / 41) * Math.PI);
      const h = 0.18 + edge * (0.35 + rnd() * 0.5);
      return `<i style="--h:${h.toFixed(2)};--d:${(0.7 + rnd() * 0.9).toFixed(2)}s;--l:${(-rnd() * 2).toFixed(2)}s"></i>`;
    }).join('');
    return `<div class="pu-stage">
        <div class="pu-halo"></div>
        ${MM.cover(song, 'pu-cover')}
      </div>
      <div class="pu-wave">${bars}</div>`;
  },

  // riak cahaya saat masuk tema
  onEnter() {
    const r = document.createElement('div');
    r.className = 'pu-ripple';
    document.body.appendChild(r);
    setTimeout(() => r.remove(), 1400);
  },
});
