/* =========================================================
   Natal que Vende — tudo o que mexe na página.
   Troque só o bloco CONFIG abaixo para pôr seus dados.
   ========================================================= */

const CONFIG = {
  // Link do checkout (Hotmart, Kiwify, Eduzz, Mercado Pago...). Vazio = os botões levam à seção da oferta.
  checkout: '',
  // Preço de venda, preço "de" (riscado, opcional) e parcelamento (opcional).
  preco: 'R$ 24,99',
  precoDe: 'De R$ 247,00',
  parcelas: '',       // ex.: 'ou 5x de R$ 8,40'
  // Garantia da plataforma. Ex.: '7 dias de garantia'
  garantia: '7 dias de garantia',
  // Contato (link de WhatsApp, Instagram ou e-mail). Vazio = os links de contato somem.
  contato: '',
};

const raiz = document.documentElement;
const menosMovimento = matchMedia('(prefers-reduced-motion: reduce)').matches;
const celular = () => innerWidth <= 760;
const limita = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = {
  entra: t => 1 - Math.pow(1 - t, 3.2),
  troca: t => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
};

/* ---------- dados da oferta ---------- */
(function aplicaConfig() {
  const marcar = (sel, valor, padrao) => document.querySelectorAll(sel).forEach(el => {
    if (valor) el.textContent = valor;
    else if (padrao === null) el.remove();
  });
  if (CONFIG.checkout) document.querySelectorAll('[data-checkout]').forEach(a => { a.href = CONFIG.checkout; });
  marcar('[data-preco]', CONFIG.preco);
  marcar('[data-preco-de]', CONFIG.precoDe, CONFIG.preco ? null : undefined);
  marcar('[data-parcelas]', CONFIG.parcelas, CONFIG.preco ? null : undefined);
  if (CONFIG.garantia) {
    document.querySelectorAll('[data-garantia-curta]').forEach(el => { el.textContent = CONFIG.garantia; });
    document.querySelectorAll('[data-garantia]').forEach(el => {
      el.textContent = `Você tem ${CONFIG.garantia}. Se não gostar, pede o reembolso pela própria plataforma de compra, sem precisar explicar.`;
    });
  }
  document.querySelectorAll('[data-contato]').forEach(a => {
    if (CONFIG.contato) { a.href = CONFIG.contato; a.target = '_blank'; a.rel = 'noopener'; }
    else a.remove();
  });
})();

/* ---------- a página assenta depois de dois quadros ---------- */
requestAnimationFrame(() => requestAnimationFrame(() => raiz.classList.add('assentou')));

/* ---------- névoa: uma cópia desfocada por cima de cada foto ---------- */
document.querySelectorAll('.foto').forEach(foto => {
  const img = foto.querySelector(':scope > img');
  if (!img || menosMovimento) return;
  const src = img.getAttribute('src').replace(/(-800)?\.webp$/, '-nevoa.webp');
  const n = document.createElement('span');
  n.className = 'nevoa';
  n.setAttribute('aria-hidden', 'true');
  n.style.setProperty("--n", `url("${new URL(src, location.href).href}")`);
  img.after(n);
});

/* ---------- títulos palavra por palavra ---------- */
document.querySelectorAll('[data-palavras]').forEach(bloco => {
  let i = 0;
  const parte = no => {
    [...no.childNodes].forEach(filho => {
      if (filho.nodeType === 3) {
        const pedacos = filho.textContent.split(/(\s+)/);
        const frag = document.createDocumentFragment();
        pedacos.forEach(p => {
          if (!p) return;
          if (/^\s+$/.test(p)) { frag.append(' '); return; }
          const s = document.createElement('span');
          s.className = 'p';
          s.style.setProperty('--i', i++);
          s.textContent = p;
          frag.append(s);
        });
        filho.replaceWith(frag);
      } else if (filho.classList && filho.classList.contains('pilula')) {
        filho.style.setProperty('--i', i++);
      } else if (filho.nodeType === 1) {
        parte(filho);
      }
    });
  };
  parte(bloco);
});

/* ---------- escada entre irmãos que chegam juntos ---------- */
const grupos = new Map();
document.querySelectorAll('[data-entra]').forEach(el => {
  const pai = el.parentElement;
  const n = grupos.get(pai) || 0;
  el.style.setProperty('--atraso', `${n * 0.08}s`);
  grupos.set(pai, n + 1);
});

/* ---------- entradas por marco (88% da tela) ---------- */
const observa = new IntersectionObserver(entradas => {
  entradas.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('visto');
    observa.unobserve(e.target);
  });
}, { rootMargin: '0px 0px -12% 0px' });
document.querySelectorAll('.foto, [data-entra], [data-palavras]').forEach(el => {
  if (el.closest('.hero')) return;
  observa.observe(el);
});

