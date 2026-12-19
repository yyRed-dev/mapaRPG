(() => {
  const W = 3040, H = 2136;
  const INCL = 48 * Math.PI / 180;          // inclinação do mapa
  const cosI = Math.cos(INCL), senI = Math.sin(INCL);
  const PERSP = 2200;
  const TAM_PECA = 0.62;                     // tamanho geral das peças
  const ESCALA = { p: 0.62, m: 0.82, g: 1.1 };
  const $ = s => document.querySelector(s);
  const mesa = $("#mesa"), mapa = $("#mapa"), placa = $("#placa");
  const parado = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const ARQUIVO = { p: "pequena", m: "media", g: "vermelha" };
  let vw, vh, zMin = .2, zIni = .2, cam = { x: W / 2, y: H / 2, z: 0 };

  // De longe as peças crescem um pouco para continuarem legíveis
  const tamanho = (o, k) => k * TAM_PECA * ESCALA[o.tam] * (o.esc || 1) * Math.max(1, Math.min(1.55, Math.pow(cam.z, -.5)));

  // Mesma conta que o CSS faz em #mapa; h = altura acima do mapa
  function projetar(x, y, h = 0) {
    const s = cam.z, px = (x - cam.x) * s, py = (y - cam.y) * s, a = h * s;
    const X = px, Y = py * cosI - a * senI, Z = py * senI + a * cosI;
    const k = PERSP / Math.max(PERSP - Z, 60);
    return { x: vw / 2 + X * k, y: vh / 2 + Y * k, k: k * s };
  }
  // tela -> ponto no mapa
  function desprojetar(sx, sy) {
    const u = sx - vw / 2, v = sy - vh / 2;
    const py = v * PERSP / (PERSP * cosI + v * senI), k = PERSP / (PERSP - py * senI);
    return { x: cam.x + u / k / cam.z, y: cam.y + py / cam.z };
  }

  const pecas = PECAS.map(p => {
    const el = document.createElement("div"); el.className = "peca " + p.tam;
    const im = document.createElement("img"); im.alt = ""; im.draggable = false; im.src = `img/pecas/${ARQUIVO[p.tam]}.webp`;
    const b = document.createElement("button"); b.setAttribute("aria-label", p.nome || "Acampamento");
    el.append(im, b); $("#pecas").append(el);
    const o = { ...p, el, im };
    b.onpointerenter = b.onfocus = () => ativar(o);
    b.onpointerleave = b.onblur = () => ativar(null);
    b.onclick = () => { if (!moveu) { voar(o); } };
    return o;
  }).sort((a, b) => a.y - b.y);
  pecas.forEach(o => $("#pecas").append(o.el));   // mais ao sul fica na frente

  let ativa = null;
  function ativar(o) {
    ativa = o;
    pecas.forEach(p => p.el.classList.toggle("ativa", p === o));
    if (o && o.nome) placa.textContent = o.nome;
    placa.classList.toggle("on", !!(o && o.nome)); posPlaca();
  }
  function posPlaca() {
    if (!ativa) return;
    const p = projetar(ativa.x, ativa.y), e = tamanho(ativa, p.k);
    placa.style.transform = `translate(${p.x}px,${p.y + 22 * e + 8}px) translateX(-50%)`;
  }

  // Poucas nuvens, lentas
  const nuvens = [
    { i: 1, x: 300,  y: 560,  h: 210, e: .95, v: 13 },
    { i: 2, x: 1750, y: 1480, h: 250, e: 1.1, v: 10 },
    { i: 3, x: 2650, y: 330,  h: 190, e: .8,  v: 16 },
  ].map(n => {
    const a = new Image(), s = new Image(); a.src = s.src = `img/nuvem${n.i}.png`;
    a.className = "nuvem"; s.className = "nsombra"; a.alt = s.alt = "";
    $("#nuvens").append(a); $("#sombras").append(s);
    return { ...n, a, s };
  });
  function moverNuvens(dt) {
    for (const n of nuvens) {
      n.x += n.v * dt; if (n.x > W + 100) n.x = -100;
      const op = Math.max(0, Math.min(1, (n.x + 100) / 450, (W + 100 - n.x) / 450));
      const p = projetar(n.x, n.y, n.h), e = p.k * n.e;
      n.a.style.transform = `translate(${p.x - 360 * e}px,${p.y - 200 * e * .8}px) scale(${e},${e * .8})`;
      n.a.style.opacity = op * .85;
      n.s.style.transform = `translate(${n.x - 360 * n.e + 110}px,${n.y - 200 * n.e + 60}px) scale(${n.e})`;
      n.s.style.opacity = op * .2;
    }
  }

  // Mesa redonda: tampo no nível do mapa e camadas abaixo formando a borda
  const RAIO = 2350, tampo = $("#tampo b"), borda = [...document.querySelectorAll("#tampo i")];
  function desenharMesa(base) {
    const em = h => `${base} translate3d(${W / 2 - RAIO}px,${H / 2 - RAIO}px,${-h}px) scale(4)`;   // 1175px x 4 = diâmetro
    borda.forEach((c, i) => c.style.transform = em((borda.length - i) * 22));
    tampo.style.transform = em(0);
  }

  function desenhar() {
    cam.z = Math.min(2.2, Math.max(zMin, cam.z));
    cam.x = Math.min(W * .97, Math.max(W * .03, cam.x)); cam.y = Math.min(H * .97, Math.max(H * .03, cam.y));
    const base = `translate(${vw / 2}px,${vh / 2}px) perspective(${PERSP}px) rotateX(48deg) scale3d(${cam.z},${cam.z},${cam.z}) translate(${-cam.x}px,${-cam.y}px)`;
    mapa.style.transform = base; desenharMesa(base);
    for (const o of pecas) {
      const p = projetar(o.x, o.y), e = tamanho(o, p.k);
      o.el.style.transform = `translate(${p.x - 140 * e}px,${p.y - 218.4 * e}px) scale(${e})`;
    }
    moverNuvens(0); posPlaca();
  }

  function medir() {
    const antes = zIni; vw = innerWidth; vh = innerHeight;
    zIni = Math.min(vw / W * .74, vh / (H * cosI) * .78);
    zMin = zIni * .68;                       // afastando tudo aparece a mesa inteira
    if (!cam.z || cam.z === antes) { cam.z = zIni; cam.x = W / 2; cam.y = H * .47; }
    desenhar();
  }
  function zoom(f, sx = vw / 2, sy = vh / 2) {
    const a = desprojetar(sx, sy); cam.z = Math.min(2.2, Math.max(zMin, cam.z * f));
    const b = desprojetar(sx, sy); cam.x += a.x - b.x; cam.y += a.y - b.y;
    if (cam.z < zIni) {                       // ao afastar, a mesa volta para o centro
      const q = (zIni - cam.z) / (zIni - zMin); cam.x += (W / 2 - cam.x) * q; cam.y += (H * .5 - cam.y) * q;
    }
    desenhar();
  }
  let voo = 0;
  function voar(o, z = Math.max(cam.z, 1)) {
    cancelAnimationFrame(voo);
    const de = { ...cam }, t0 = performance.now(), dur = parado ? 1 : 700;
    (function passo(t) {
      const q = Math.min(1, Math.max(0, (t - t0) / dur)), s = q * q * (3 - 2 * q);
      cam.x = de.x + (o.x - de.x) * s; cam.y = de.y + (o.y - de.y) * s; cam.z = de.z * Math.pow(z / de.z, s);
      desenhar(); if (q < 1) voo = requestAnimationFrame(passo);
    })(t0);
  }

  // Arrastar, pinça e roda
  const dedos = new Map(); let moveu = false, ult = null, ini = null;
  const centro = () => { const a = [...dedos.values()], n = a.length;
    return { x: a.reduce((s, p) => s + p.x, 0) / n, y: a.reduce((s, p) => s + p.y, 0) / n, d: n > 1 ? Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y) : 0 }; };
  mesa.addEventListener("pointerdown", e => {
    if (e.target.closest("#zoom")) return;
    cancelAnimationFrame(voo); dedos.set(e.pointerId, { x: e.clientX, y: e.clientY }); ult = centro();
    if (dedos.size === 1) { moveu = false; ini = { x: e.clientX, y: e.clientY }; }
  });
  addEventListener("pointermove", e => {
    if (!dedos.has(e.pointerId)) return;
    dedos.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (!moveu && dedos.size < 2 && Math.hypot(e.clientX - ini.x, e.clientY - ini.y) < 5) return;
    moveu = true; mesa.classList.add("arrastando");
    const c = centro(), a = desprojetar(ult.x, ult.y), b = desprojetar(c.x, c.y);
    cam.x += a.x - b.x; cam.y += a.y - b.y;
    if (ult.d && c.d) zoom(c.d / ult.d, c.x, c.y); else desenhar();
    ult = c;
  });
  const solta = e => { dedos.delete(e.pointerId); if (dedos.size) ult = centro(); else mesa.classList.remove("arrastando"); };
  addEventListener("pointerup", solta); addEventListener("pointercancel", solta);
  mesa.addEventListener("wheel", e => { e.preventDefault(); cancelAnimationFrame(voo); zoom(Math.exp(-e.deltaY * .0012), e.clientX, e.clientY); }, { passive: false });
  $("#mais").onclick = () => zoom(1.35); $("#menos").onclick = () => zoom(1 / 1.35);
  $("#inicio").onclick = () => voar({ x: W / 2, y: H * .47 }, zIni);

  addEventListener("resize", medir);
  medir();
  window.MAPA = { voar, cam, desenhar, projetar };
  if (!parado) { let t = performance.now(); (function tique(n) { moverNuvens(Math.min(.1, Math.max(0, (n - t) / 1000))); t = n; requestAnimationFrame(tique); })(t); }
})();
