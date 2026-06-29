/* =========================================================================
   ALPHA INDOOR GAMES  -  cinematic interactions + enhancements
   Smooth scroll (Lenis), scroll-progress, auto-hide nav, cursor parallax,
   magnetic CTAs, spotlight cards, coverflow gallery, lightbox.
   Everything degrades gracefully and respects prefers-reduced-motion.
   ========================================================================= */
(function () {
  "use strict";
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var canHover = window.matchMedia("(hover: hover)").matches;

  /* ---- real contact (sourced from Google Maps + venue flyer; verify if changed) ---- */
  var WHATSAPP_NUMBER = "917905539603"; // country code + number, no +
  var PHONE_NUMBER = "+917905539603";

  /* ---- Inside Alpha gallery: REAL venue photos (from Google + their Instagram) ---- */
  var GALLERY = [
    { src: "assets/img/real/real-snooker.jpg",   alt: "Snooker hall at Alpha Indoor Games" },
    { src: "assets/img/real/real-net1.jpg",      alt: "Pool table at Alpha Indoor Games" },
    { src: "assets/img/real/real-netaction.jpg", alt: "Net practice in action" },
    { src: "assets/img/real/real-netlane.jpg",   alt: "Indoor cricket net lane at Alpha" },
    { src: "assets/img/real/real-players.jpg",   alt: "Players at the indoor nets" },
    { src: "assets/img/real/real-lounge.jpg",    alt: "The games floor" },
    { src: "assets/img/real/real-exterior.jpg",  alt: "Alpha Indoor Games building in Sector 42, Gurugram" }
  ];

  var rafThrottle = function (fn) { var t = false; return function () { var a = arguments, c = this; if (t) return; t = true; requestAnimationFrame(function () { fn.apply(c, a); t = false; }); }; };

  /* ============================ THEME TOGGLE (light / dark) ============================ */
  (function theme() {
    var root = document.documentElement;
    var btn = document.querySelector("[data-theme-toggle]");
    var meta = document.querySelector('meta[name="theme-color"]');
    var bar = { light: "#e0e8f4", dark: "#0e1626" };
    function cur() { return root.getAttribute("data-theme") === "dark" ? "dark" : "light"; }
    function apply(t) {
      root.setAttribute("data-theme", t);
      try { localStorage.setItem("theme", t); } catch (e) {}
      if (meta) meta.setAttribute("content", bar[t] || bar.light);
      if (btn) btn.setAttribute("aria-label", t === "dark" ? "Switch to light mode" : "Switch to dark mode");
    }
    apply(cur());
    if (btn) btn.addEventListener("click", function () { apply(cur() === "dark" ? "light" : "dark"); });
  })();

  /* ============================ LOADER + READY ============================ */
  function ready() {
    document.body.classList.add("ready");
    var l = document.getElementById("loader");
    if (l) { l.classList.add("done"); setTimeout(function () { if (l.parentNode) l.remove(); }, 700); }
  }
  // script is deferred, so the DOM is parsed; hide loader on next paint (don't wait for CDN/images)
  requestAnimationFrame(ready);
  setTimeout(ready, 1200);

  /* ============================ LENIS SMOOTH SCROLL ============================ */
  var lenis = null;
  if (!reduceMotion && window.Lenis) {
    lenis = new window.Lenis({ lerp: 0.1, smoothWheel: true, wheelMultiplier: 1, syncTouch: false });
    (function raf(t) { lenis.raf(t); requestAnimationFrame(raf); })(0);

    var seamFill = document.querySelector(".seam__fill");
    var nav = document.getElementById("nav");
    var storyEl = document.querySelector(".story");
    var storyBar = storyEl && storyEl.querySelector(".story__bar-fill");
    var heroH = function () { var h = document.querySelector(".hero"); return h ? h.offsetHeight : 600; };
    lenis.on("scroll", function (e) {
      var p = e.progress || 0;
      if (seamFill) seamFill.style.transform = "scaleX(" + p + ")";
      if (nav) {
        var sc = e.animatedScroll || e.scroll || 0;
        if (sc > heroH() * 0.9 && e.direction === 1) nav.classList.add("hide");
        else nav.classList.remove("hide");
      }
      if (storyBar && storyEl.classList.contains("story--pin")) {
        var rr = storyEl.getBoundingClientRect();
        var tot = storyEl.offsetHeight - window.innerHeight;
        var sp = tot > 0 ? Math.min(1, Math.max(0, -rr.top / tot)) : 0;
        storyBar.style.width = (sp * 100) + "%";
      }
    });
    // route in-page anchors through Lenis
    document.querySelectorAll('a[href^="#"]').forEach(function (a) {
      a.addEventListener("click", function (ev) {
        var id = a.getAttribute("href");
        if (id.length < 2) return;
        var tgt = document.querySelector(id);
        if (!tgt) return;
        ev.preventDefault();
        lenis.scrollTo(tgt, { offset: -70 });
      });
    });
  }

  /* ============================ LIVE STATUS (IST) ============================ */
  function venueNow() {
    var parts = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", weekday: "short", hour: "2-digit", minute: "2-digit", hour12: false }).formatToParts(new Date());
    var o = {}; parts.forEach(function (p) { o[p.type] = p.value; });
    var days = { Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6, Sun: 0 };
    return { day: days[o.weekday], hour: parseInt(o.hour, 10), minute: parseInt(o.minute, 10) };
  }
  function closeHourFor(day) { return (day === 5 || day === 6 || day === 0) ? 26 : 25; }
  function fmtHour(h24) { var h = ((h24 % 24) + 24) % 24; var ap = h >= 12 ? "PM" : "AM"; var h12 = h % 12 || 12; return h12 + ":00 " + ap; }
  function statusState() {
    var t = venueNow(); var mins = t.hour * 60 + t.minute; var openMin = 360;
    var prevClose = closeHourFor((t.day + 6) % 7);
    if (mins < (prevClose - 24) * 60) return { open: true, until: fmtHour(prevClose - 24) };
    var todayClose = closeHourFor(t.day);
    if (mins >= openMin) return { open: true, until: fmtHour(todayClose) };
    return { open: false, until: "6:00 AM" };
  }
  function paintStatus() {
    var s = statusState();
    document.querySelectorAll("[data-live]").forEach(function (n) {
      n.classList.toggle("is-open", s.open); n.classList.toggle("is-closed", !s.open);
      var txt = n.querySelector(".status__text");
      if (txt) txt.textContent = s.open ? "Open now, until " + s.until : "Closed, opens " + s.until;
    });
  }
  paintStatus(); setInterval(paintStatus, 60000);

  /* ============================ YEAR ============================ */
  var yy = document.getElementById("year");
  if (yy) yy.textContent = new Intl.DateTimeFormat("en", { year: "numeric" }).format(new Date());

  /* ============================ NAV SOLID (IO) ============================ */
  var navEl = document.getElementById("nav"), hero = document.querySelector(".hero");
  if (navEl && hero && "IntersectionObserver" in window) {
    new IntersectionObserver(function (e) { navEl.classList.toggle("solid", !e[0].isIntersecting); }, { rootMargin: "-60px 0px 0px 0px", threshold: 0 }).observe(hero);
  } else if (navEl) navEl.classList.add("solid");

  /* ============================ MOBILE NAV ============================ */
  var menuBtn = document.querySelector(".nav__menu"), mobileNav = document.getElementById("mobileNav");
  if (menuBtn && mobileNav) {
    menuBtn.addEventListener("click", function () { var open = mobileNav.classList.toggle("open"); mobileNav.hidden = !open; menuBtn.setAttribute("aria-expanded", String(open)); });
    mobileNav.querySelectorAll("a").forEach(function (a) { a.addEventListener("click", function () { mobileNav.classList.remove("open"); mobileNav.hidden = true; menuBtn.setAttribute("aria-expanded", "false"); }); });
  }

  /* ============================ REVEALS ============================ */
  if (!reduceMotion && "IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (en) { en.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }); }, { threshold: 0.16, rootMargin: "0px 0px -8% 0px" });
    document.querySelectorAll(".reveal").forEach(function (el) { io.observe(el); });
    var words = document.querySelectorAll(".reveal-word");
    if (words.length) {
      var wio = new IntersectionObserver(function (en) {
        en.forEach(function (e) { if (!e.isIntersecting) return; Array.prototype.slice.call(words).forEach(function (w, i) { setTimeout(function () { w.classList.add("in"); }, i * 90); }); wio.disconnect(); });
      }, { threshold: 0.5 });
      wio.observe(document.querySelector(".manifesto"));
    }
  } else {
    document.querySelectorAll(".reveal,.reveal-word").forEach(function (el) { el.classList.add("in"); });
  }

  /* ============================ STORY (pinned scrollytelling) ============================ */
  (function story() {
    var sec = document.querySelector(".story");
    if (!sec) return;
    var steps = Array.prototype.slice.call(sec.querySelectorAll(".story__step"));
    var viss = Array.prototype.slice.call(sec.querySelectorAll(".story__vis"));
    var trigs = Array.prototype.slice.call(sec.querySelectorAll("[data-trig]"));
    function setStep(i) {
      steps.forEach(function (s, k) { s.classList.toggle("is-active", k === i); });
      viss.forEach(function (v, k) { v.classList.toggle("is-on", k === i); });
    }
    var pinOK = !reduceMotion && window.matchMedia("(min-width:981px)").matches && "IntersectionObserver" in window;
    if (pinOK) {
      sec.classList.add("story--pin");
      var sio = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) setStep(parseInt(e.target.getAttribute("data-trig"), 10) || 0); });
      }, { rootMargin: "-50% 0px -50% 0px" });
      trigs.forEach(function (t) { sio.observe(t); });
      setStep(0);
    } else { setStep(0); }
  })();

  /* ============================ COUNT UP ============================ */
  if (!reduceMotion && "IntersectionObserver" in window) {
    var co = new IntersectionObserver(function (en) { en.forEach(function (e) { if (e.isIntersecting) { countUp(e.target); co.unobserve(e.target); } }); }, { threshold: 0.6 });
    document.querySelectorAll("[data-count]").forEach(function (el) { co.observe(el); });
  }
  function countUp(el) {
    var raw = el.getAttribute("data-count"), target = parseFloat(raw), dec = raw.indexOf(".") > -1 ? 1 : 0, dur = 1100, start = null;
    function step(ts) { if (start === null) start = ts; var p = Math.min((ts - start) / dur, 1); el.textContent = (target * (1 - Math.pow(1 - p, 3))).toFixed(dec); if (p < 1) requestAnimationFrame(step); else el.textContent = target.toFixed(dec); }
    requestAnimationFrame(step);
  }

  /* ============================ MAGNETIC BUTTONS ============================ */
  if (canHover && !reduceMotion) {
    document.querySelectorAll("[data-magnetic]").forEach(function (el) {
      var move = rafThrottle(function (ev) {
        var r = el.getBoundingClientRect();
        var x = (ev.clientX - r.left - r.width / 2) / r.width;
        var y = (ev.clientY - r.top - r.height / 2) / r.height;
        el.style.transform = "translate(" + (x * 14) + "px," + (y * 12) + "px)";
      });
      el.addEventListener("pointermove", move);
      el.addEventListener("pointerleave", function () { el.style.transform = ""; });
    });
  }

  /* ============================ SPOTLIGHT CARDS ============================ */
  if (canHover) {
    document.querySelectorAll(".price, .quote").forEach(function (card) {
      card.addEventListener("pointermove", function (ev) {
        var r = card.getBoundingClientRect();
        card.style.setProperty("--mx", ((ev.clientX - r.left) / r.width * 100) + "%");
        card.style.setProperty("--my", ((ev.clientY - r.top) / r.height * 100) + "%");
      });
    });
  }

  /* ============================ COVERFLOW + LIGHTBOX ============================ */
  (function coverflow() {
    var root = document.querySelector("[data-coverflow]");
    if (!root) return;
    var stage = root.querySelector("[data-cf-stage]");
    var dotsWrap = root.querySelector("[data-cf-dots]");
    var N = GALLERY.length, current = Math.floor(N / 2), slides = [];

    /* ---- lightbox (defined first so slide handlers can use it) ---- */
    var lb = document.getElementById("lightbox");
    var lbImg = lb && lb.querySelector("[data-lb-img]"), lbIdx = 0;
    function setLb() { if (lbImg) { lbImg.src = GALLERY[lbIdx].src; lbImg.alt = GALLERY[lbIdx].alt || ""; } }
    function openLightbox(i) {
      if (!lb) return;
      lbIdx = i; setLb();
      lb.hidden = false; lb.setAttribute("aria-hidden", "false"); document.body.classList.add("lb-open");
      requestAnimationFrame(function () { lb.classList.add("open"); });
      if (lenis) lenis.stop();
    }
    function closeLb() { if (!lb) return; lb.classList.remove("open"); document.body.classList.remove("lb-open"); if (lenis) lenis.start(); setTimeout(function () { lb.hidden = true; lb.setAttribute("aria-hidden", "true"); }, 300); }
    function lbStep(d) { lbIdx = (lbIdx + d + N) % N; setLb(); go(lbIdx); }
    if (lb) {
      lb.querySelector("[data-lb-close]").addEventListener("click", closeLb);
      lb.querySelector("[data-lb-prev]").addEventListener("click", function () { lbStep(-1); });
      lb.querySelector("[data-lb-next]").addEventListener("click", function () { lbStep(1); });
      lb.addEventListener("click", function (ev) { if (ev.target === lb) closeLb(); });
      document.addEventListener("keydown", function (ev) {
        if (lb.hidden) return;
        if (ev.key === "Escape") closeLb();
        else if (ev.key === "ArrowLeft") lbStep(-1);
        else if (ev.key === "ArrowRight") lbStep(1);
      });
    }

    /* ---- build slides + dots ---- */
    GALLERY.forEach(function (g, i) {
      var fig = document.createElement("figure");
      fig.className = "cf__slide";
      fig.setAttribute("role", "group");
      fig.setAttribute("aria-label", (i + 1) + " of " + N);
      fig.innerHTML = '<img src="' + g.src + '" alt="' + (g.alt || "") + '" loading="lazy" /><span class="cf__expand">View</span>';
      fig.addEventListener("click", function () { if (moved) return; if (i === current) openLightbox(i); else go(i); });
      stage.appendChild(fig); slides.push(fig);
      var d = document.createElement("button");
      d.className = "cf__dot"; d.setAttribute("role", "tab"); d.setAttribute("aria-label", "Photo " + (i + 1));
      d.addEventListener("click", function () { go(i); });
      dotsWrap.appendChild(d);
    });
    var dots = Array.prototype.slice.call(dotsWrap.children);

    function layout(cur) {
      var w = slides[0].getBoundingClientRect().width || 360;
      slides.forEach(function (s, i) {
        var off = i - cur, abs = Math.abs(off), cap = Math.max(-1, Math.min(1, off));
        var tx = off * (w * 0.62), tz = -abs * 130, ry = -cap * 40, sc = off === 0 ? 1 : Math.max(0.72, 1 - abs * 0.12);
        s.style.transform = "translate(-50%,-50%) translateX(" + tx + "px) translateZ(" + tz + "px) rotateY(" + ry + "deg) scale(" + sc + ")";
        s.style.opacity = abs > 3 ? "0" : "1";
        s.style.zIndex = String(100 - Math.round(abs));
        s.style.pointerEvents = abs > 3 ? "none" : "auto";
        s.classList.toggle("is-active", Math.round(cur) === i);
      });
    }
    function paintDots() { dots.forEach(function (d, i) { d.classList.toggle("is-active", i === current); }); }
    function go(i) { current = Math.max(0, Math.min(N - 1, i)); layout(current); paintDots(); }

    root.querySelector("[data-cf-prev]").addEventListener("click", function () { go(current - 1); });
    root.querySelector("[data-cf-next]").addEventListener("click", function () { go(current + 1); });

    /* ---- drag / swipe ---- */
    var dragging = false, startX = 0, startCur = 0, unit = 1, moved = false;
    root.addEventListener("pointerdown", function (ev) {
      if (ev.target.closest(".cf__nav") || ev.target.closest(".cf__dot")) return;
      dragging = true; moved = false; startX = ev.clientX; startCur = current;
      unit = (slides[0].getBoundingClientRect().width || 360) * 0.62;
    });
    root.addEventListener("pointermove", rafThrottle(function (ev) {
      if (!dragging) return;
      var dx = ev.clientX - startX; if (Math.abs(dx) > 5) moved = true;
      layout(Math.max(-0.4, Math.min(N - 0.6, startCur - dx / unit)));
    }));
    function endDrag(ev) {
      if (!dragging) return; dragging = false;
      var dx = ev.clientX - startX;
      if (Math.abs(dx) > unit * 0.25) go(startCur - Math.round(dx / unit)); else go(startCur);
      setTimeout(function () { moved = false; }, 30);
    }
    root.addEventListener("pointerup", endDrag);
    root.addEventListener("pointercancel", endDrag);

    /* ---- keyboard ---- */
    root.setAttribute("tabindex", "0");
    root.addEventListener("keydown", function (ev) {
      if (ev.key === "ArrowLeft") { go(current - 1); ev.preventDefault(); }
      else if (ev.key === "ArrowRight") { go(current + 1); ev.preventDefault(); }
    });

    window.addEventListener("resize", rafThrottle(function () { layout(current); }));
    requestAnimationFrame(function () { layout(current); paintDots(); });
    setTimeout(function () { layout(current); }, 300);
  })();

  /* ============================ CONTACT LINKS ============================ */
  function waLink(text) { return "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(text); }
  document.querySelectorAll("[data-whatsapp]").forEach(function (a) { a.setAttribute("href", waLink("Hi Alpha Indoor Games, I would like to book a slot.")); a.setAttribute("target", "_blank"); a.setAttribute("rel", "noopener"); });
  document.querySelectorAll("[data-phone]").forEach(function (a) { a.setAttribute("href", "tel:" + PHONE_NUMBER.replace(/\s/g, "")); });
  document.querySelectorAll("[data-gear]").forEach(function (a) { a.setAttribute("href", waLink("Hi Alpha Indoor Games, I am interested in the cricket gear at Demon Sports.")); a.setAttribute("target", "_blank"); a.setAttribute("rel", "noopener"); });

  /* ============================ BOOKING FORM ============================ */
  var form = document.getElementById("bookForm");
  if (form) {
    var statusEl = form.querySelector("[data-form-status]");
    form.addEventListener("submit", function (ev) {
      ev.preventDefault(); clearErrors();
      var data = { name: val("bk-name"), phone: val("bk-phone"), sport: val("bk-sport"), date: val("bk-date"), time: val("bk-time"), note: val("bk-note") };
      var ok = true;
      if (!data.name) ok = markErr("bk-name", "Tell us your name");
      if (!/[0-9]{7,}/.test(data.phone.replace(/\D/g, ""))) ok = markErr("bk-phone", "Add a valid phone");
      if (!data.sport) ok = markErr("bk-sport", "Pick what you want to play");
      if (!data.date) ok = markErr("bk-date", "Choose a date");
      if (!data.time) ok = markErr("bk-time", "Choose a time");
      if (!ok) { setStatus("Please fix the highlighted fields.", true); return; }
      var endpoint = form.getAttribute("data-endpoint");
      var summary = "Hi Alpha Indoor Games, I would like to book.\nName: " + data.name + "\nPhone: " + data.phone + "\nFor: " + data.sport + "\nWhen: " + data.date + " at " + data.time + (data.note ? "\nNote: " + data.note : "");
      if (endpoint) {
        setStatus("Sending your request...", false);
        fetch(endpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) })
          .then(function (r) { if (!r.ok) throw new Error("bad"); form.reset(); setStatus("Booking request sent. We will confirm shortly.", false); })
          .catch(function () { window.open(waLink(summary), "_blank", "noopener"); setStatus("We opened WhatsApp with your details as a backup.", false); });
      } else { window.open(waLink(summary), "_blank", "noopener"); setStatus("WhatsApp is opening with your booking details.", false); }
    });
    function val(id) { var el = document.getElementById(id); return el ? el.value.trim() : ""; }
    function field(id) { return document.getElementById(id).closest(".field"); }
    function markErr(id, msg) { var f = field(id); f.classList.add("is-invalid"); var e = f.querySelector("[data-err]"); if (e) e.textContent = msg; return false; }
    function clearErrors() { form.querySelectorAll(".field.is-invalid").forEach(function (f) { f.classList.remove("is-invalid"); var e = f.querySelector("[data-err]"); if (e) e.textContent = ""; }); setStatus("", false); }
    function setStatus(msg, isErr) { if (!statusEl) return; statusEl.textContent = msg; statusEl.classList.toggle("is-err", !!isErr); }
  }
})();