/* ---------- abertura do hero ---------- */
const hero = document.querySelector('[data-hero]');
const heroImg = hero.querySelector('img');
document.querySelectorAll('[data-abre]').forEach((el, i) => el.style.setProperty('--atraso', `${0.45 + i * 0.08}s`));
const abrir = () => {
  if (hero.classList.contains('abriu')) return;
  hero.classList.add('abriu');
  setTimeout(() => hero.classList.add('assentado'), 2600);
};
Promise.race([
  Promise.all([
    heroImg.decode ? heroImg.decode().catch(() => {}) : Promise.resolve(),
    document.fonts ? document.fonts.load('400 100px Shrikhand').catch(() => {}) : Promise.resolve(),
  ]),
  new Promise(r => setTimeout(r, 2500)),
]).then(() => requestAnimationFrame(abrir));

/* ---------- letras fogem do cursor, foto acompanha ---------- */
const metades = [...hero.querySelectorAll('[data-metade]')];
const heroFoto = hero.querySelector('[data-hero-foto]');
const mouse = { x: 0, y: 0, ax: 0, ay: 0 };
if (matchMedia('(hover: hover) and (pointer: fine)').matches && !menosMovimento) {
  hero.addEventListener('pointermove', e => {
    const r = hero.getBoundingClientRect();
    mouse.x = (e.clientX - r.left) / r.width - 0.5;
    mouse.y = (e.clientY - r.top) / r.height - 0.5;
  });
  hero.addEventListener('pointerleave', () => { mouse.x = 0; mouse.y = 0; });
}

/* ---------- topo: some descendo, volta em cápsula subindo ---------- */
const topo = document.querySelector('[data-topo]');
let ultimoY = scrollY;
const atualizaTopo = y => {
  if (document.body.classList.contains('menu-aberto')) return;
  if (y < 60) { topo.classList.remove('escondido', 'capsula'); }
  else if (y > ultimoY + 4) { topo.classList.add('escondido'); }
  else if (y < ultimoY - 4) { topo.classList.remove('escondido'); topo.classList.add('capsula'); }
  ultimoY = y;
};
const linksTopo = [...topo.querySelectorAll('[data-secao]')];
const secoes = linksTopo.map(a => document.getElementById(a.dataset.secao)).filter(Boolean);
const ativos = new IntersectionObserver(entradas => {
  entradas.forEach(e => {
    if (e.isIntersecting) linksTopo.forEach(a => a.classList.toggle('ativo', a.dataset.secao === e.target.id));
  });
}, { rootMargin: '-45% 0px -50% 0px' });
secoes.forEach(s => ativos.observe(s));

/* ---------- presos à rolagem: só imagem e letra de fundo ---------- */
const fundoManifesto = document.querySelector('[data-desliza]');
const fila = document.querySelector('[data-fila]');
const trilho = document.querySelector('[data-trilho]');
const fecho = document.querySelector('.fecho');
const ladosFecho = [...document.querySelectorAll('[data-lado]')];
const mockup = document.querySelector('[data-sobe]');

function quadro() {
  const vh = innerHeight;
  const y = scrollY;
  atualizaTopo(y);

  // hero: o nome afunda enquanto o hero sai; mouse com embalo
  mouse.ax += (mouse.x - mouse.ax) * 0.08;
  mouse.ay += (mouse.y - mouse.ay) * 0.08;
  const saida = limita(y / (hero.offsetHeight || vh));
  if (!menosMovimento) {
    metades.forEach((m, i) => {
      m.style.setProperty('--afunda', `${saida * 140}px`);
      m.style.translate = `${-mouse.ax * 26}px ${-mouse.ay * 18}px`;
    });
    heroFoto.style.transform = `translate3d(${mouse.ax * 14}px, ${mouse.ay * 10 + saida * 70}px, 0)`;
  }

  if (!menosMovimento) {
    // "ceia de natal" desliza atrás do manifesto
    if (fundoManifesto) {
      const r = fundoManifesto.parentElement.getBoundingClientRect();
      const p = (vh - r.top) / (vh + r.height);
      fundoManifesto.style.transform = `translate3d(${(0.15 - p) * 60}vw, 0, 0)`;
    }
    // a fila anda de lado
    if (fila && !celular()) {
      const r = fila.getBoundingClientRect();
      const p = limita((vh - r.top) / (vh + r.height));
      const distancia = trilho.scrollWidth - fila.clientWidth;
      trilho.style.transform = `translate3d(${-p * distancia}px, 0, 0)`;
    }
    // as metades do nome chegam dos lados no fecho
    if (fecho) {
      const r = fecho.getBoundingClientRect();
      const p = ease.entra(limita((vh - r.top) / (vh * 0.85)));
      ladosFecho.forEach(s => { s.style.transform = `translate3d(0, ${(1 - p) * 35}%, 0) scale(${0.86 + p * 0.14})`; s.style.opacity = 0.25 + p * 0.75; });
      if (mockup) mockup.style.transform = `translate3d(0, ${(1 - p) * 90}px, 0)`;
    }
  }
  requestAnimationFrame(quadro);
}
requestAnimationFrame(quadro);

