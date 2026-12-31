/* PULP — motion
   One motion language: everything moves like liquid — eased scrub, waves at the
   edges of each colour field, and a pour-out curtain between pages.
   Every effect degrades to plain scrolling without JS, GSAP or Lenis. */

(function () {
  "use strict";

  var doc = document.documentElement;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var gsap = window.gsap;
  var ScrollTrigger = window.ScrollTrigger;
  var hasGsap = !!(gsap && ScrollTrigger);

  if (hasGsap) gsap.registerPlugin(ScrollTrigger);
  doc.classList.add("is-ready");

  /* ---------- smooth scroll ---------- */

  var lenis = null;
  if (typeof window.Lenis === "function" && !reduce) {
    lenis = new window.Lenis({
      duration: 1.05,
      smoothWheel: true,
      syncTouch: false,
      touchMultiplier: 1.6,
    });

    if (hasGsap) {
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(function (time) {
        lenis.raf(time * 1000);
      });
      gsap.ticker.lagSmoothing(0);
    } else {
      var raf = function (time) {
        lenis.raf(time);
        requestAnimationFrame(raf);
      };
      requestAnimationFrame(raf);
    }
  }

  /* ---------- page-to-page pour ---------- */

  var overlay = document.querySelector(".pour-out");
  var panels = overlay ? Array.prototype.slice.call(overlay.querySelectorAll(".pour-out__panel")) : [];

  function pourIn() {
    if (!overlay || !hasGsap || reduce || !panels.length) return;
    overlay.style.pointerEvents = "auto";
    gsap.set(panels, { yPercent: 0 });
    gsap.to(panels, {
      yPercent: -101,
      duration: 0.9,
      ease: "power3.inOut",
      stagger: 0.06,
      onComplete: function () {
        overlay.style.pointerEvents = "none";
        gsap.set(panels, { yPercent: 100 });
      },
    });
  }

  function pourOut(href) {
    if (!overlay || !hasGsap || reduce || !panels.length) {
      window.location.href = href;
      return;
    }
    try {
      sessionStorage.setItem("pulp-nav", "1");
    } catch (err) {}
    if (lenis) lenis.stop();
    overlay.style.pointerEvents = "auto";
    gsap.to(panels, {
      yPercent: 0,
      duration: 0.75,
      ease: "power3.inOut",
      stagger: 0.05,
      onComplete: function () {
        window.location.href = href;
      },
    });
  }

  var arrived = false;
  try {
    arrived = sessionStorage.getItem("pulp-nav") === "1";
    sessionStorage.removeItem("pulp-nav");
  } catch (err) {}

  if (arrived) pourIn();

  document.addEventListener("click", function (event) {
    var link = event.target.closest ? event.target.closest("a") : null;
    if (!link) return;
    var href = link.getAttribute("href");
    if (!href || href.charAt(0) === "#" || href.indexOf("http") === 0 || href.indexOf("mailto") === 0) return;
    if (link.target === "_blank") return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.button > 0) return;
    event.preventDefault();
    pourOut(link.href);
  });

  window.addEventListener("pageshow", function (event) {
    if (event.persisted && lenis) lenis.start();
  });

  /* ---------- in-page anchors ---------- */

  document.addEventListener("click", function (event) {
    var link = event.target.closest ? event.target.closest('a[href^="#"]') : null;
    if (!link) return;
    var id = link.getAttribute("href");
    if (id.length < 2) return;
    var target = document.querySelector(id);
    if (!target) return;
    event.preventDefault();
    if (lenis) lenis.scrollTo(target, { offset: -40 });
    else target.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
  });

  if (!hasGsap) return;

  /* ---------- hero ---------- */

  if (!reduce) {
    var fruit = gsap.utils.toArray(".fruit");
    var heroMark = document.querySelector(".hero__mark");

    if (heroMark) {
      var intro = gsap.timeline({ defaults: { ease: "power3.out" } });
      intro.from(".hero__mark", { scale: 0.9, yPercent: 6, autoAlpha: 0, duration: 1.25 }, 0);
      if (fruit.length) {
        intro.from(
          fruit,
          { autoAlpha: 0, scale: 0.82, duration: 1.1, stagger: 0.11, ease: "power4.out" },
          0.25
        );
      }
      intro.from(".hero__under > *", { y: 22, autoAlpha: 0, duration: 0.9, stagger: 0.1 }, 0.6);
    }

    /* fruit parallax on scroll */
    gsap.to(".fruit--straw", {
      yPercent: -46,
      rotate: -26,
      ease: "none",
      scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: 0.6 },
    });
    gsap.to(".fruit--berries", {
      yPercent: -70,
      rotate: 22,
      ease: "none",
      scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: 1 },
    });
    gsap.to(".fruit--lime", {
      yPercent: -30,
      rotate: 14,
      ease: "none",
      scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: 0.9 },
    });
    gsap.to(".fruit--leaf", {
      yPercent: -90,
      ease: "none",
      scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: 1.2 },
    });

    /* reactive hero: the fruit leans toward the pointer */
    if (fine && fruit.length) {
      var setters = fruit.map(function (el, i) {
        return {
          x: gsap.quickTo(el, "x", { duration: 1.1, ease: "power3.out" }),
          y: gsap.quickTo(el, "y", { duration: 1.1, ease: "power3.out" }),
          depth: 14 + i * 9,
        };
      });
      window.addEventListener(
        "pointermove",
        function (event) {
          var nx = event.clientX / window.innerWidth - 0.5;
          var ny = event.clientY / window.innerHeight - 0.5;
          setters.forEach(function (s) {
            s.x(nx * s.depth * 2);
            s.y(ny * s.depth * 1.6);
          });
        },
        { passive: true }
      );
    }

    /* scroll speed turns into motion blur on the floating fruit */
    if (lenis && fruit.length) {
      var baseBlur = fruit.map(function (el) {
        return parseFloat(el.getAttribute("data-blur") || "0");
      });
      gsap.ticker.add(function () {
        var k = Math.min(Math.abs(lenis.velocity || 0) / 38, 1);
        for (var i = 0; i < fruit.length; i++) {
          var b = baseBlur[i] + k * (i + 1) * 2.4;
          fruit[i].style.filter = "blur(" + b.toFixed(2) + "px)";
        }
      });
    }
  }

  /* ---------- scroll reveals: content rises out of a liquid edge ---------- */

  gsap.utils.toArray(".rise").forEach(function (el) {
    if (reduce) return;
    gsap.fromTo(
      el,
      { clipPath: "inset(0 0 100% 0)", y: 18 },
      {
        clipPath: "inset(0 0 0% 0)",
        y: 0,
        duration: 1.15,
        ease: "power3.out",
        scrollTrigger: { trigger: el, start: "top 88%", once: true },
      }
    );
  });

  /* ---------- cans lean and breathe ---------- */

  gsap.utils.toArray(".can").forEach(function (can, i) {
    gsap.to(can, {
      yPercent: -8,
      rotate: i % 2 ? -3.5 : 4,
      ease: "none",
      scrollTrigger: {
        trigger: can.parentElement,
        start: "top bottom",
        end: "bottom top",
        scrub: 0.8,
      },
    });

    if (fine) {
      var wrap = can.parentElement;
      wrap.style.perspective = "900px";
      var ry = gsap.quickTo(can, "rotationY", { duration: 0.8, ease: "power3.out" });
      var rx = gsap.quickTo(can, "rotationX", { duration: 0.8, ease: "power3.out" });
      wrap.addEventListener(
        "pointermove",
        function (event) {
          var box = wrap.getBoundingClientRect();
          ry(((event.clientX - box.left) / box.width - 0.5) * 26);
          rx(((event.clientY - box.top) / box.height - 0.5) * -18);
        },
        { passive: true }
      );
      wrap.addEventListener("pointerleave", function () {
        ry(0);
        rx(0);
      });
    }
  });

  /* ---------- flavour list ---------- */

  var flavours = gsap.utils.toArray(".flavour");
  flavours.forEach(function (row) {
    var can = row.querySelector(".can-figure");
    if (can) {
      gsap.set(can, { yPercent: -42, opacity: 0 });
      row.addEventListener("pointerenter", function () {
        gsap.to(can, { opacity: 1, yPercent: -50, duration: 0.6, ease: "power3.out" });
      });
      row.addEventListener("pointerleave", function () {
        gsap.to(can, { opacity: 0, yPercent: -42, duration: 0.45, ease: "power2.in" });
      });
    }
  });

  /* ---------- the top bar turns pale over the dark fields ---------- */

  var topBar = document.querySelector(".top");
  if (topBar) {
    gsap.utils.toArray(".field--berry, .field--berry-deep").forEach(function (field) {
      ScrollTrigger.create({
        trigger: field,
        start: "top 48px",
        end: "bottom 48px",
        onToggle: function (self) {
          topBar.classList.toggle("top--light", self.isActive);
        },
      });
    });
  }

  /* ---------- liquid edges breathe ---------- */

  if (!reduce) {
    gsap.utils.toArray(".pour").forEach(function (wave, i) {
      gsap.to(wave, {
        xPercent: i % 2 ? -3.5 : 3.5,
        ease: "sine.inOut",
        repeat: -1,
        yoyo: true,
        duration: 7 + i * 1.6,
      });
    });
  }

  /* ---------- juice cursor ---------- */

  if (fine && !reduce) {
    var blob = document.createElement("div");
    blob.className = "juice-cursor";
    document.body.appendChild(blob);
    var cx = gsap.quickTo(blob, "x", { duration: 0.5, ease: "power3.out" });
    var cy = gsap.quickTo(blob, "y", { duration: 0.5, ease: "power3.out" });
    var shown = false;

    window.addEventListener(
      "pointermove",
      function (event) {
        cx(event.clientX);
        cy(event.clientY);
        if (!shown) {
          shown = true;
          gsap.to(blob, { scale: 1, duration: 0.4, ease: "power3.out" });
        }
      },
      { passive: true }
    );

    document.querySelectorAll("a, button, .flavour").forEach(function (el) {
      el.addEventListener("pointerenter", function () {
        gsap.to(blob, { scale: 2.1, opacity: 0.3, duration: 0.35 });
      });
      el.addEventListener("pointerleave", function () {
        gsap.to(blob, { scale: 1, opacity: 0.55, duration: 0.35 });
      });
    });
  }

  /* ---------- newsletter ---------- */

  var form = document.querySelector(".newsletter");
  if (form) {
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var button = form.querySelector("button");
      var field = form.querySelector("input");
      if (!button || !field || !field.value) return;
      button.textContent = "See you Monday";
      field.value = "";
    });
  }

  ScrollTrigger.refresh();
})();
