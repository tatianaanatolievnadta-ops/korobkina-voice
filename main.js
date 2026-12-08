(function () {
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var root = document.documentElement;
  var intro = document.getElementById("intro");

  function finishIntro() {
    root.classList.add("is-ready");
    if (!intro) return;
    intro.classList.add("is-out");
    window.setTimeout(function () {
      if (intro && intro.parentNode) intro.parentNode.removeChild(intro);
    }, 700);
  }

  if (!intro || reduce || sessionStorage.getItem("kk-intro")) {
    finishIntro();
  } else {
    sessionStorage.setItem("kk-intro", "1");
    var skip = document.getElementById("intro-skip");
    if (skip) skip.addEventListener("click", finishIntro);
    window.setTimeout(finishIntro, 1100);
  }

  var reel = document.getElementById("film");
  var frames = reel ? [].slice.call(reel.querySelectorAll("[data-frame]")) : [];
  var scenes = reel ? [].slice.call(reel.querySelectorAll("[data-scene]")) : [];
  var chapter = document.getElementById("reel-chapter");
  var time = document.getElementById("reel-time");
  var scrub = document.getElementById("scrub");
  var stack = document.getElementById("stack");
  var note = document.getElementById("method-note");
  var notes = [
    "Волнение и страх. Тело сжимается раньше, чем вы успеваете сказать.",
    "Опора, интонация, тембр. Чтобы вас слушали и не перебивали.",
    "Спокойное «нет», границы и харизма без игры и надрыва."
  ];
  var names = ["титр", "запрос", "сцена", "метод"];
  var frameSpan = [
    [0, 0.3],
    [0.27, 0.6],
    [0.57, 1]
  ];
  var sceneSpan = [
    [0, 0.26],
    [0.2, 0.48],
    [0.4, 0.68],
    [0.6, 1]
  ];

  function clamp(n, a, b) { return Math.max(a, Math.min(b, n)); }
  function windowFade(p, start, end, edge, holdEnd) {
    if (p < start || p > end) return 0;
    var fadeIn = p < start + edge ? (start === 0 ? 1 : (p - start) / edge) : 1;
    var fadeOut = !holdEnd && p > end - edge ? (end - p) / edge : 1;
    return Math.max(0, Math.min(fadeIn, fadeOut));
  }

  function jump(progress) {
    if (!reel) return;
    var travel = reel.offsetHeight - window.innerHeight;
    var top = reel.offsetTop + travel * progress;
    window.scrollTo({ top: top, behavior: reduce ? "auto" : "smooth" });
  }

  document.querySelectorAll("[data-jump]").forEach(function (node) {
    node.addEventListener("click", function (event) {
      event.preventDefault();
      closeMenu();
      jump(Number(node.getAttribute("data-jump")));
    });
  });

  var toggle = document.getElementById("nav-toggle");
  var menu = document.getElementById("menu");
  function closeMenu() {
    if (!menu || !toggle) return;
    menu.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
    document.body.classList.remove("is-locked");
  }
  if (toggle && menu) {
    toggle.addEventListener("click", function () {
      var open = menu.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      document.body.classList.toggle("is-locked", open);
    });
    menu.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", closeMenu);
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") closeMenu();
    });
  }

  function renderFilm() {
    if (!reel) return;
    var travel = Math.max(1, reel.offsetHeight - window.innerHeight);
    var p = clamp((window.scrollY - reel.offsetTop) / travel, 0, 1);
    var active = 0;

    frames.forEach(function (frame, i) {
      var span = frameSpan[i];
      var o = windowFade(p, span[0], span[1], 0.04, i === frames.length - 1);
      var local = clamp((p - span[0]) / (span[1] - span[0]), 0, 1);
      var scale = 1.16 - local * 0.12;
      var shift = (local - 0.45) * -5;
      frame.style.opacity = String(o);
      frame.style.transform = "scale(" + scale.toFixed(3) + ") translate3d(0," + shift.toFixed(2) + "%,0)";
    });

    scenes.forEach(function (scene, i) {
      var span = sceneSpan[i];
      var o = windowFade(p, span[0], span[1], 0.055, i === scenes.length - 1);
      var local = clamp((p - span[0]) / (span[1] - span[0]), 0, 1);
      var drift = (0.5 - local) * 42;
      scene.style.opacity = String(o);
      scene.style.transform = "translate3d(0," + drift.toFixed(1) + "px,0)";
      scene.style.visibility = o < 0.04 ? "hidden" : "visible";
      if (o > 0.45) active = i;
    });

    if (chapter) chapter.textContent = names[active];
    if (time) time.textContent = "0" + (active + 1);
    if (stack) {
      var local = clamp((p - 0.6) / 0.4, 0, 0.999);
      var word = Math.floor(local * 3);
      [].slice.call(stack.children).forEach(function (child, i) {
        child.style.opacity = i === word ? "1" : "0";
        child.style.transform = i === word ? "translateY(0)" : "translateY(18px)";
      });
      if (note) note.textContent = notes[word];
    }
  }

  function renderChrome() {
    var nav = document.getElementById("nav");
    var max = document.documentElement.scrollHeight - window.innerHeight;
    if (nav) nav.classList.toggle("is-solid", window.scrollY > 30);
    if (scrub && max > 0) scrub.style.transform = "scaleX(" + (window.scrollY / max) + ")";
    var dock = document.getElementById("dock");
    if (dock && reel) {
      var filmEnd = reel.offsetTop + reel.offsetHeight - window.innerHeight;
      dock.classList.toggle("is-on", window.scrollY > 480 && window.scrollY < filmEnd - 40);
    }
  }

  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      if (!reduce) renderFilm();
      renderChrome();
      ticking = false;
    });
  }

  if (reduce) {
    frames.forEach(function (frame) { frame.style.opacity = "1"; });
    scenes.forEach(function (scene) {
      scene.style.opacity = "1";
      scene.style.visibility = "visible";
      scene.style.transform = "none";
    });
  } else {
    renderFilm();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
  }
  renderChrome();
  if (reduce) window.addEventListener("scroll", renderChrome, { passive: true });

  var again = document.getElementById("again");
  if (again) again.addEventListener("click", function () { jump(0); });

  var rail = document.getElementById("rail");
  function railBy(dir) {
    if (!rail) return;
    var card = rail.querySelector(".offer");
    var step = card ? card.getBoundingClientRect().width + 16 : 360;
    rail.scrollBy({ left: dir * step, behavior: reduce ? "auto" : "smooth" });
  }
  var prev = document.getElementById("rail-prev");
  var next = document.getElementById("rail-next");
  if (prev) prev.addEventListener("click", function () { railBy(-1); });
  if (next) next.addEventListener("click", function () { railBy(1); });

  var reveals = document.querySelectorAll(".reveal");
  if (!reduce && "IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.2 });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add("is-in"); });
  }
})();
