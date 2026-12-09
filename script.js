{
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  $("#yr").textContent = new Date().getFullYear();

  // Intro curtain
  const intro = $("#intro");
  document.body.classList.add("locked");
  const endIntro = () => { intro.classList.add("done"); document.body.classList.remove("locked"); setTimeout(() => intro.remove(), 1100); };
  if (reduce) endIntro(); else window.addEventListener("load", () => setTimeout(endIntro, 1500));
  setTimeout(() => intro.isConnected && endIntro(), 4000);

  // Nav
  const nav = $("#nav"), menu = $("#menu"), links = $("#links");
  const onScroll = () => nav.classList.toggle("solid", scrollY > 30);
  addEventListener("scroll", onScroll, { passive: true }); onScroll();
  menu.addEventListener("click", () => {
    const o = links.classList.toggle("open"); menu.classList.toggle("open", o); menu.setAttribute("aria-expanded", o);
  });
  $$("a", links).forEach(a => a.addEventListener("click", () => { links.classList.remove("open"); menu.classList.remove("open"); }));

  // Reveal + counters
  const count = el => {
    const end = parseFloat(el.dataset.count), dec = +(el.dataset.dec || 0), suf = el.dataset.suffix || "";
    if (reduce) { el.textContent = end.toFixed(dec) + suf; return; }
    const t0 = performance.now(), dur = 1600;
    const step = t => { const p = Math.min((t - t0) / dur, 1), e = 1 - Math.pow(1 - p, 3);
      el.textContent = (end * e).toFixed(dec) + suf; if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  };
  const revealObs = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target, sibs = $$(".reveal", el.parentElement), i = sibs.indexOf(el);
    el.style.transitionDelay = Math.min(i, 6) * 90 + "ms";
    el.classList.add("in");
    const n = el.querySelector("[data-count]"); if (n) count(n);
    revealObs.unobserve(el);
  }), { threshold: .15 });
  $$(".reveal").forEach(el => revealObs.observe(el));

  // Active link
  const linkObs = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    $$("a", links).forEach(a => a.classList.toggle("on", a.getAttribute("href") === "#" + e.target.id));
  }), { rootMargin: "-45% 0px -50% 0px" });
  $$("main section[id]").forEach(s => linkObs.observe(s));

  // Videos: play muted when visible
  const vidObs = new IntersectionObserver(es => es.forEach(e => {
    const v = e.target; if (e.isIntersecting && !reduce) v.play().catch(() => {}); else v.pause();
  }), { threshold: .35 });
  $$(".reel video").forEach(v => vidObs.observe(v));

  // Lightbox with sound
  const lb = $("#lb"), lbV = $("#lbVideo"), lbT = $("#lbTitle");
  const open = reel => {
    lbV.src = reel.dataset.video; lbT.textContent = reel.dataset.title;
    lb.hidden = false; requestAnimationFrame(() => lb.classList.add("show"));
    document.body.classList.add("locked"); lbV.muted = false; lbV.play().catch(() => {});
    $("#lbClose").focus();
  };
  const close = () => {
    lb.classList.remove("show"); lbV.pause(); document.body.classList.remove("locked");
    setTimeout(() => { lb.hidden = true; lbV.removeAttribute("src"); lbV.load(); }, 350);
  };
  $$(".reel").forEach(r => r.addEventListener("click", () => open(r)));
  $("#lbClose").addEventListener("click", close);
  lb.addEventListener("click", e => { if (e.target === lb) close(); });
  addEventListener("keydown", e => { if (e.key === "Escape" && !lb.hidden) close(); });

  const fine = matchMedia("(pointer: fine)").matches;
  if (!reduce && fine) {
    // Portrait parallax
    const hv = $("#heroVisual"), pt = $("#portrait");
    hv.addEventListener("mousemove", e => {
      const r = hv.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      pt.style.transform = `translateX(calc(-50% + ${x * 18}px)) translateY(${y * 12}px)`;
    });
    hv.addEventListener("mouseleave", () => pt.style.transform = "");
    // Magnetic buttons
    $$(".magnetic").forEach(b => {
      b.addEventListener("mousemove", e => { const r = b.getBoundingClientRect();
        b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .25}px, ${(e.clientY - r.top - r.height / 2) * .35}px)`; });
      b.addEventListener("mouseleave", () => b.style.transform = "");
    });
    // Tilt stills
    $$(".tilt").forEach(c => {
      c.addEventListener("mousemove", e => { const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        c.style.transform = `perspective(800px) rotateY(${x * 10}deg) rotateX(${-y * 10}deg) scale(1.02)`; });
      c.addEventListener("mouseleave", () => c.style.transform = "");
    });
  }

  // Photo stacks + cinematic viewer
  const albums = {
    imd: { name: "Research · IMD", photos: [
      ["imd-delhi-sink", "The Delhi context: a geographic sink"],
      ["imd-features", "Feature engineering: the physics of Delhi's atmosphere"],
      ["imd-pm25", "PM2.5 particulate monitor, live sampling"],
      ["imd-pm10", "PM10 particulate monitor, live sampling"],
      ["imd-dobson", "Dobson spectrophotometer at IMD"],
      ["imd-mausam-bhawan", "Mausam Bhawan, India Meteorological Department"]
    ]},
    imdcharts: { name: "IMD · forecast results", photos: [
      ["imd-forecast", "December 2024: hybrid AnEn+LSTM tracks observed PM2.5 and PM10 far closer than SILAM and AnEn"],
      ["imd-heatmap", "Absolute error by day and hour: SILAM vs AnEn vs hybrid AnEn+LSTM"]
    ]},
    dfdnexus: { name: "NEXUS AI · Data flow diagrams", photos: [
      ["dfd-nexus-L0-context", "Level 0 · Context diagram"],
      ["dfd-nexus-L1", "Level 1 · Major processes"],
      ["dfd-nexus-L2-1", "Level 2 · 1.0 Manage authentication & accounts"],
      ["dfd-nexus-L2-2", "Level 2 · 2.0 Ingest invoices"],
      ["dfd-nexus-L2-3", "Level 2 · 3.0 Assess risk & build review queue"],
      ["dfd-nexus-L2-4", "Level 2 · 4.0 Record review decisions"],
      ["dfd-nexus-L2-5", "Level 2 · 5.0 Simulate payment options"],
      ["dfd-nexus-L2-6", "Level 2 · 6.0 Answer assistant questions"],
      ["dfd-nexus-L2-7", "Level 2 · 7.0 Manage customer support"],
      ["dfd-nexus-L2-8", "Level 2 · 8.0 Publish risk-lab evaluation"],
      ["dfd-nexus-L3-1.3", "Level 3 · 1.3 Authenticate user (sign in)"],
      ["dfd-nexus-L3-2.2", "Level 3 · 2.2 Parse & validate CSV (preview)"],
      ["dfd-nexus-L3-2.3", "Level 3 · 2.3 Import validated batch"],
      ["dfd-nexus-L3-3.2", "Level 3 · 3.2 Apply risk rules (policy 1.0)"],
      ["dfd-nexus-L3-6.3", "Level 3 · 6.3 Run Claude agent loop"]
    ]},
    dfdathena: { name: "Athena X · Data flow diagrams", photos: [
      ["dfd-athena-L0-context", "Level 0 · Context diagram"],
      ["dfd-athena-L1", "Level 1 · Major processes"],
      ["dfd-athena-L2-1", "Level 2 · 1.0 Authenticate & authorise"],
      ["dfd-athena-L2-2", "Level 2 · 2.0 Simulate cluster telemetry (digital twin)"],
      ["dfd-athena-L2-3", "Level 2 · 3.0 Visualise operations dashboards"],
      ["dfd-athena-L2-4", "Level 2 · 4.0 Orchestrate ATHENA agent run"],
      ["dfd-athena-L2-5", "Level 2 · 5.0 Execute agent tools"],
      ["dfd-athena-L2-6", "Level 2 · 6.0 Stream & render agent results"],
      ["dfd-athena-L3-1.3", "Level 3 · 1.3 Sign in"],
      ["dfd-athena-L3-2.2", "Level 3 · 2.2 Generate per-service metrics"],
      ["dfd-athena-L3-4.5", "Level 3 · 4.5 Run Claude tool-use loop"],
      ["dfd-athena-L3-5.5", "Level 3 · 5.5 Executor policy check"],
      ["dfd-athena-L3-5.6", "Level 3 · 5.6 Verifier digital-twin dry run"]
    ]},
    award: { name: "Meritorious Excellence Award", photos: [
      ["award-cji-1", "Receiving the Meritorious Excellence Award from Dr. D.Y. Chandrachud, Chief Justice of India"],
      ["award-cji-2", "Supreme Court of India · December 2023"]
    ]}
  };
  const src = id => `${id}.jpg`;
  $$(".stack").forEach(st => {
    const al = albums[st.dataset.album], deck = $(".deck", st);
    deck.innerHTML = al.photos.slice(0, 4).map(([id, cap]) => `<img src="${src(id)}" alt="${cap.replace(/"/g, "&quot;")}" loading="lazy">`).join("");
    st.addEventListener("click", () => openCine(st.dataset.album));
  });
  document.querySelectorAll(".job-fig, .dfd-fig").forEach(b => b.addEventListener("click", () => openCine(b.dataset.album, +b.dataset.start || 0)));
  const cine = $("#cine"), stage = $("#cineStage"), cap = $("#cineCap"), prog = $("#cineProg");
  let cur = null, idx = 0, timer = null, lastFocus = null;
  const DUR = 5000;
  const show = (n, dir = 1) => {
    const ph = cur.photos; idx = (n + ph.length) % ph.length;
    const [id, text] = ph[idx];
    const old = $(".slide", stage);
    if (old) { old.classList.remove("enter", "back"); old.classList.add("leave"); if (dir < 0) old.classList.add("back"); setTimeout(() => old.remove(), 900); }
    const sl = document.createElement("div");
    sl.className = "slide enter" + (dir < 0 ? " back" : "");
    sl.innerHTML = `<div class="blur" style="background-image:url('${src(id)}')"></div><img src="${src(id)}" alt="">`;
    $("img", sl).alt = text;
    stage.appendChild(sl);
    cap.classList.remove("on"); void cap.offsetWidth; cap.textContent = text; cap.classList.add("on");
    $("#cineCount").textContent = `${idx + 1} / ${ph.length}`;
    $$("i", prog).forEach((b, k) => { b.className = k < idx ? "done" : k === idx && !reduce ? "run" : ""; if (k === idx) b.style.setProperty("--dur", DUR + "ms"); });
    clearTimeout(timer);
    if (!reduce) timer = setTimeout(() => show(idx + 1), DUR);
  };
  const openCine = (key, start = 0) => {
    cur = albums[key]; lastFocus = document.activeElement;
    $("#cineAlbum").textContent = cur.name;
    prog.innerHTML = cur.photos.map(() => "<i></i>").join("");
    stage.innerHTML = ""; cine.hidden = false; document.body.classList.add("locked");
    requestAnimationFrame(() => cine.classList.add("show"));
    show(start); $("#cineClose").focus();
  };
  const closeCine = () => {
    clearTimeout(timer); cine.classList.remove("show"); document.body.classList.remove("locked");
    setTimeout(() => { cine.hidden = true; stage.innerHTML = ""; }, 500);
    if (lastFocus) lastFocus.focus();
  };
  $("#cineNext").addEventListener("click", () => show(idx + 1, 1));
  $("#cinePrev").addEventListener("click", () => show(idx - 1, -1));
  $("#cineClose").addEventListener("click", closeCine);
  addEventListener("keydown", e => {
    if (cine.hidden) return;
    if (e.key === "Escape") closeCine();
    if (e.key === "ArrowRight") show(idx + 1, 1);
    if (e.key === "ArrowLeft") show(idx - 1, -1);
  });
  let tx = null;
  cine.addEventListener("touchstart", e => { tx = e.touches[0].clientX; }, { passive: true });
  cine.addEventListener("touchend", e => { if (tx === null) return; const d = e.changedTouches[0].clientX - tx; if (Math.abs(d) > 50) show(idx + (d < 0 ? 1 : -1), d < 0 ? 1 : -1); tx = null; });

  // Neural-network background
  const cv = $("#net"), ctx = cv.getContext("2d");
  let W, H, pts = [], mouse = { x: -999, y: -999 };
  const size = () => {
    const d = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight;
    cv.width = W * d; cv.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0);
    const n = Math.min(80, Math.floor(W * H / 18000));
    pts = Array.from({ length: n }, () => ({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .3, vy: (Math.random() - .5) * .3 }));
  };
  const draw = () => {
    ctx.clearRect(0, 0, W, H);
    for (const p of pts) {
      if (!reduce) { p.x += p.vx; p.y += p.vy; }
      if (p.x < 0 || p.x > W) p.vx *= -1; if (p.y < 0 || p.y > H) p.vy *= -1;
    }
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i];
      for (let j = i + 1; j < pts.length; j++) {
        const b = pts[j], d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < 140) { ctx.strokeStyle = `rgba(47,107,255,${(1 - d / 140) * .16})`; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
      }
      const md = Math.hypot(a.x - mouse.x, a.y - mouse.y);
      ctx.fillStyle = md < 160 ? "rgba(255,94,77,.7)" : "rgba(47,107,255,.35)";
      ctx.beginPath(); ctx.arc(a.x, a.y, md < 160 ? 2.6 : 1.8, 0, Math.PI * 2); ctx.fill();
    }
    if (!reduce) requestAnimationFrame(draw);
  };
  addEventListener("resize", size);
  addEventListener("mousemove", e => { mouse.x = e.clientX; mouse.y = e.clientY; }, { passive: true });
  size(); draw();
}