/* ---------- âncoras rolam com a curva da casa ---------- */
let rolagem = null;
function rolaPara(alvoY) {
  if (menosMovimento) { scrollTo(0, alvoY); return; }
  cancelAnimationFrame(rolagem);
  const inicio = scrollY;
  const dist = alvoY - inicio;
  const dur = limita(Math.abs(dist) / 2600, 0.7, 1.4) * 1000;
  const t0 = performance.now();
  const passo = agora => {
    const t = limita((agora - t0) / dur);
    scrollTo(0, inicio + dist * ease.troca(t));
    if (t < 1) rolagem = requestAnimationFrame(passo);
  };
  rolagem = requestAnimationFrame(passo);
}
['wheel', 'touchstart', 'keydown'].forEach(ev => addEventListener(ev, () => cancelAnimationFrame(rolagem), { passive: true }));
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]');
  if (!a) return;
  const id = a.getAttribute('href').slice(1);
  const alvo = id ? document.getElementById(id) : null;
  if (!alvo) return;
  e.preventDefault();
  fechaMenu();
  const y = id === 'inicio' ? 0 : alvo.getBoundingClientRect().top + scrollY - (id === 'oferta' ? 20 : 70);
  rolaPara(y);
  history.replaceState(null, '', `#${id}`);
  alvo.setAttribute('tabindex', '-1');
  alvo.focus({ preventScroll: true });
});

/* ---------- abas dos capítulos ---------- */
const abas = [...document.querySelectorAll('[role="tab"]')];
function escolhe(aba, foco) {
  abas.forEach(a => {
    const sim = a === aba;
    a.setAttribute('aria-selected', sim);
    a.tabIndex = sim ? 0 : -1;
    const lista = document.getElementById(a.getAttribute('aria-controls'));
    if (sim && lista.hidden) {
      lista.hidden = false;
      lista.classList.remove('troca'); void lista.offsetWidth; lista.classList.add('troca');
    } else if (!sim) lista.hidden = true;
  });
  if (foco) aba.focus();
}
abas.forEach((aba, i) => {
  aba.addEventListener('click', () => escolhe(aba));
  aba.addEventListener('keydown', e => {
    const mapa = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: abas.length - 1 };
    if (!(e.key in mapa)) return;
    e.preventDefault();
    escolhe(abas[(mapa[e.key] + abas.length) % abas.length], true);
  });
});

/* ---------- sanfona das dúvidas ---------- */
const itens = [...document.querySelectorAll('.sanfona__item')];
itens.forEach(item => {
  const botao = item.querySelector('button');
  botao.addEventListener('click', () => {
    const abrir = !item.classList.contains('aberto');
    itens.forEach(o => { o.classList.remove('aberto'); o.querySelector('button').setAttribute('aria-expanded', 'false'); });
    if (abrir) { item.classList.add('aberto'); botao.setAttribute('aria-expanded', 'true'); }
  });
});

/* ---------- menu do celular ---------- */
const menu = document.querySelector('[data-menu]');
const menuBotao = document.querySelector('[data-menu-botao]');
function abreMenu() {
  menu.hidden = false;
  document.body.classList.add('menu-aberto');
  topo.classList.remove('escondido');
  menuBotao.setAttribute('aria-expanded', 'true');
  menuBotao.setAttribute('aria-label', 'Fechar menu');
  requestAnimationFrame(() => requestAnimationFrame(() => menu.classList.add('aberto')));
}
function fechaMenu() {
  if (menu.hidden) return;
  menu.classList.remove('aberto');
  document.body.classList.remove('menu-aberto');
  menuBotao.setAttribute('aria-expanded', 'false');
  menuBotao.setAttribute('aria-label', 'Abrir menu');
  setTimeout(() => { if (!menu.classList.contains('aberto')) menu.hidden = true; }, 500);
}
menuBotao.addEventListener('click', () => (menu.hidden ? abreMenu() : fechaMenu()));
addEventListener('keydown', e => { if (e.key === 'Escape') fechaMenu(); });

/* ---------- resposta ao toque ---------- */
document.addEventListener('touchstart', e => {
  const b = e.target.closest('.botao');
  if (!b) return;
  b.classList.add('toque');
  setTimeout(() => b.classList.remove('toque'), 450);
}, { passive: true });
