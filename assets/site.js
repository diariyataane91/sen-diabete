// SEN'Diabète : scripts communs aux pages de vente
{
  const $ = id => document.getElementById(id);

  // Espace médecin : courbe d'une patiente fictive
  if ($('chart')) {
    const D = {
      g: { u: ' mg/dL', lo: 80, hi: 200, s: [[176, 168, 182, 160, 155, 162, 148, 151, 139, 144, 132, 128, 131, 120]] },
      t: { u: '', lo: 60, hi: 170, s: [[152, 149, 154, 146, 148, 143, 145, 139, 141, 136, 138, 133, 134, 130], [94, 92, 95, 90, 91, 88, 90, 86, 87, 84, 85, 82, 83, 80]] }
    };
    const N = 14, c = $('chart');
    let k = 'g', sel = N - 1;
    const draw = () => {
      const d = D[k], W = c.clientWidth || 600, H = 240, L = 36, B = 212;
      const x = i => L + 8 + i * (W - L - 20) / (N - 1), y = v => B - (v - d.lo) / (d.hi - d.lo) * (B - 14);
      c.setAttribute('viewBox', `0 0 ${W} ${H}`);
      const g = [0, 1, 2, 3].map(i => Math.round((d.lo + i * (d.hi - d.lo) / 3) / 5) * 5);
      c.innerHTML = g.map(v => `<path d="M${L} ${y(v)}H${W}" stroke="#ebe5f1"/><text x="0" y="${y(v) + 5}" font-size="14" fill="#5f5469">${v}</text>`).join('') +
        `<path d="M${x(sel)} 8V${B}" stroke="#b9a5c9"/>` +
        d.s.map((s, n) => `<path d="M${s.map((v, i) => x(i) + ' ' + y(v)).join('L')}" fill="none" stroke="${n ? '#b98ad2' : '#6b2f8c'}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${x(sel)}" cy="${y(s[sel])}" r="6" fill="${n ? '#b98ad2' : '#6b2f8c'}" stroke="#fff" stroke-width="2"/>`).join('') +
        `<text x="${L + 8}" y="236" font-size="14" fill="#5f5469">Il y a 13 jours</text><text x="${W - 4}" y="236" font-size="14" text-anchor="end" fill="#5f5469">Aujourd'hui</text>`;
      $('val').textContent = d.s.map(s => s[sel]).join('/') + d.u;
      const j = N - 1 - sel;
      $('day').textContent = j === 0 ? "Aujourd'hui" : j === 1 ? 'Hier' : `Il y a ${j} jours`;
    };
    const pick = ev => { const r = c.getBoundingClientRect(); sel = Math.max(0, Math.min(N - 1, Math.round((ev.clientX - r.left - 44) / ((r.width - 56) / (N - 1))))); draw(); };
    c.addEventListener('pointermove', pick); c.addEventListener('pointerdown', pick);
    c.addEventListener('pointerleave', () => { sel = N - 1; draw(); });
    document.querySelectorAll('[data-c]').forEach(b => b.addEventListener('click', () => {
      k = b.dataset.c; document.querySelectorAll('[data-c]').forEach(o => o.setAttribute('aria-pressed', o === b)); draw();
    }));
    addEventListener('resize', draw); draw();
  }

  // Formulaires : la demande s'ouvre, déjà écrite, dans WhatsApp ou par email
  document.querySelectorAll('form[data-wa]').forEach(f => {
    const text = () => [f.dataset.intro, ...[...f.querySelectorAll('[data-l]')].map(i => `${i.dataset.l} : ${i.value.trim()}`)].join('\n');
    const msg = f.querySelector('.form-msg');
    f.addEventListener('input', () => {
      msg.textContent = '';
      f.querySelector('.mail').href = `mailto:contact@sen-diabete.com?subject=${encodeURIComponent(f.dataset.subject)}&body=${encodeURIComponent(text())}`;
    });
    f.addEventListener('submit', ev => {
      ev.preventDefault();
      const bad = f.querySelector(':invalid');
      if (bad) { msg.textContent = bad.type === 'checkbox' ? 'Cochez la case pour que nous puissions vous recontacter.' : `Il manque : ${bad.dataset.l.toLowerCase()}.`; bad.focus(); return; }
      const a = document.createElement('a');
      a.href = `https://wa.me/${f.dataset.wa}?text=${encodeURIComponent(text())}`;
      a.target = '_blank'; a.rel = 'noopener';
      a.click();
      msg.textContent = "WhatsApp s'ouvre avec votre demande : appuyez sur Envoyer pour la transmettre.";
    });
  });

  // Bouton fixe sur téléphone : visible entre le haut de page et le formulaire
  const s = document.querySelector('.stick');
  if (s) {
    const seen = new Set();
    const io = new IntersectionObserver(es => { es.forEach(x => x.isIntersecting ? seen.add(x.target) : seen.delete(x.target)); s.classList.toggle('on', !seen.size); });
    document.querySelectorAll('main > section:first-child,form[data-wa]').forEach(x => io.observe(x));
  }

  // Vidéo démo : elle se lance quand elle apparaît, sauf si la personne préfère moins d'animations
  document.querySelectorAll('.vid').forEach(v => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || (navigator.connection && navigator.connection.saveData)) return;
    let auto = false;
    new IntersectionObserver(([x]) => {
      if (x.isIntersecting) { if (!v.ended && (!v.currentTime || auto)) v.play().then(() => { auto = false; }, () => {}); }
      else if (!v.paused) { v.pause(); auto = true; }
    }, { threshold: .5 }).observe(v);
  });

  // Menu : se referme après un choix
  document.querySelectorAll('.menu').forEach(m => m.addEventListener('click', ev => { if (ev.target.closest('a')) m.open = false; }));
}
