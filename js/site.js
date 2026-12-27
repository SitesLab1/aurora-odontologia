// Aurora Odontologia. Textos do pedido ficam aqui em cima.
const MOTIVOS = ['Limpeza', 'Clareamento', 'Aparelho', 'Implante', 'Dor ou cárie', 'Consulta de criança', 'Só quero ver como está'];
const PERIODOS = ['Manhã', 'Tarde', 'Fim do dia', 'Sábado cedo'];
const AVISO = 'Esta clínica é fictícia, então nada foi enviado. Num site de verdade, a mensagem chegaria pronta no WhatsApp da recepção.';
const FUNDO = 'Fica no fundo, onde a escova chega mal. É um dos lugares em que a cárie mais aparece.', MEIO = 'Ajuda a triturar a comida. Vale contar se dói ao morder ou só com gelado.', FRENTE = 'Aparece quando você sorri. Conte se é dor, cor ou formato.';
const DICAS = [FUNDO, FUNDO, MEIO, MEIO, 'É o mais comprido da boca. Sensível ao frio, pode ser a gengiva que desceu.', FRENTE, FRENTE];

const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
const liso = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
document.documentElement.classList.toggle('viva', !calmo);

/* ---------- pedido: a barra do topo, os botões e o formulário falam da mesma coisa ---------- */
const pedido = { dente: '', motivo: '', periodo: '', com: '' }, nome = $('#nome');
function previa() {
  const n = nome.value.trim(), t = [n ? `Oi! Aqui é ${n}.` : 'Oi!', pedido.com ? `Quero marcar uma avaliação com ${pedido.com === 'Helena' ? 'a' : 'o'} ${pedido.com}.` : 'Quero marcar uma avaliação.'];
  if (pedido.motivo) t.push(`Motivo: ${pedido.motivo.toLowerCase()}.`);
  if (pedido.dente) t.push(`O dente que incomoda é o ${pedido.dente}.`);
  if (pedido.periodo) t.push(`Melhor período: ${pedido.periodo.toLowerCase()}.`);
  $('#previa').textContent = t.join(' ');
  for (const g of ['motivo', 'periodo']) { $$(`[data-grupo=${g}] button`).forEach(x => x.setAttribute('aria-pressed', x.textContent === pedido[g])); $(`[data-campo=${g}]`).value = pedido[g]; }
}
nome.addEventListener('input', previa);
for (const [g, l, vazio] of [['motivo', MOTIVOS, 'Escolher'], ['periodo', PERIODOS, 'Escolher']]) {
  const s = $(`[data-campo=${g}]`); s.add(new Option(vazio, '')); s.onchange = () => { pedido[g] = s.value; previa(); };
  for (const t of l) { s.add(new Option(t, t)); const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.onclick = () => { pedido[g] = pedido[g] === t ? '' : t; previa(); }; $(`[data-grupo=${g}]`).append(b); }
}
$$('[data-quer]').forEach(a => a.addEventListener('click', () => { pedido.motivo = a.dataset.quer; previa(); }));
$$('[data-com]').forEach(a => a.addEventListener('click', () => { pedido.com = a.dataset.com; previa(); }));
$$('form').forEach(f => f.addEventListener('submit', e => { e.preventDefault(); if (f.matches('.reserva')) { $('#marcar').scrollIntoView(); nome.focus({ preventScroll: true }); } }));
$('#enviar').onclick = () => $('.aviso').textContent = AVISO;
previa();

/* ---------- tratamentos ---------- */
const paineis = $$('.sanfona li');
const abrePainel = li => paineis.forEach(p => { const s = p === li; p.classList.toggle('on', s); $('button', p).setAttribute('aria-expanded', s); });
paineis.forEach(li => $('button', li).addEventListener('click', () => abrePainel(li)));

