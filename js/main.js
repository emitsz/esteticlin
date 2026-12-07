/* =========================================================
   Nácar Estética | js/main.js
   Sem build e sem módulos: abre direto do arquivo.
   ========================================================= */

/* ---------- CONFIG: troque aqui ---------- */
var CONFIG = {
  whatsapp: '5500000000000', // TROCAR: DDI + DDD + número, só dígitos
  nome: 'Nácar',
  // 0 = domingo ... 6 = sábado. null = fechado.
  horarios: {
    0: null,
    1: ['09:00', '19:30'],
    2: ['09:00', '19:30'],
    3: ['09:00', '19:30'],
    4: ['09:00', '19:30'],
    5: ['09:00', '19:30'],
    6: ['08:30', '13:00']
  },
  // Guia de tratamento: a chave é o value do radio "incomodo".
  // passos[tempo] = etapas sugeridas para cada tempo de recuperação aceito (zero, pouco, pausa).
  guia: {
    linhas: {
      titulo: 'Suavizar linhas de expressão',
      txt: 'Linhas que aparecem com o movimento costumam responder bem à toxina botulínica. As que ficam marcadas em repouso pedem estímulo de colágeno junto.',
      passos: {
        zero: ['Avaliação com análise de movimento', 'Toxina botulínica em dose ajustada', 'Retorno para conferir e ajustar'],
        pouco: ['Avaliação com análise de movimento', 'Toxina botulínica', 'Bioestimulador nas linhas marcadas'],
        pausa: ['Avaliação com análise de movimento', 'Toxina botulínica', 'Laser fracionado para textura']
      }
    },
    flacidez: {
      titulo: 'Devolver firmeza aos poucos',
      txt: 'Firmeza é trabalho de colágeno, e colágeno leva tempo. O caminho costuma combinar estímulo por dentro com tecnologia por fora.',
      passos: {
        zero: ['Avaliação de firmeza e espessura da pele', 'Radiofrequência em sessões', 'Cuidados em casa com retinoide'],
        pouco: ['Avaliação de firmeza e espessura da pele', 'Bioestimulador de colágeno', 'Radiofrequência de manutenção'],
        pausa: ['Avaliação de firmeza e espessura da pele', 'Bioestimulador de colágeno', 'Ultrassom microfocado, se indicado']
      }
    },
    manchas: {
      titulo: 'Clarear e uniformizar o tom',
      txt: 'Antes de qualquer tecnologia, a gente descobre o tipo de mancha. Fotoproteção diária faz parte do tratamento, não é detalhe.',
      passos: {
        zero: ['Avaliação com luz de Wood', 'Peeling superficial e clareadores em casa', 'Fotoproteção diária orientada'],
        pouco: ['Avaliação com luz de Wood', 'Luz pulsada em sessões', 'Clareadores e fotoproteção em casa'],
        pausa: ['Avaliação com luz de Wood', 'Laser para manchas', 'Manutenção com peeling e fotoproteção']
      }
    },
    poros: {
      titulo: 'Equilibrar oleosidade e textura',
      txt: 'Pele oleosa ou com acne precisa de constância mais do que de força. Começa limpando e regulando, depois trata textura.',
      passos: {
        zero: ['Avaliação do tipo de pele', 'Limpeza de pele profunda', 'Rotina em casa ajustada à oleosidade'],
        pouco: ['Avaliação do tipo de pele', 'Limpeza de pele e peeling químico', 'Rotina em casa com ativos'],
        pausa: ['Avaliação do tipo de pele', 'Limpeza de pele', 'Laser fracionado para poros e marcas']
      }
    },
    contorno: {
      titulo: 'Redesenhar contorno com sutileza',
      txt: 'Volume é questão de proporção. A proposta é repor o que se perdeu, sem exagero e sem mudar quem você é.',
      passos: {
        zero: ['Avaliação de proporções com fotos', 'Ácido hialurônico em pontos de sustentação', 'Retorno para conferir'],
        pouco: ['Avaliação de proporções com fotos', 'Ácido hialurônico em etapas', 'Bioestimulador para sustentar'],
        pausa: ['Avaliação de proporções com fotos', 'Ácido hialurônico em etapas', 'Bioestimulador e tecnologia de firmeza']
      }
    },
    corpo: {
      titulo: 'Firmeza e contorno do corpo',
      txt: 'No corpo, o resultado depende muito da rotina fora da clínica. O protocolo é montado junto com você, com metas realistas.',
      passos: {
        zero: ['Avaliação corporal com medidas', 'Radiofrequência e drenagem', 'Orientação de rotina e hidratação'],
        pouco: ['Avaliação corporal com medidas', 'Radiofrequência e drenagem', 'Bioestimulador corporal, se indicado'],
        pausa: ['Avaliação corporal com medidas', 'Bioestimulador corporal', 'Radiofrequência de manutenção']
      }
    }
  },
  rotulos: {
    linhas: 'linhas de expressão', flacidez: 'pele menos firme', manchas: 'manchas e tom irregular',
    poros: 'poros, oleosidade ou acne', contorno: 'contorno e volume', corpo: 'celulite ou gordura localizada',
    rosto: 'rosto inteiro', olhos: 'olhos e testa', boca: 'boca e mandíbula', pescoco: 'pescoço e colo', maos: 'mãos',
    zero: 'voltar à rotina no mesmo dia', pouco: 'alguns dias de vermelhidão ou inchaço', pausa: 'uma pausa maior, se fizer sentido',
    zeroCurto: 'no mesmo dia', poucoCurto: 'alguns dias', pausaCurto: 'pausa maior',
    // pedaços da mensagem do WhatsApp
    naArea: { rosto: 'no rosto inteiro', olhos: 'nos olhos e testa', boca: 'na boca e mandíbula', pescoco: 'no pescoço e colo', maos: 'nas mãos', corpo: 'no corpo' },
    naMsg: { zero: 'prefiro voltar à rotina no mesmo dia', pouco: 'aceito alguns dias de vermelhidão ou inchaço', pausa: 'aceito uma pausa maior, se fizer sentido' }
  }
};

