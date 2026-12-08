(function () {
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var passage = document.getElementById("passage");
  var world = document.getElementById("world");
  var being = document.getElementById("being");
  var iris = document.getElementById("iris");
  var rings = document.getElementById("rings");
  var meta = document.getElementById("meta");
  var scrub = document.getElementById("scrub");
  var nav = document.getElementById("nav");
  var scenes = [].slice.call(document.querySelectorAll("[data-scene]"));
  var spans = [
    [0, 0.16],
    [0.14, 0.34],
    [0.32, 0.52],
    [0.5, 0.66],
    [0.7, 1]
  ];
  var names = ["01 · семя", "02 · ближе", "03 · лицо", "04 · внутрь", "05 · свет"];

  function clamp(n, a, b) { return Math.max(a, Math.min(b, n)); }
  function smooth(t) { return t * t * (3 - 2 * t); }
  function fade(p, start, end, edge, holdEnd) {
    if (p < start || p > end) return 0;
    var inn = p < start + edge ? (start === 0 ? 1 : (p - start) / edge) : 1;
    var out = !holdEnd && p > end - edge ? (end - p) / edge : 1;
    return clamp(Math.min(inn, out), 0, 1);
  }

  function render() {
    if (!passage) return;
    var travel = Math.max(1, passage.offsetHeight - window.innerHeight);
    var p = clamp((window.scrollY - passage.offsetTop) / travel, 0, 1);
    var max = document.documentElement.scrollHeight - window.innerHeight;
    if (scrub && max > 0) scrub.style.transform = "scaleX(" + (window.scrollY / max) + ")";
    if (nav) nav.classList.toggle("is-solid", window.scrollY > 24);
    if (reduce) return;

    var worldOpacity = p < 0.08 ? 1 : p < 0.42 ? 1 - (p - 0.08) / 0.34 : 0;
    world.style.opacity = worldOpacity.toFixed(3);
    world.style.transform = "scale(" + (1.08 + p * 0.22).toFixed(3) + ")";

    var scale = 0.1;
    var radius = 50;
    var opacity = 1;
    if (p < 0.14) {
      scale = 0.18 + (p / 0.14) * 0.08;
    } else if (p < 0.36) {
      var e = smooth((p - 0.14) / 0.22);
      scale = 0.26 + e * 0.9;
      radius = 50 - e * 38;
    } else if (p < 0.58) {
      var e2 = smooth((p - 0.36) / 0.22);
      scale = 1.1 + e2 * 2.1;
      radius = 12 * (1 - e2);
    } else if (p < 0.76) {
      var e3 = (p - 0.58) / 0.18;
      scale = 3.2 + e3 * 4;
      radius = 0;
      opacity = 1 - e3;
    } else {
      scale = 7;
      radius = 0;
      opacity = 0;
    }
    being.style.opacity = opacity.toFixed(3);
    being.style.borderRadius = radius.toFixed(1) + "%";
    being.style.transform = "translate(-50%, -50%) scale(" + scale.toFixed(3) + ")";

    var light = clamp((p - 0.55) / 0.2, 0, 1);
    iris.style.opacity = light.toFixed(3);
    iris.style.transform = "translate(-50%, -50%) scale(" + (0.15 + light * 1.7).toFixed(3) + ")";
    rings.style.opacity = String(clamp((p - 0.5) / 0.18, 0, 1) * (1 - clamp((p - 0.86) / 0.12, 0, 1)));
    [].slice.call(rings.querySelectorAll("circle")).forEach(function (circle, i) {
      var pulse = 1 + light * (0.15 + i * 0.08) + Math.sin(p * 18 + i) * 0.02;
      circle.style.transform = "scale(" + pulse.toFixed(3) + ")";
      circle.style.transformOrigin = "50px 50px";
    });

    var active = 0;
    scenes.forEach(function (scene, i) {
      var span = spans[i];
      var o = fade(p, span[0], span[1], 0.045, i === scenes.length - 1);
      var local = clamp((p - span[0]) / (span[1] - span[0]), 0, 1);
      scene.style.opacity = o.toFixed(3);
      scene.style.transform = "translate3d(0," + ((0.5 - local) * 28).toFixed(1) + "px,0)";
      scene.style.visibility = o < 0.04 ? "hidden" : "visible";
      if (o > 0.4) active = i;
    });
    if (meta) meta.textContent = names[active];
  }

  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      render();
      ticking = false;
    });
  }
  render();
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
})();