/* ---------- arcadas: x, y, largura e altura de cada dente na foto (970 x 780), do fundo para a frente ---------- */
const NOMES = ['segundo molar', 'primeiro molar', 'segundo pré-molar', 'primeiro pré-molar', 'canino', 'incisivo lateral', 'incisivo central'];
const PONTOS = {
  cima: [[111, 633, 152, 146], [138, 498, 154, 160], [163, 377, 134, 106], [199, 277, 132, 116], [240, 178, 116, 124], [312, 114, 110, 120], [414, 84, 126, 128]],
  baixo: [[133, 145, 148, 150], [166, 291, 156, 162], [200, 418, 130, 112], [239, 518, 126, 118], [287, 610, 108, 122], [360, 662, 98, 118], [448, 681, 98, 122]]
};
const EIXO = { cima: 477, baixo: 495 };
function recorte(e, qual, [x, y, w, h], folga) {
  const W = w * folga, H = h * folga;
  e.style.setProperty('--im', `url(../img/arcada-${qual}-dentes.webp)`);
  e.style.setProperty('--bs', 970 / W * 100 + '%');
  e.style.setProperty('--px', (x - W / 2) / (970 - W) * 100 + '%');
  e.style.setProperty('--py', (y - H / 2) / (780 - H) * 100 + '%');
  e.style.setProperty('--ar', `${W}/${H}`);
}
for (const qual of ['cima', 'baixo']) {
  const caixa = $('.arcada.' + qual), l = PONTOS[qual];
  const todos = [...l.map((p, i) => [p, i, 'direito']), ...l.map((p, i) => [[2 * EIXO[qual] - p[0], p[1], p[2], p[3]], i, 'esquerdo']).reverse()];
  for (const [p, i, lado] of todos) {
    const b = document.createElement('button'), frase = `${NOMES[i]} de ${qual === 'cima' ? 'cima' : 'baixo'}, lado ${lado}`;
    b.type = 'button'; b.setAttribute('aria-label', frase); b.setAttribute('aria-pressed', 'false');
    b.style.cssText = `left:${p[0] / 9.7}%;top:${p[1] / 7.8}%;width:${p[2] / 9.7}%;height:${p[3] / 7.8}%`;
    b.style.setProperty('--i', caixa.children.length); recorte(b, qual, p, 1.14);
    b.onclick = () => {
      const liga = pedido.dente !== frase; pedido.dente = liga ? frase : '';
      $$('.arcada button').forEach(x => x.setAttribute('aria-pressed', liga && x === b));
      $('[data-dente]').textContent = liga ? frase[0].toUpperCase() + frase.slice(1) : 'Nenhum dente marcado';
      $('[data-dica]').textContent = liga ? DICAS[i] : 'Os nomes aparecem aqui quando você tocar.';
      const f = $('.foto-dente'); f.hidden = !liga; recorte(f, qual, p, 1.14); previa();
    };
    caixa.append(b);
  }
}


/* ---------- barra ---------- */
const barra = $('.barra'), fixo = $('.fixo'), marcar = $('#marcar');
const rola = () => { barra.classList.toggle('vidro', scrollY > innerHeight * .72); const r = marcar.getBoundingClientRect(); fixo.classList.toggle('vai', scrollY > innerHeight * .7 && (r.top > innerHeight * .8 || r.bottom < 0)); };
addEventListener('scroll', rola, { passive: true }); rola();

/* ---------- menu marca a parte que está na tela ---------- */
const partesNav = $$('nav a').map(a => [a, $(a.getAttribute('href'))]);
const acende = new IntersectionObserver(l => l.forEach(e => { const a = partesNav.find(x => x[1] === e.target)[0]; a.classList.toggle('aqui', e.isIntersecting); }), { rootMargin: '-49% 0px -50% 0px' });
partesNav.forEach(x => acende.observe(x[1]));

/* ---------- luz que segue o mouse nas partes escuras ---------- */
if (!calmo && matchMedia('(hover: hover)').matches) $$('.brilha').forEach(e => e.addEventListener('pointermove', m => { const r = e.getBoundingClientRect(); e.style.setProperty('--mx', m.clientX - r.left + 'px'); e.style.setProperty('--my', m.clientY - r.top + 'px'); }));

