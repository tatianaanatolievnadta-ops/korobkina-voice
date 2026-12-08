(function () {
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var bar = document.getElementById("bar");
  var topbar = document.getElementById("topbar");
  var contact = document.getElementById("contact");

  function chrome() {
    if (topbar) topbar.classList.toggle("is-on", window.scrollY > 24);
    if (bar) {
      var hide = contact && contact.getBoundingClientRect().top < window.innerHeight * 0.72;
      bar.classList.toggle("is-on", window.scrollY > 520 && !hide);
    }
  }
  chrome();
  window.addEventListener("scroll", chrome, { passive: true });

  var pains = document.querySelector("[data-pains]");
  if (pains && !reduce) {
    var lines = pains.querySelectorAll(".pain__line");
    var dots = document.querySelectorAll(".pain__dots [data-i]");
    var i = 0;
    var timer = null;
    function show(n) {
      i = (n + lines.length) % lines.length;
      lines.forEach(function (line, idx) { line.classList.toggle("is-on", idx === i); });
      dots.forEach(function (dot, idx) { dot.classList.toggle("is-on", idx === i); });
    }
    function play() {
      stop();
      timer = window.setInterval(function () { show(i + 1); }, 3200);
    }
    function stop() { if (timer) window.clearInterval(timer); }
    dots.forEach(function (dot) {
      dot.addEventListener("click", function () {
        show(Number(dot.getAttribute("data-i")));
        play();
      });
    });
    show(0);
    play();
  }

  var reveals = document.querySelectorAll(".reveal");
  if (!reduce && "IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.18 });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add("is-in"); });
  }

  document.querySelectorAll("[data-count]").forEach(function (node) {
    var target = Number(node.getAttribute("data-count"));
    var suffix = node.getAttribute("data-suffix") || "";
    if (reduce || !("IntersectionObserver" in window)) {
      node.textContent = target + suffix;
      return;
    }
    var started = false;
    var counter = new IntersectionObserver(function (entries) {
      if (!entries[0].isIntersecting || started) return;
      started = true;
      var start = performance.now();
      function tick(now) {
        var p = Math.min(1, (now - start) / 1000);
        var eased = 1 - Math.pow(1 - p, 3);
        node.textContent = Math.round(target * eased) + suffix;
        if (p < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
      counter.disconnect();
    }, { threshold: 0.6 });
    counter.observe(node);
  });
})();
