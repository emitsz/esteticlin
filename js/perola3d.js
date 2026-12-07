/* =========================================================
   Nácar Estética | js/perola3d.js
   Uma gota de sérum líquida, feita por código (three.js), na frente do título.
   O título do topo é redesenhado num plano atrás da gota, então a gota
   refrata as letras de verdade (transmissão). A superfície ondula sozinha,
   estica na direção do ponteiro e faz uma onda no clique/toque.
   Com a rolagem, a pérola vira gota e cai. Carrega o three.js só depois da
   página pronta e pausa fora da tela. Sem WebGL, fica a imagem img/perola.webp.
   ========================================================= */
(function () {
  'use strict';
  var alvo = document.querySelector('[data-perola]');
  var hero = document.querySelector('[data-hero]');
  if (!alvo || !hero) return;
  var doc = document.documentElement;
  var calmo = doc.classList.contains('calmo');

  function temWebGL() {
    try {
      var c = document.createElement('canvas');
      return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
    } catch (e) { return false; }
  }
  if (!temWebGL()) { hero.classList.add('sem3d'); return; }

  function carregar() {
    if (window.THREE) return iniciar();
    var s = document.createElement('script');
    s.src = 'vendor/three.min.js';
    s.onload = iniciar;
    s.onerror = function () { hero.classList.add('sem3d'); };
    document.head.appendChild(s);
  }
  function agendar() { (window.requestIdleCallback || function (f) { setTimeout(f, 200); })(carregar, { timeout: 1500 }); }
  if (document.readyState === 'complete') agendar(); else window.addEventListener('load', agendar);

  /* ---------- Esfera por código (só BufferGeometry: o three enxuto não traz SphereGeometry) ---------- */
  function esfera(T, seg, an) {
    var pos = [], idx = [];
    for (var j = 0; j <= an; j++) {
      var v = j / an, th = v * Math.PI;
      for (var i = 0; i <= seg; i++) {
        var u = i / seg, ph = u * Math.PI * 2;
        pos.push(-Math.cos(ph) * Math.sin(th), Math.cos(th), Math.sin(ph) * Math.sin(th));
      }
    }
    for (j = 0; j < an; j++) for (var k = 0; k < seg; k++) {
      var a = j * (seg + 1) + k, b = a + seg + 1;
      if (j !== 0) idx.push(a, b, a + 1);
      if (j !== an - 1) idx.push(a + 1, b, b + 1);
    }
    var g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    g.setAttribute('normal', new T.Float32BufferAttribute(pos.slice(), 3));
    g.setIndex(idx);
    return g;
  }

  /* ---------- GLSL: ruído simplex 3D (Ashima/Stefan Gustavson, MIT) + deformação ---------- */
  var GLSL = [
    'uniform float uTempo; uniform vec3 uPonto; uniform float uPuxa; uniform float uForma; uniform float uPulso; uniform float uMole;',
    'vec3 m289(vec3 x){return x-floor(x*(1.0/289.0))*289.0;}',
    'vec4 m289(vec4 x){return x-floor(x*(1.0/289.0))*289.0;}',
    'vec4 perm(vec4 x){return m289(((x*34.0)+10.0)*x);}',
    'vec4 tis(vec4 r){return 1.79284291400159-0.85373472095314*r;}',
    'float snoise(vec3 v){',
    ' const vec2 C=vec2(1.0/6.0,1.0/3.0); const vec4 D=vec4(0.0,0.5,1.0,2.0);',
    ' vec3 i=floor(v+dot(v,C.yyy)); vec3 x0=v-i+dot(i,C.xxx);',
    ' vec3 g=step(x0.yzx,x0.xyz); vec3 l=1.0-g; vec3 i1=min(g.xyz,l.zxy); vec3 i2=max(g.xyz,l.zxy);',
    ' vec3 x1=x0-i1+C.xxx; vec3 x2=x0-i2+C.yyy; vec3 x3=x0-D.yyy;',
    ' i=m289(i);',
    ' vec4 p=perm(perm(perm(i.z+vec4(0.0,i1.z,i2.z,1.0))+i.y+vec4(0.0,i1.y,i2.y,1.0))+i.x+vec4(0.0,i1.x,i2.x,1.0));',
    ' float n_=0.142857142857; vec3 ns=n_*D.wyz-D.xzx;',
    ' vec4 j=p-49.0*floor(p*ns.z*ns.z); vec4 x_=floor(j*ns.z); vec4 y_=floor(j-7.0*x_);',
    ' vec4 x=x_*ns.x+ns.yyyy; vec4 y=y_*ns.x+ns.yyyy; vec4 h=1.0-abs(x)-abs(y);',
    ' vec4 b0=vec4(x.xy,y.xy); vec4 b1=vec4(x.zw,y.zw);',
    ' vec4 s0=floor(b0)*2.0+1.0; vec4 s1=floor(b1)*2.0+1.0; vec4 sh=-step(h,vec4(0.0));',
    ' vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy; vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;',
    ' vec3 p0=vec3(a0.xy,h.x); vec3 p1=vec3(a0.zw,h.y); vec3 p2=vec3(a1.xy,h.z); vec3 p3=vec3(a1.zw,h.w);',
    ' vec4 nr=tis(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3))); p0*=nr.x; p1*=nr.y; p2*=nr.z; p3*=nr.w;',
    ' vec4 m=max(0.5-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0); m=m*m;',
    ' return 105.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));',
    '}',
    // p: ponto da esfera unitária. Devolve a posição deformada.
    'vec3 deforma(vec3 p){',
    ' float t=uTempo;',
    ' float n=snoise(p*1.1+vec3(0.0,t*0.2,t*0.1))*0.045*uMole+snoise(p*2.3-vec3(t*0.25))*0.012*uMole;',
    ' float d=dot(p,uPonto);',
    ' float puxa=smoothstep(0.3,1.0,d)*smoothstep(0.3,1.0,d)*uPuxa*0.16;',
    ' float ang=acos(clamp(d,-1.0,1.0));',
    ' float onda=sin(ang*9.0-t*5.0)*0.009*uPuxa*smoothstep(0.0,1.0,d);',
    ' float pulso=sin(ang*9.0-uPulso*18.0)*0.05*exp(-uPulso*2.2)*step(0.001,uPulso)*smoothstep(-0.6,1.0,d);',
    ' vec3 q=p*(1.0+n+puxa+onda+pulso);',
    // pérola -> gota: o alto afina e sobe, a base arredonda
    ' float topo=smoothstep(-0.1,1.0,p.y);',
    ' q.xz*=mix(1.0,1.0-0.66*pow(topo,1.9),uForma);',
    ' q.y+=uForma*(topo*topo*0.62-0.06);',
    ' return q;',
    '}'
  ].join('\n');

  function iniciar() {
    var T = window.THREE;
    if (!T) { hero.classList.add('sem3d'); return; }
    var celular = window.matchMedia('(max-width: 760px)').matches || window.matchMedia('(pointer: coarse)').matches;
    var renderer;
    try { renderer = new T.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' }); }
    catch (e) { hero.classList.add('sem3d'); return; }
    var dpr = Math.min(window.devicePixelRatio || 1, celular ? 1.5 : 2);
    renderer.setPixelRatio(dpr);
    renderer.outputColorSpace = T.SRGBColorSpace;
    renderer.toneMapping = T.NeutralToneMapping;
    renderer.toneMappingExposure = 1;
    var tela = renderer.domElement;
    tela.setAttribute('aria-hidden', 'true');
    alvo.appendChild(tela);

    var cena = new T.Scene();
    var cam = new T.PerspectiveCamera(30, 1, .1, 60);
    var DIST = 9;
    cam.position.set(0, 0, DIST);

    var pm = new T.PMREMGenerator(renderer);
    cena.environment = pm.fromScene(new T.RoomEnvironment(), .04).texture;
    cena.environmentIntensity = 1.15;
    pm.dispose();
    var chave = new T.DirectionalLight(0xfff4e6, 2.4); chave.position.set(3, 4, 4); cena.add(chave);
    var contra = new T.DirectionalLight(0xd6f07a, 1.6); contra.position.set(-4, -1.5, -2); cena.add(contra);

    /* Fundo: o título desenhado numa textura, no mesmo lugar do h1 */
    var fundoCv = document.createElement('canvas');
    var fundoTex = new T.CanvasTexture(fundoCv);
    fundoTex.colorSpace = T.SRGBColorSpace;
    var fundo = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: fundoTex, toneMapped: false }));
    fundo.position.z = -1.6;
    cena.add(fundo);

    var css = getComputedStyle(doc);
    function cor(v, pad) { return (css.getPropertyValue(v) || pad).trim(); }

    function desenharFundo(w, h) {
      var esc = Math.min(dpr, 2);
      fundoCv.width = Math.round(w * esc); fundoCv.height = Math.round(h * esc);
      var g = fundoCv.getContext('2d');
      g.setTransform(esc, 0, 0, esc, 0, 0);
      g.fillStyle = cor('--petroleo', '#0C1A1A');
      g.fillRect(0, 0, w, h);
      // brilho igual ao do CSS (.hero::before)
      var cx = w * .6, cy = h * .48, r = Math.max(w, h) * .55;
      var rg = g.createRadialGradient(cx, cy, 0, cx, cy, r);
      rg.addColorStop(0, 'rgba(46,92,86,.55)'); rg.addColorStop(.55, 'rgba(24,50,48,.25)'); rg.addColorStop(1, 'rgba(12,26,26,0)');
      g.fillStyle = rg; g.fillRect(0, 0, w, h);
      // anéis de onda finos atrás da gota (no espaço livre): é o que ela refrata em repouso,
      // assim o título fica inteiro e legível; ele só distorce quando a gota é puxada ou cai
      var lugar = hero.querySelector('[data-gota-lugar]');
      if (lugar) {
        var lb = lugar.getBoundingClientRect(), bb = alvo.getBoundingClientRect();
        var lx = lb.left - bb.left + lb.width / 2, ly = lb.top - bb.top + lb.height / 2, lr = lb.width / 2;
        g.strokeStyle = 'rgba(213,235,120,.22)'; g.lineWidth = 1.2;
        [.34, .62, .9].forEach(function (k) { g.beginPath(); g.arc(lx, ly, lr * k, 0, Math.PI * 2); g.stroke(); });
        g.strokeStyle = 'rgba(233,237,233,.12)';
        g.beginPath(); g.arc(lx, ly, lr * 1.18, 0, Math.PI * 2); g.stroke();
      }
      // linhas do título: mede cada palavra do h1 e redesenha igual
      var base = alvo.getBoundingClientRect();
      var pedacos = hero.querySelectorAll('[data-pinta]');
      for (var i = 0; i < pedacos.length; i++) {
        var el = pedacos[i], st = getComputedStyle(el);
        var rects = el.getClientRects();
        g.font = st.fontStyle + ' ' + st.fontWeight + ' ' + st.fontSize + ' ' + st.fontFamily;
        if ('letterSpacing' in g) g.letterSpacing = st.letterSpacing === 'normal' ? '0px' : st.letterSpacing;
        g.fillStyle = el.getAttribute('data-pinta') || '#E9EDE9';
        g.textBaseline = 'alphabetic';
        var r0 = rects[0];
        if (!r0) continue;
        // linha de base: topo da caixa + subida da fonte (aproximação estável para Zodiak)
        var fs = parseFloat(st.fontSize);
        var m = g.measureText('Hg');
        var asc = m.fontBoundingBoxAscent || fs * .8, desc = m.fontBoundingBoxDescent || fs * .2;
        var lh = r0.height;
        var y = r0.top - base.top + (lh - (asc + desc)) / 2 + asc;
        g.fillText(el.textContent, r0.left - base.left, y);
      }
      fundoTex.needsUpdate = true;
    }

    var mat = new T.MeshPhysicalMaterial({
      color: 0xffffff, roughness: .04, metalness: 0,
      transmission: 1, thickness: .95, ior: 1.34,
      attenuationColor: new T.Color(0xeef6cf), attenuationDistance: 4,
      iridescence: .75, iridescenceIOR: 1.3, iridescenceThicknessRange: [220, 560],
      clearcoat: .6, clearcoatRoughness: .05,
      specularIntensity: 1, envMapIntensity: 1.1,
      emissive: new T.Color(0x3b5e58), emissiveIntensity: .22
    });
    var U = {
      uTempo: { value: 0 }, uPonto: { value: new T.Vector3(0, 0, 1) }, uPuxa: { value: 0 },
      uForma: { value: 0 }, uPulso: { value: 0 }, uMole: { value: calmo ? .5 : 1 }
    };
    mat.onBeforeCompile = function (sh) {
      for (var k in U) sh.uniforms[k] = U[k];
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', '#include <common>\n' + GLSL)
        .replace('#include <beginnormal_vertex>', [
          'vec3 pB=normalize(position);',
          'vec3 eixo=abs(pB.y)>0.95?vec3(1.0,0.0,0.0):vec3(0.0,1.0,0.0);',
          'vec3 t1=normalize(cross(pB,eixo)); vec3 t2=cross(pB,t1);',
          'vec3 P0=deforma(pB);',
          'vec3 P1=deforma(normalize(pB+t1*0.012)); vec3 P2=deforma(normalize(pB+t2*0.012));',
          'vec3 objectNormal=normalize(cross(P1-P0,P2-P0));',
          'if(dot(objectNormal,P0)<0.0) objectNormal=-objectNormal;',
          '#ifdef USE_TANGENT',
          'vec3 objectTangent=t1;',
          '#endif'
        ].join('\n'))
        .replace('#include <begin_vertex>', 'vec3 transformed=P0;');
    };
    mat.customProgramCacheKey = function () { return 'gota-nacar'; };

    var gota = new T.Mesh(esfera(T, celular ? 112 : 168, celular ? 84 : 128), mat);
    cena.add(gota);

    var W = 1, H = 1, visH = 1, visW = 1, baseX = 0, baseY = 0, raio = 1;
    function tamanho() {
      W = alvo.clientWidth; H = alvo.clientHeight || 1;
      renderer.setSize(W, H, false);
      cam.aspect = W / H; cam.updateProjectionMatrix();
      // plano de fundo cobre exatamente a tela na profundidade dele
      var dz = DIST - fundo.position.z;
      var fh = 2 * Math.tan(cam.fov * Math.PI / 360) * dz;
      fundo.scale.set(fh * cam.aspect, fh, 1);
      visH = 2 * Math.tan(cam.fov * Math.PI / 360) * DIST; visW = visH * cam.aspect;
      // lugar da gota: marcado no HTML por [data-gota-lugar]
      var lugar = hero.querySelector('[data-gota-lugar]');
      var hb = alvo.getBoundingClientRect();
      if (lugar) {
        var r = lugar.getBoundingClientRect();
        var cx = (r.left + r.width / 2 - hb.left) / W, cy = (r.top + r.height / 2 - hb.top) / H;
        baseX = (cx - .5) * visW; baseY = (.5 - cy) * visH;
        raio = (r.width / W) * visW / 2;
      }
      desenharFundo(W, H);
    }

    var pronto = false, rodando = false;
    function primeira() {
      tamanho();
      pronto = true;
      hero.classList.add('vivo');
      if (calmo) { desenhar(1600); return; }
      ligar();
    }
    // espera as fontes e a entrada do título terminar, para medir as letras paradas
    var foi = false;
    function quandoPronto() { if (foi) return; foi = true; (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(primeira); }
    if (window.NACAR_hero || calmo || !window.gsap) quandoPronto(); else window.addEventListener('nacar:hero', quandoPronto, { once: true });
    setTimeout(quandoPronto, 3000);
    if (window.ResizeObserver) {
      var rt = 0;
      new ResizeObserver(function () {
        clearTimeout(rt);
        rt = setTimeout(function () { if (!pronto) return; tamanho(); if (!rodando) desenhar(performance.now()); }, 120);
      }).observe(alvo);
    }
    window.addEventListener('nacar:redesenha', function () { if (pronto) { tamanho(); if (!rodando) desenhar(performance.now()); } });

    /* Ponteiro: direção e proximidade em relação à gota */
    var px = 0, py = 0, perto = 0, pertoAlvo = 0, temPonteiro = false, pulso = 0;
    var dir = new T.Vector3(0, 0, 1), dirAlvo = new T.Vector3(0, 0, 1);
    function onPonteiro(e) {
      var hb = alvo.getBoundingClientRect();
      var x = ((e.clientX - hb.left) / W - .5) * visW, y = (.5 - (e.clientY - hb.top) / H) * visH;
      var dx = x - gota.position.x, dy = y - gota.position.y;
      var dist = Math.sqrt(dx * dx + dy * dy) / (raio * gota.scale.x || 1);
      dirAlvo.set(dx, dy, Math.max(.35, 1.6 - dist * .5)).normalize();
      pertoAlvo = Math.max(0, Math.min(1, 2.6 - dist)) ;
      temPonteiro = true;
    }
    if (!calmo) {
      hero.addEventListener('pointermove', onPonteiro, { passive: true });
      hero.addEventListener('pointerleave', function () { pertoAlvo = 0; }, { passive: true });
      hero.addEventListener('pointerdown', function (e) {
        if (e.target.closest('a,button')) return;
        onPonteiro(e); pulso = .001;
      }, { passive: true });
    }

    var entrada = calmo ? 1 : 0;
    function desenhar(agora) {
      var t = agora / 1000;
      entrada += (1 - entrada) * .035;
      var rol = calmo ? 0 : (window.NACAR_rolagem || 0);
      // sem mouse (celular), a gota "respira" e puxa devagar para um lado e outro
      if (!temPonteiro && !calmo) { dirAlvo.set(Math.sin(t * .5) * .8, Math.cos(t * .37) * .5, .7).normalize(); pertoAlvo = .45; }
      dir.lerp(dirAlvo, .08); U.uPonto.value.copy(dir).normalize();
      perto += (pertoAlvo - perto) * .06; U.uPuxa.value = perto;
      if (pulso > 0) { pulso += 1 / 60; if (pulso > 2.5) pulso = 0; }
      U.uPulso.value = pulso;
      U.uTempo.value = t;
      // rolagem: pérola vira gota (0 a .4) e cai (.25 a .75)
      var forma = Math.min(Math.max((rol - .04) / .36, 0), 1);
      forma = forma * forma * (3 - 2 * forma);
      U.uForma.value = forma;
      var queda = Math.min(Math.max((rol - .22) / .5, 0), 1);
      var esc = raio * (.55 + .45 * (1 - Math.pow(1 - entrada, 3)));
      gota.scale.set(esc * (1 - forma * .12), esc * (1 + forma * .1), esc * (1 - forma * .12));
      gota.position.x = baseX * (1 - queda * .9);
      gota.position.y = baseY + (calmo ? 0 : Math.sin(t * .9) * .04) - queda * queda * (visH * .5 + esc * 3);
      gota.rotation.set(0, calmo ? 0 : t * .12, forma * .0);
      renderer.render(cena, cam);
    }

    var visivel = true, raf = 0;
    function loop(agora) { desenhar(agora); raf = requestAnimationFrame(loop); }
    function ligar() { if (pronto && !rodando && visivel && !document.hidden && !coberto) { rodando = true; raf = requestAnimationFrame(loop); } }
    function desligar() { rodando = false; cancelAnimationFrame(raf); }
    var coberto = false;
    if (calmo) return;
    new IntersectionObserver(function (ents) { visivel = ents[0].isIntersecting; visivel ? ligar() : desligar(); }).observe(alvo);
    document.addEventListener('visibilitychange', function () { document.hidden ? desligar() : ligar(); });
    window.addEventListener('nacar:coberto', function (e) { coberto = !!e.detail; coberto ? desligar() : ligar(); });
  }
})();
