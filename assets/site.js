// SEN'Diabète : scripts communs aux pages de vente
{
  const $ = id => document.getElementById(id);

  // Téléphone d'essai de la page d'accueil
  if ($('scr')) {
    const T = { menu: "SEN'Diabete\n1. Glycemie\n2. Tension", gly: 'Votre glycemie\nen mg/dL :', ten: 'Votre tension\nEx : 130*80', fin: '' };
    let e = 'menu', v = '';
    const draw = () => {
      $('scr').textContent = T[e];
      if (e !== 'fin') { const b = document.createElement('b'); b.textContent = v + '_'; $('scr').append(b); }
    };
    $('keys').innerHTML = [1, 2, 3, 4, 5, 6, 7, 8, 9, '*', 0, '#'].map(k => `<button type="button" data-k="${k}">${k}</button>`).join('') +
      '<button type="button" class="no" data-k="x">Effacer</button><span></span><button type="button" class="ok" data-k="ok">OK</button>';
    $('keys').onclick = ev => {
      const k = ev.target.dataset.k;
      if (k == null) return;
      if (e === 'fin') { e = 'menu'; v = ''; return draw(); }
      if (k === 'x') v = v.slice(0, -1);
      else if (k !== 'ok') { if (v.length < 7) v += k; }
      else {
        if (e === 'menu') e = v === '1' ? 'gly' : v === '2' ? 'ten' : 'menu';
        else if (e === 'gly') {
          const n = +v;
          if (n >= 20 && n <= 600) { T.fin = `Merci. Glycemie de\n${n} mg/dL enregistree.\n\n(Essai : rien n'est\nenvoye.)`; e = 'fin'; T.gly = 'Votre glycemie\nen mg/dL :'; }
          else T.gly = 'Valeur a verifier.\nEx : 120';
        } else {
          const m = /^(\d{2,3})\*(\d{2,3})$/.exec(v);
          if (m && +m[1] > +m[2]) { T.fin = `Merci. Tension de\n${m[1]}/${m[2]} enregistree.\n\n(Essai : rien n'est\nenvoye.)`; e = 'fin'; T.ten = 'Votre tension\nEx : 130*80'; }
          else T.ten = 'Format a verifier.\nEx : 130*80';
        }
        v = '';
      }
      draw();
    };
    draw();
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
    document.querySelectorAll('.hero2,.khero,form[data-wa]').forEach(x => io.observe(x));
  }

  // Menu : se referme après un choix
  document.querySelectorAll('.menu').forEach(m => m.addEventListener('click', ev => { if (ev.target.closest('a')) m.open = false; }));
}
