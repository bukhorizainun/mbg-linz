/* ===========================================================
   MBG Linz — interactions & animations
   =========================================================== */
(function () {
  "use strict";

  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Lucide icons ---------- */
  if (window.lucide) lucide.createIcons();

  /* ---------- AOS ---------- */
  if (window.AOS) {
    AOS.init({
      duration: 700,
      easing: "ease-out-cubic",
      once: true,
      offset: 60,
      disable: prefersReduced,
    });
  }

  /* ---------- Scroll progress bar + navbar + back-to-top ---------- */
  const progress = document.getElementById("progress");
  const navbar = document.getElementById("navbar");
  const toTop = document.getElementById("toTop");

  function onScroll() {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const height = document.documentElement.scrollHeight - window.innerHeight;
    const pct = height > 0 ? (scrollTop / height) * 100 : 0;
    if (progress) progress.style.width = pct + "%";

    if (scrollTop > 30) navbar.classList.add("scrolled");
    else navbar.classList.remove("scrolled");

    if (scrollTop > 500) {
      toTop.classList.remove("opacity-0", "translate-y-4", "pointer-events-none");
    } else {
      toTop.classList.add("opacity-0", "translate-y-4", "pointer-events-none");
    }
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  toTop.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: prefersReduced ? "auto" : "smooth" });
  });

  /* ---------- Floating particles (canvas) ---------- */
  const canvas = document.getElementById("particles");
  if (canvas && !prefersReduced) {
    const ctx = canvas.getContext("2d");
    let w, h, particles;

    function resize() {
      w = canvas.width = canvas.offsetWidth;
      h = canvas.height = canvas.offsetHeight;
      const count = Math.min(70, Math.floor((w * h) / 22000));
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: Math.random() * 2.4 + 0.6,
        dx: (Math.random() - 0.5) * 0.35,
        dy: (Math.random() - 0.5) * 0.35,
        a: Math.random() * 0.5 + 0.2,
        c: ["#e11d2a", "#16a34a", "#0ea5e9", "#ffffff"][Math.floor(Math.random() * 4)],
      }));
    }

    function draw() {
      ctx.clearRect(0, 0, w, h);
      for (const p of particles) {
        p.x += p.dx; p.y += p.dy;
        if (p.x < 0 || p.x > w) p.dx *= -1;
        if (p.y < 0 || p.y > h) p.dy *= -1;
        ctx.globalAlpha = p.a;
        ctx.fillStyle = p.c;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      requestAnimationFrame(draw);
    }

    resize();
    draw();
    window.addEventListener("resize", resize);
  }

  /* ---------- GSAP hero reveal + title letter-by-letter ---------- */
  if (window.gsap && !prefersReduced) {
    gsap.registerPlugin(ScrollTrigger);

    // Split title into letters
    const title = document.getElementById("title");
    if (title) {
      const gradient = "linear-gradient(120deg, #e11d2a, #16a34a, #0ea5e9)";
      const text = title.textContent;
      title.textContent = "";
      const spans = [];
      for (const ch of text) {
        const s = document.createElement("span");
        s.textContent = ch;
        s.style.display = "inline-block";
        s.style.whiteSpace = "pre";
        title.appendChild(s);
        spans.push(s);
      }
      // Paint one continuous gradient across the split letters. Each inline-block
      // letter clips the same gradient, offset by its position, so the word reads
      // as a single gradient instead of vanishing (parent bg-clip-text can't reach
      // child boxes).
      const totalWidth = title.offsetWidth;
      spans.forEach((s) => {
        s.style.color = "transparent";
        s.style.backgroundImage = gradient;
        s.style.backgroundSize = totalWidth + "px 100%";
        s.style.backgroundPositionX = -s.offsetLeft + "px";
        s.style.webkitBackgroundClip = "text";
        s.style.backgroundClip = "text";
      });
      gsap.from(spans, {
        yPercent: 120,
        opacity: 0,
        rotateX: -80,
        stagger: 0.05,
        duration: 0.8,
        ease: "back.out(1.7)",
        delay: 0.15,
      });
    }

    // Fade-up hero elements
    gsap.from("[data-hero]", {
      y: 30,
      opacity: 0,
      duration: 0.9,
      stagger: 0.12,
      ease: "power3.out",
      delay: 0.4,
    });
  }

  /* ---------- Countdown ---------- */
  // 4 July 2026, 16:30 CEST (UTC+2)
  const target = new Date("2026-07-04T16:30:00+02:00").getTime();
  const el = {
    days: document.getElementById("cd-days"),
    hours: document.getElementById("cd-hours"),
    mins: document.getElementById("cd-mins"),
    secs: document.getElementById("cd-secs"),
    done: document.getElementById("cd-done"),
  };
  const prev = {};

  function pad(n) { return String(n).padStart(2, "0"); }

  function setDigit(node, val) {
    const s = pad(val);
    if (!node) return;
    if (prev[node.id] !== s) {
      node.textContent = s;
      node.classList.remove("flip");
      // force reflow so the animation can retrigger
      void node.offsetWidth;
      if (!prefersReduced) node.classList.add("flip");
      prev[node.id] = s;
    }
  }

  function tickCountdown() {
    const now = Date.now();
    let diff = target - now;

    if (diff <= 0) {
      setDigit(el.days, 0); setDigit(el.hours, 0);
      setDigit(el.mins, 0); setDigit(el.secs, 0);
      if (el.done) el.done.classList.remove("hidden");
      clearInterval(cdTimer);
      return;
    }

    const d = Math.floor(diff / 86400000); diff -= d * 86400000;
    const h = Math.floor(diff / 3600000);  diff -= h * 3600000;
    const m = Math.floor(diff / 60000);    diff -= m * 60000;
    const s = Math.floor(diff / 1000);

    setDigit(el.days, d);
    setDigit(el.hours, h);
    setDigit(el.mins, m);
    setDigit(el.secs, s);
  }
  tickCountdown();
  const cdTimer = setInterval(tickCountdown, 1000);

  /* ---------- FAQ accordion ---------- */
  document.querySelectorAll(".faq").forEach((item) => {
    const q = item.querySelector(".faq-q");
    const a = item.querySelector(".faq-a");
    q.addEventListener("click", () => {
      const isOpen = item.classList.contains("open");
      // close others for a clean single-open accordion
      document.querySelectorAll(".faq.open").forEach((o) => {
        if (o !== item) { o.classList.remove("open"); o.querySelector(".faq-a").style.maxHeight = null; }
      });
      if (isOpen) {
        item.classList.remove("open");
        a.style.maxHeight = null;
      } else {
        item.classList.add("open");
        a.style.maxHeight = a.scrollHeight + "px";
      }
    });
  });

  /* ---------- Add to Calendar (.ics download) ---------- */
  const btnCal = document.getElementById("btnCal");
  if (btnCal) {
    btnCal.addEventListener("click", (e) => {
      e.preventDefault();
      // 16:30 CEST = 14:30 UTC ; ends 19:00 CEST = 17:00 UTC
      const ics = [
        "BEGIN:VCALENDAR",
        "VERSION:2.0",
        "PRODID:-//MBG Linz//ID",
        "CALSCALE:GREGORIAN",
        "BEGIN:VEVENT",
        "UID:mbg-linz-2026-07-04@indocommunitylinz",
        "DTSTAMP:20260701T000000Z",
        "DTSTART:20260704T143000Z",
        "DTEND:20260704T170000Z",
        "SUMMARY:MBG Linz — Makan Bareng Guyub",
        "DESCRIPTION:Piknik hangat komunitas Indonesia di Linz. Bawa makanan favoritmu!",
        "LOCATION:Pleschingersee, Linz, Austria",
        "END:VEVENT",
        "END:VCALENDAR",
      ].join("\r\n");
      const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "MBG-Linz-2026-07-04.ics";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    });
  }

  /* ---------- Confetti on "Saya Datang!" ---------- */
  const btnRsvp = document.getElementById("btnRsvp");
  if (btnRsvp && window.confetti) {
    btnRsvp.addEventListener("click", () => {
      const colors = ["#e11d2a", "#ffffff", "#16a34a", "#0ea5e9"];
      const end = Date.now() + 900;

      (function frame() {
        confetti({ particleCount: 4, angle: 60, spread: 60, origin: { x: 0 }, colors });
        confetti({ particleCount: 4, angle: 120, spread: 60, origin: { x: 1 }, colors });
        if (Date.now() < end) requestAnimationFrame(frame);
      })();

      confetti({ particleCount: 140, spread: 90, startVelocity: 42, origin: { y: 0.7 }, colors });

      // gentle press feedback
      if (window.gsap) gsap.fromTo(btnRsvp, { scale: 0.94 }, { scale: 1, duration: 0.4, ease: "elastic.out(1,0.4)" });
    });
  }

  /* ---------- Smooth anchor scrolling for nav links ---------- */
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener("click", function (e) {
      const id = this.getAttribute("href");
      if (id.length > 1) {
        const targetEl = document.querySelector(id);
        if (targetEl) {
          e.preventDefault();
          targetEl.scrollIntoView({ behavior: prefersReduced ? "auto" : "smooth", block: "start" });
        }
      }
    });
  });
})();