(function () {
  'use strict';

  var doc = document.documentElement;
  var calmo = doc.classList.contains('calmo');
  var temGSAP = typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  function linkWA(msg) { return 'https://wa.me/' + CONFIG.whatsapp + '?text=' + encodeURIComponent(msg); }

  /* ---------- Links de WhatsApp ---------- */
  $$('[data-wa]').forEach(function (a) { a.href = linkWA(a.getAttribute('data-msg') || 'Olá, ' + CONFIG.nome + '!'); });

  /* ---------- Horários: hoje e aberto agora ---------- */
  (function () {
    var agora = new Date(), dia = agora.getDay();
    $$('[data-horas] li').forEach(function (li) {
      if (li.getAttribute('data-dias').split(',').indexOf(String(dia)) > -1) li.classList.add('hoje');
    });
    var selo = $('[data-aberto]');
    if (!selo) return;
    var min = agora.getHours() * 60 + agora.getMinutes();
    function m(h) { var p = h.split(':'); return +p[0] * 60 + +p[1]; }
    function fmt(h) { var p = h.split(':'); return +p[0] + 'h' + (p[1] !== '00' ? p[1] : ''); }
    var hoje = CONFIG.horarios[dia], txt;
    if (hoje && min >= m(hoje[0]) && min < m(hoje[1])) {
      txt = 'Aberto agora, até ' + fmt(hoje[1]) + '.';
    } else {
      var nomes = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
      for (var i = 0; i < 8; i++) {
        var d = (dia + i) % 7, h = CONFIG.horarios[d];
        if (!h) continue;
        if (i === 0 && min >= m(h[0])) continue;
        txt = 'Fechado agora. Abre ' + (i === 0 ? 'hoje' : i === 1 ? 'amanhã' : nomes[d]) + ' às ' + fmt(h[0]) + '.';
        break;
      }
    }
    if (txt) { selo.textContent = txt; selo.hidden = false; }
  })();

  /* ---------- Menu do celular ---------- */
  (function () {
    var botao = $('[data-abre-menu]'), menu = $('#menu'), main = $('#conteudo');
    if (!botao || !menu) return;
    function fechar() {
      menu.classList.remove('aberto'); doc.classList.remove('menu-aberto');
      botao.setAttribute('aria-expanded', 'false'); $('.topo__menu-txt', botao).textContent = 'Menu';
      main.inert = false;
      if (window.lenis) window.lenis.start();
      setTimeout(function () { if (!menu.classList.contains('aberto')) menu.hidden = true; }, 800);
    }
    function abrir() {
      menu.hidden = false;
      requestAnimationFrame(function () { requestAnimationFrame(function () { menu.classList.add('aberto'); }); });
      doc.classList.add('menu-aberto'); botao.setAttribute('aria-expanded', 'true');
      $('.topo__menu-txt', botao).textContent = 'Fechar';
      main.inert = true;
      if (window.lenis) window.lenis.stop();
    }
    botao.addEventListener('click', function () { menu.classList.contains('aberto') ? fechar() : abrir(); });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', fechar); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && menu.classList.contains('aberto')) { fechar(); botao.focus(); } });
  })();

  /* ---------- Guia de tratamento ---------- */
  (function () {
    var form = $('[data-guia]');
    if (!form) return;
    var etapas = $$('.quiz__etapa', form), chips = $$('.quiz__passos li', form);
    var btV = $('[data-voltar]', form), btA = $('[data-avancar]', form), conta = $('[data-passo-txt]', form);
    var rT = $('[data-r-titulo]'), rTxt = $('[data-r-txt]'), rP = $('[data-r-passos]'), rArea = $('[data-r-area]'), rTempo = $('[data-r-tempo]');
    var rMsg = $('[data-r-msg]'), rEnv = $('[data-r-enviar]'), rRef = $('[data-refazer]');
    var nomes = ['incomodo', 'area', 'tempo'];
    var atual = 0;

    function val(n) { var e = form.querySelector('input[name="' + n + '"]:checked'); return e ? e.value : ''; }
    function ir(i) {
      atual = Math.max(0, Math.min(etapas.length - 1, i));
      etapas.forEach(function (e, k) { e.classList.toggle('ativa', k === atual); });
      chips.forEach(function (c, k) { c.classList.toggle('ativo', k === atual); c.classList.toggle('feito', k < atual); });
      conta.textContent = 'Pergunta ' + (atual + 1) + ' de ' + etapas.length;
      btV.disabled = atual === 0;
      var ultima = atual === etapas.length - 1;
      btA.disabled = !val(nomes[atual]) || ultima;
      btA.hidden = ultima;
    }
    function montar() {
      var inc = val('incomodo'), area = val('area'), tempo = val('tempo');
      var g = CONFIG.guia[inc], R = CONFIG.rotulos;
      if (!g) return;
      var lista = g.passos[tempo || 'zero'];
      rT.textContent = g.titulo;
      var nota = g.txt;
      if (inc === 'corpo' && area && area !== 'corpo') nota += ' Como a área escolhida não é o corpo, a avaliação confere o que faz mais sentido.';
      if (inc !== 'corpo' && area === 'corpo') nota += ' No corpo, algumas técnicas mudam: a avaliação ajusta o caminho.';
      rTxt.textContent = nota;
      rP.innerHTML = '';
      lista.forEach(function (p) { var li = document.createElement('li'); li.textContent = p; rP.appendChild(li); });
      rArea.textContent = area ? R[area] : 'a escolher';
      rTempo.textContent = tempo ? R[tempo + 'Curto'] : 'a escolher';
      var completo = inc && area && tempo;
      var nome = (form.nome.value || '').trim(), per = form.periodo.value;
      var msg = 'Olá, Nácar! ' + (nome ? 'Sou ' + nome + '. ' : '') + 'Fiz o guia do site: o que mais me incomoda é ' + R[inc] +
        (area ? ', ' + R.naArea[area] : '') + (tempo ? ', e ' + R.naMsg[tempo] : '') + '. ' +
        'O guia sugeriu: ' + g.titulo.toLowerCase() + '. Quero agendar uma avaliação' + (per ? ', de preferência ' + per : '') + '.';
      rMsg.textContent = msg;
      rEnv.href = linkWA(msg);
      rEnv.setAttribute('aria-disabled', completo ? 'false' : 'true');
      rRef.hidden = !completo;
    }
    form.addEventListener('change', function (e) {
      montar();
      var n = e.target.name;
      if (n === nomes[atual]) {
        btA.disabled = atual === etapas.length - 1;
        // avança sozinho nas duas primeiras perguntas
        if (atual < etapas.length - 1) setTimeout(function () { ir(atual + 1); var r = etapas[atual].querySelector('input'); if (r && document.activeElement && document.activeElement.type === 'radio') r.focus({ preventScroll: true }); }, 320);
      }
    });
    form.addEventListener('input', function (e) { if (e.target.name === 'nome') montar(); });
    btV.addEventListener('click', function () { ir(atual - 1); });
    btA.addEventListener('click', function () { ir(atual + 1); });
    rRef.addEventListener('click', function () {
      form.reset(); ir(0);
      rT.textContent = 'Responda as perguntas'; rTxt.textContent = 'O caminho aparece aqui, montado com as suas respostas.';
      rP.innerHTML = ''; rArea.textContent = 'a escolher'; rTempo.textContent = 'a escolher';
      rMsg.textContent = 'Olá, Nácar! Quero agendar uma avaliação.'; rEnv.setAttribute('aria-disabled', 'true'); rRef.hidden = true;
      var p = form.querySelector('input'); if (p) p.focus();
    });
    rEnv.addEventListener('click', function (e) { if (rEnv.getAttribute('aria-disabled') === 'true') e.preventDefault(); });
    ir(0);
  })();

  /* ---------- Depoimentos ---------- */
  (function () {
    var vozes = $$('[data-vozes] .voz'), n = $('[data-voz-n]');
    if (!vozes.length) return;
    var i = 0;
    function mostrar(k) {
      i = (k + vozes.length) % vozes.length;
      vozes.forEach(function (v, j) { v.classList.toggle('ativa', j === i); v.setAttribute('aria-hidden', j === i ? 'false' : 'true'); });
      n.textContent = i + 1;
      if (temGSAP && !calmo) {
        var p = $('blockquote p', vozes[i]);
        gsap.fromTo(p, { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: 1.1, ease: 'power3.out' });
      }
    }
    $('[data-voz-ant]').addEventListener('click', function () { mostrar(i - 1); });
    $('[data-voz-prox]').addEventListener('click', function () { mostrar(i + 1); });
    vozes.forEach(function (v, j) { v.setAttribute('aria-hidden', j === 0 ? 'false' : 'true'); });
  })();

  /* ---------- Topo: tema claro/escuro e some ao descer ---------- */
  var topo = $('[data-topo]');
  var ultimoY = 0;
  function estadoTopo(y) {
    topo.classList.toggle('com-fundo', y > 40);
    if (!doc.classList.contains('menu-aberto')) topo.classList.toggle('some', y > ultimoY && y > 500);
    ultimoY = y;
    // tema: a seção que está sob o topo manda na cor
    var alvo = null;
    var secoes = $$('[data-tema]'), linha = 40;
    for (var k = 0; k < secoes.length; k++) {
      var r = secoes[k].getBoundingClientRect();
      if (r.top <= linha && r.bottom > linha) { alvo = secoes[k]; break; }
    }
    var claro = alvo ? alvo.getAttribute('data-tema') === 'claro' : false;
    // no topo da página, a onda nácar cobre o hero no fim da rolagem
    if (alvo && alvo.hasAttribute('data-hero') && window.NACAR_rolagem > .82) claro = true;
    topo.classList.toggle('claro', claro);
  }

  if (!temGSAP || calmo) {
    // sem animação: só o comportamento do topo
    var ticking = false;
    window.addEventListener('scroll', function () {
      if (ticking) return; ticking = true;
      requestAnimationFrame(function () { estadoTopo(window.scrollY); ticking = false; });
    }, { passive: true });
    estadoTopo(window.scrollY);
    return;
  }

  /* =========================================================
     Movimento (GSAP + ScrollTrigger + SplitText + Lenis)
     ========================================================= */
  gsap.registerPlugin(ScrollTrigger);
  if (window.SplitText) gsap.registerPlugin(SplitText);
  doc.classList.add('anim');

  var lenis = null;
  if (window.Lenis) {
    lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
    window.lenis = lenis;
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
    $$('a[href^="#"]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        var id = a.getAttribute('href');
        if (id.length < 2) return;
        var alvo = $(id);
        if (!alvo) return;
        e.preventDefault();
        lenis.scrollTo(alvo, { offset: id === '#inicio' ? 0 : -70, duration: 1.5 });
        if (id !== '#inicio' && alvo.tabIndex < 0) alvo.setAttribute('tabindex', '-1');
        setTimeout(function () { alvo.focus({ preventScroll: true }); }, 1000);
      });
    });
  }

  ScrollTrigger.create({ start: 0, end: 'max', onUpdate: function (s) { estadoTopo(s.scroll()); } });

  function movimento() {
    function linhas(el) {
      if (!window.SplitText) return null;
      return SplitText.create(el, { type: 'lines', mask: 'lines', linesClass: 'linha' });
    }

    /* ---------- Topo: entrada ---------- */
    var tl = gsap.timeline({ defaults: { ease: 'expo.out' }, onComplete: function () { doc.classList.add('pronto'); } });
    tl.from('.hero__p', { yPercent: 112, duration: 1.4, stagger: .12 }, .1)
      .from('.hero__onde', { opacity: 0, x: -20, duration: .9 }, .4)
      .from('.hero__pe > *', { y: 26, duration: 1, stagger: .1 }, .55);
    tl.call(function () { window.NACAR_hero = true; window.dispatchEvent(new Event('nacar:hero')); }, null, 1.5);

    /* ---------- Topo: rolagem. A pérola vira gota, cai e abre a próxima seção em onda ---------- */
    (function () {
      var hero = $('[data-hero]'), fixo = $('.hero__fixo'), onda = $('.hero__onda');
      var coberto = false;
      ScrollTrigger.create({
        trigger: hero, start: 'top top', end: '+=130%', pin: fixo, scrub: true,
        onUpdate: function (s) {
          window.NACAR_rolagem = s.progress;
          var c = s.progress > .97;
          if (c !== coberto) { coberto = c; window.dispatchEvent(new CustomEvent('nacar:coberto', { detail: c })); }
        }
      });
      var t = gsap.timeline({ scrollTrigger: { trigger: hero, start: 'top top', end: '+=130%', scrub: .6 } });
      t.to('.hero__pe', { y: -60, opacity: 0, ease: 'none', duration: .3 }, 0)
        .to('.hero__onde', { opacity: 0, duration: .2 }, 0)
        .to('.hero__palco', { yPercent: -6, ease: 'none', duration: .6 }, .1)
        .fromTo(onda, { clipPath: 'circle(0% at 50% 108%)' }, { clipPath: 'circle(142% at 50% 108%)', ease: 'power2.in', duration: .48 }, .52);
    })();

    /* ---------- Manifesto: palavras acendem com a rolagem ---------- */
    (function () {
      var el = $('[data-palavras]');
      if (!el || !window.SplitText) return;
      var s = SplitText.create(el, { type: 'words', wordsClass: 'pal', aria: 'none' });
      gsap.fromTo(s.words, { color: '#74847F' }, {
        color: '#0C1A1A', stagger: .08, ease: 'none',
        scrollTrigger: { trigger: el, start: 'top 78%', end: 'bottom 45%', scrub: true }
      });
      gsap.from('.manifesto__assina', { opacity: 0, y: 30, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: '.manifesto__assina', start: 'top 88%' } });
    })();

    /* ---------- Paralaxe ---------- */
    $$('[data-paralaxe]').forEach(function (el) {
      var v = +el.getAttribute('data-paralaxe');
      gsap.fromTo(el, { yPercent: -v }, { yPercent: v, ease: 'none', scrollTrigger: { trigger: el.parentNode, start: 'top bottom', end: 'bottom top', scrub: true } });
      var img = $('img', el);
      if (img) gsap.fromTo(img, { scale: 1.25 }, { scale: 1.02, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } });
    });

    /* ---------- Títulos em linhas ---------- */
    $$('[data-linhas]').forEach(function (el) {
      var s = linhas(el);
      if (!s) return;
      gsap.from(s.lines, { yPercent: 110, duration: 1.2, ease: 'expo.out', stagger: .1, scrollTrigger: { trigger: el, start: 'top 85%' } });
    });

    /* ---------- Tratamentos: pilha. A carta de trás encolhe e escurece quando a próxima chega ---------- */
    var mm = gsap.matchMedia();
    mm.add('(min-width: 861px)', function () {
      var cartas = $$('.carta');
      cartas.forEach(function (c, i) {
        var prox = cartas[i + 1];
        if (prox) gsap.to(c, { scale: .92, '--s': .22, ease: 'none', scrollTrigger: { trigger: prox, start: 'top 92%', end: 'top 13%', scrub: true } });
        var foto = $('.carta__foto', c), ic = $('.carta__icone', c);
        gsap.from(foto, { clipPath: 'inset(100% 0 0 0 round 200px)', duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: c, start: 'top 75%' } });
        gsap.from(ic, { scale: 0, rotate: -30, duration: 1.1, ease: 'back.out(1.6)', delay: .3, scrollTrigger: { trigger: c, start: 'top 70%' } });
      });
    });
    mm.add('(max-width: 860px)', function () {
      $$('.carta').forEach(function (c) {
        gsap.from(c, { y: 60, opacity: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: c, start: 'top 90%' } });
      });
    });

    /* ---------- Faixa: anda sozinha e acelera/inverte com a rolagem ---------- */
    (function () {
      var tr = $('[data-faixa]');
      if (!tr) return;
      var x = 0, vel = 1, largura = 0;
      function medir() { largura = tr.scrollWidth / 2; }
      medir(); window.addEventListener('resize', medir);
      ScrollTrigger.create({ trigger: tr, start: 'top bottom', end: 'bottom top', onUpdate: function (s) { vel = gsap.utils.clamp(-6, 6, s.getVelocity() / 260) || vel; } });
      gsap.ticker.add(function () {
        var d = vel === 0 ? 1 : vel;
        x -= .6 * d;
        vel += ((vel < 0 ? -1 : 1) - vel) * .04;
        if (x <= -largura) x += largura;
        if (x > 0) x -= largura;
        tr.style.transform = 'translate3d(' + x + 'px,0,0)';
      });
    })();

    /* ---------- Guia: o fundo escurece ao entrar (vindo da faixa) e o rótulo nasce ---------- */
    gsap.from('.rotulo', { y: 80, rotate: 3, opacity: 0, duration: 1.3, ease: 'expo.out', scrollTrigger: { trigger: '.guia__grade', start: 'top 80%' } });
    gsap.from('.quiz', { y: 50, opacity: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: '.guia__grade', start: 'top 82%' } });

    /* ---------- Primeira avaliação: o caminho se desenha e a gota anda nele ---------- */
    (function () {
      var svg = $('[data-caminho]'), traco = $('.aval__traco'), gota = $('[data-gota-trilha]'), corpo = $('.aval__corpo');
      if (!svg || !traco) return;
      var L = traco.getTotalLength();
      traco.style.strokeDasharray = L; traco.style.strokeDashoffset = L;
      function pos(p) {
        var pt = traco.getPointAtLength(L * p);
        var rs = svg.getBoundingClientRect(), rc = corpo.getBoundingClientRect();
        var x = rs.left - rc.left + pt.x / 400 * rs.width, y = rs.top - rc.top + pt.y / 1600 * rs.height;
        gota.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0) rotate(180deg)';
      }
      pos(0);
      ScrollTrigger.create({
        trigger: corpo, start: 'top 60%', end: 'bottom 60%', scrub: .5,
        onUpdate: function (s) { traco.style.strokeDashoffset = L * (1 - s.progress); pos(s.progress); },
        onRefresh: function (s) { pos(s.progress); }
      });
      $$('.passo').forEach(function (p) {
        gsap.from(p.children, { y: 40, opacity: 0, duration: 1, stagger: .08, ease: 'expo.out', scrollTrigger: { trigger: p, start: 'top 80%' } });
        gsap.from($('img', p), { scale: .4, rotate: -20, duration: 1.2, ease: 'back.out(1.7)', scrollTrigger: { trigger: p, start: 'top 80%' } });
      });
    })();

    /* ---------- A casa: peças entram com máscara, números contam ---------- */
    gsap.from('.bento > *', { clipPath: 'inset(18% 18% 18% 18% round 24px)', opacity: 0, duration: 1.3, stagger: .1, ease: 'expo.out', scrollTrigger: { trigger: '.bento', start: 'top 78%' } });
    $$('[data-conta]').forEach(function (el) {
      var fim = +el.getAttribute('data-conta'), o = { v: 0 };
      var fmt = function (n) { return Math.round(n).toLocaleString('pt-BR'); };
      ScrollTrigger.create({ trigger: el, start: 'top 88%', once: true, onEnter: function () {
        gsap.to(o, { v: fim, duration: 2, ease: 'power3.out', onUpdate: function () { el.textContent = fmt(o.v); } });
      } });
    });

    /* ---------- Visita ---------- */
    gsap.from('.visita__num img', { y: -160, rotate: -25, opacity: 0, duration: 1.3, ease: 'bounce.out', scrollTrigger: { trigger: '.visita__titulo', start: 'top 75%' } });

    /* ---------- Final: borda líquida que ondula com a rolagem ---------- */
    (function () {
      var path = $('[data-borda]');
      if (!path) return;
      var o = { a: 0 };
      function d(a) {
        var y1 = 80 - 70 * a, y2 = 80 + 30 * a, y3 = 80 - 40 * a;
        return 'M0 160 L0 ' + (80 + 50 * a) + ' C 240 ' + y1 + ', 480 ' + y2 + ', 720 ' + (80 - 60 * a) + ' C 960 ' + y3 + ', 1200 ' + (80 + 40 * a) + ', 1440 ' + (80 - 20 * a) + ' L1440 160 Z';
      }
      gsap.fromTo(o, { a: 1 }, { a: 0, ease: 'none', onUpdate: function () { path.setAttribute('d', d(o.a)); },
        scrollTrigger: { trigger: '.final', start: 'top bottom', end: 'top 30%', scrub: .8 } });
      gsap.from('.rodape__nome', { yPercent: 60, opacity: 0, duration: 1.6, ease: 'expo.out', scrollTrigger: { trigger: '.rodape', start: 'top 92%' } });
    })();

    /* ---------- Cursor discreto, botões magnéticos e inclinação 3D (só com mouse) ---------- */
    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      var cur = $('.cursor'), txt = $('.cursor__txt');
      var cx = gsap.quickTo(cur, 'x', { duration: .35, ease: 'power3' }), cy = gsap.quickTo(cur, 'y', { duration: .35, ease: 'power3' });
      window.addEventListener('pointermove', function (e) { cur.classList.add('ativo'); cx(e.clientX); cy(e.clientY); }, { passive: true });
      document.addEventListener('pointerleave', function () { cur.classList.remove('ativo'); });
      function rotulo(sel, t) {
        $$(sel).forEach(function (el) {
          el.addEventListener('pointerenter', function () { txt.textContent = t; cur.classList.add('grande'); });
          el.addEventListener('pointerleave', function () { cur.classList.remove('grande'); });
        });
      }
      rotulo('.carta__vis', 'ver');
      rotulo('.bento figure', 'ver');
      $$('.botao').forEach(function (b) {
        var bx = gsap.quickTo(b, 'x', { duration: .5, ease: 'power3' }), by = gsap.quickTo(b, 'y', { duration: .5, ease: 'power3' });
        b.addEventListener('pointermove', function (e) { var r = b.getBoundingClientRect(); bx((e.clientX - r.left - r.width / 2) * .22); by((e.clientY - r.top - r.height / 2) * .3); });
        b.addEventListener('pointerleave', function () { bx(0); by(0); });
      });
      $$('[data-inclina]').forEach(function (el) {
        gsap.set(el, { transformPerspective: 900 });
        var rx = gsap.quickTo(el, 'rotationX', { duration: .6, ease: 'power3' }), ry = gsap.quickTo(el, 'rotationY', { duration: .6, ease: 'power3' });
        el.addEventListener('pointermove', function (e) {
          var r = el.getBoundingClientRect();
          rx(-((e.clientY - r.top) / r.height - .5) * 10); ry(((e.clientX - r.left) / r.width - .5) * 12);
        });
        el.addEventListener('pointerleave', function () { rx(0); ry(0); });
      });
    }

    window.addEventListener('load', function () { ScrollTrigger.refresh(); });
    ScrollTrigger.addEventListener('refresh', function () { window.dispatchEvent(new Event('nacar:redesenha')); });
  }

  // SplitText mede as linhas: espera as fontes (no máximo 1,5 s)
  var feito = false;
  function iniciar() { if (feito) return; feito = true; movimento(); }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(iniciar);
  setTimeout(iniciar, 1500);
})();