if (!calmo) {
  /* a frase sobe palavra por palavra */
  const h1 = $('h1'); h1.setAttribute('aria-label', h1.textContent); h1.innerHTML = h1.textContent.split(' ').map(p => `<span aria-hidden="true"><i>${p}</i></span>`).join(' ');
  $$('i', h1).forEach((e, i) => e.animate([{ transform: 'translateY(110%) rotate(5deg)' }, { transform: 'none' }], { duration: 900, delay: 120 + i * 85, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' }));
  $('.abre-foto').animate([{ transform: 'scale(1.045)' }, { transform: 'none' }], { duration: 1800, easing: 'cubic-bezier(.2,.8,.2,1)' });

  const vista = new IntersectionObserver(l => l.forEach(e => { if (e.isIntersecting) e.target.classList.add('viu'); else if (e.boundingClientRect.top > 0) e.target.classList.remove('viu'); }), { rootMargin: '0px 0px -6%' });
  for (const q of ['.marcar label,.marcar input,.marcar fieldset,.previa', '.duvidas h2,.duvidas details']) $$(q).forEach((e, i) => { e.dataset.sobe = ''; e.style.setProperty('--i', i); });
  $$('[data-sobe],[data-abre],.sanfona,.boca').forEach(e => vista.observe(e));
  paineis.forEach((e, i) => e.style.setProperty('--i', i)); $$('.visita li').forEach((e, i) => e.style.setProperty('--i', i));
  $('.letreiro span').innerHTML = [...'Aurora'].map((l, i) => `<i style="--i:${i}">${l}</i>`).join('');

  const abre = $('.abre'), dentro = $('.dentro'), d = $('.dente'), [raiz, dentina, esmalte] = d.children, cam = $$('.camadas li'), figs = $$('.dupla figure'), ol = $('.visita ol'), let3 = $('.letreiro'), boca = $('.boca'), sala = $('.visita'), rodape = $('footer'), foto = $('.abre-foto'), pe = $('.abre-pe');
  const ceus = Object.fromEntries($$('[data-aurora]').map(e => [e.dataset.aurora, e]));
  let H = innerHeight, f = 0, est = -1, antes = 0, ultima = 0; addEventListener('resize', () => { H = innerHeight; });
  const quadro = t => {
    const dt = Math.min(60, t - antes); antes = t;
    const y = scrollY, larga = innerWidth > 767;
    if (larga && y < H) { foto.style.translate = `0 ${(y * .16).toFixed(1)}px`; pe.style.translate = `0 ${(-y * .1).toFixed(1)}px`; }
    if (Aurora && t - ultima > 32) {
      ultima = t; const s = t / 1000, a = rodape.getBoundingClientRect(), b = dentro.getBoundingClientRect();
      if (larga && y < H) Aurora(ceus.parede, s, 1.35 + .3 * Math.min(1, y / H), .42);
      if (b.top < H && b.bottom > 0) Aurora(ceus.dor, s + 40, .45 + .25 * f, (larga ? .62 : .7) - .12 * f, s * f * .5);
      if (a.top < H) Aurora(ceus.ceu, s + 90, 1.1, .3);
    }
    const r = dentro.getBoundingClientRect();
    if (r.top < H && r.bottom > 0) {
      const alvo = Math.min(1, Math.max(0, -r.top / (r.height - H))); f += (alvo - f) * (1 - Math.exp(-dt / 90));
      const al = d.offsetHeight, a = liso(.02, .3, f), b = liso(.32, .62, f);
      esmalte.style.transform = `translateY(${-a * al * .24}px) rotate(${-a * 5}deg)`; dentina.style.transform = `translateY(${(-a * .02 - b * .0) * al}px)`; raiz.style.transform = `translateY(${(a * .08 + b * .16) * al}px)`;
      const e = f < .3 ? 0 : f < .64 ? 1 : 2; if (e !== est) { est = e; cam.forEach((x, i) => x.classList.toggle('on', i === e)); }
    }
    for (const g of figs) { const q = g.getBoundingClientRect(); if (q.top < H && q.bottom > 0) g.style.setProperty('--y', ((H - q.top) / (H + q.height)).toFixed(3)); }
    const o = ol.getBoundingClientRect(); if (o.top < H * 1.1 && o.bottom > 0) ol.style.setProperty('--anda', liso(H * 1.02, H * .8, o.top).toFixed(3));
    const bo = boca.getBoundingClientRect(); if (bo.top < H * 1.1 && bo.bottom > 0) boca.style.setProperty('--b', liso(H * .95, H * .3, bo.top).toFixed(3));
    const sa = sala.getBoundingClientRect(); if (sa.top < H && sa.bottom > 0) sala.style.setProperty('--y', (sa.top / H).toFixed(3));
    const l = let3.getBoundingClientRect(); if (l.top < H) let3.style.setProperty('--v', liso(H, H * .64, l.top).toFixed(3));
    requestAnimationFrame(quadro);
  };
  requestAnimationFrame(quadro);
} else if (Aurora) requestAnimationFrame(() => $$('[data-aurora]').forEach((e, i) => Aurora(e, 12 + i * 30, .8, [.4, .6, .3][i])));
