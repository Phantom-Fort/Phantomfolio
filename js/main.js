/* =========================================================================
   Ayomiposi Ayoola — portfolio behaviour
   Vanilla JS. Everything degrades gracefully without it.
   ========================================================================= */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia("(pointer: fine)").matches;

  /* ---------------------------------------------------------------------
     Nav: scrolled state, mobile menu, active link
     --------------------------------------------------------------------- */
  var nav = document.getElementById("nav");
  var toggle = document.getElementById("menu-toggle");
  var mobileMenu = document.getElementById("mobile-menu");

  function onScrollNav() {
    if (window.scrollY > 24) nav.classList.add("scrolled");
    else nav.classList.remove("scrolled");
  }
  onScrollNav();

  function closeMenu() {
    if (!mobileMenu || mobileMenu.hidden) return;
    mobileMenu.hidden = true;
    document.body.classList.remove("menu-open");
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Open menu");
  }

  if (toggle && mobileMenu) {
    toggle.addEventListener("click", function () {
      var open = toggle.getAttribute("aria-expanded") === "true";
      if (open) {
        closeMenu();
      } else {
        mobileMenu.hidden = false;
        document.body.classList.add("menu-open");
        toggle.setAttribute("aria-expanded", "true");
        toggle.setAttribute("aria-label", "Close menu");
      }
    });
    mobileMenu.addEventListener("click", function (e) {
      if (e.target.closest("a")) closeMenu();
    });
    window.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeMenu();
    });
  }

  /* Scroll progress */
  var progress = document.getElementById("progress-bar");
  var ticking = false;
  var setActive = function () {};

  function updateProgress() {
    var doc = document.documentElement;
    var max = doc.scrollHeight - window.innerHeight;
    var pct = max > 0 ? (window.scrollY / max) * 100 : 0;
    if (progress) progress.style.width = pct.toFixed(2) + "%";
    onScrollNav();
    setActive();
    ticking = false;
  }

  window.addEventListener(
    "scroll",
    function () {
      if (!ticking) {
        window.requestAnimationFrame(updateProgress);
        ticking = true;
      }
    },
    { passive: true }
  );
  updateProgress();

  /* Active section highlighting */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll(".nav-links a"));
  var sections = navLinks
    .map(function (a) {
      var id = a.getAttribute("href");
      return id && id.charAt(0) === "#" ? document.querySelector(id) : null;
    })
    .filter(Boolean);

  if (sections.length) {
    var activeId = null;
    setActive = function () {
      var probe = window.scrollY + window.innerHeight * 0.34;
      var current = null;
      for (var i = 0; i < sections.length; i++) {
        var top = sections[i].getBoundingClientRect().top + window.scrollY;
        if (top <= probe) current = sections[i];
      }
      var id = current ? current.id : null;
      if (id === activeId) return;
      activeId = id;
      navLinks.forEach(function (link) {
        link.classList.toggle("active", link.getAttribute("href") === "#" + id);
      });
    };
  }

  /* ---------------------------------------------------------------------
     Reveal on scroll
     --------------------------------------------------------------------- */
  var reveals = Array.prototype.slice.call(document.querySelectorAll(".reveal"));

  if (!("IntersectionObserver" in window) || reduceMotion) {
    reveals.forEach(function (el) {
      el.classList.add("in");
    });
  } else {
    var revealObserver = new IntersectionObserver(
      function (entries, obs) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          var el = entry.target;
          var siblings = el.parentElement
            ? Array.prototype.slice.call(el.parentElement.querySelectorAll(":scope > .reveal"))
            : [];
          var index = siblings.indexOf(el);
          el.style.setProperty("--d", Math.min(index < 0 ? 0 : index, 4) * 70 + "ms");
          el.classList.add("in");
          obs.unobserve(el);
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 }
    );
    reveals.forEach(function (el) {
      revealObserver.observe(el);
    });
  }

  /* ---------------------------------------------------------------------
     Count-up statistics
     --------------------------------------------------------------------- */
  var counters = Array.prototype.slice.call(document.querySelectorAll(".count"));
  var canAnimate = "IntersectionObserver" in window && !reduceMotion;

  function settleCounter(el) {
    var target = parseInt(el.getAttribute("data-count"), 10);
    if (isNaN(target)) return;
    el.textContent = target.toLocaleString("en-US");
  }

  if (!canAnimate) {
    counters.forEach(settleCounter);
  } else {
    var countObserver = new IntersectionObserver(
      function (entries, obs) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          var el = entry.target;
          var target = parseInt(el.getAttribute("data-count"), 10) || 0;
          var start = performance.now();
          var duration = 1100;
          function step(now) {
            var t = Math.min((now - start) / duration, 1);
            var eased = 1 - Math.pow(1 - t, 3);
            el.textContent = Math.round(target * eased).toLocaleString("en-US");
            if (t < 1) window.requestAnimationFrame(step);
          }
          window.requestAnimationFrame(step);
          obs.unobserve(el);
        });
      },
      { threshold: 0.6 }
    );
    counters.forEach(function (el) {
      countObserver.observe(el);
    });
  }

  /* ---------------------------------------------------------------------
     Contribution heatmap
     --------------------------------------------------------------------- */
  var heatmap = document.getElementById("heatmap");
  var contrib = window.PHANTOM_CONTRIB;

  function levelFor(n) {
    if (n <= 0) return 0;
    if (n <= 2) return 1;
    if (n <= 5) return 2;
    if (n <= 9) return 3;
    return 4;
  }

  if (heatmap && contrib && Array.isArray(contrib.counts)) {
    var start = new Date(contrib.start + "T00:00:00");
    var startDay = start.getDay(); // 0 = Sunday
    var frag = document.createDocumentFragment();
    var cellCount = startDay + contrib.counts.length;
    var padded = Math.ceil(cellCount / 7) * 7;

    for (var p = 0; p < padded; p++) {
      var i = p - startDay;
      var cell = document.createElement("i");
      if (i < 0 || i >= contrib.counts.length) {
        cell.className = "is-empty";
      } else {
        var n = contrib.counts[i];
        var date = new Date(start.getTime() + i * 86400000);
        cell.setAttribute("data-level", String(levelFor(n)));
        cell.title =
          n +
          (n === 1 ? " contribution on " : " contributions on ") +
          date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
        cell.setAttribute("aria-hidden", "true");
      }
      frag.appendChild(cell);
    }
    heatmap.appendChild(frag);

    var totalEl = document.getElementById("contrib-total");
    if (totalEl) {
      totalEl.textContent = contrib.total.toLocaleString("en-US") + " contributions in the last year";
    }
    var rangeEl = document.getElementById("contrib-range");
    if (rangeEl) {
      var end = new Date(start.getTime() + (contrib.counts.length - 1) * 86400000);
      var fmt = { month: "short", year: "numeric" };
      rangeEl.textContent =
        start.toLocaleDateString("en-US", fmt) + " — " + end.toLocaleDateString("en-US", fmt);
    }
  }

  /* ---------------------------------------------------------------------
     GitHub: hydrate repository cards with live metadata
     --------------------------------------------------------------------- */
  var repoCards = Array.prototype.slice.call(document.querySelectorAll(".repo[data-repo]"));

  function shortDate(iso) {
    var d = new Date(iso);
    return d.toLocaleDateString("en-US", { month: "short", year: "numeric" });
  }

  function hydrate(card, data) {
    if (!data) return;
    var desc = card.querySelector(".repo-desc");
    if (desc && data.description) desc.textContent = data.description;

    var stars = card.querySelector("[data-stars]");
    if (stars) {
      var count = data.stargazers_count || 0;
      stars.textContent = "★ " + count;
    }

    var lang = card.querySelector("[data-lang]");
    if (lang && data.language) lang.textContent = data.language;

    var updated = card.querySelector("[data-updated]");
    if (updated && data.pushed_at) updated.textContent = "updated " + shortDate(data.pushed_at);
  }

  function githubFetch(path) {
    return fetch(path, {
      headers: { Accept: "application/vnd.github+json" },
      cache: "no-store"
    }).then(function (res) {
      if (!res.ok) throw new Error("GitHub API " + res.status);
      return res.json();
    });
  }

  if (repoCards.length && "fetch" in window) {
    var load = Promise.all([
      githubFetch("https://api.github.com/users/Phantom-Fort").catch(function () {
        return null;
      }),
      githubFetch("https://api.github.com/repos/Phantix-Labs-Ltd/Phantix-Pentest-Agent").catch(function () {
        return null;
      })
    ]);

    load
      .then(function (results) {
        var user = results[0];
        var agentRepo = results[1];

        if (user && typeof user.public_repos === "number") {
          var repoStat = document.querySelector('[data-live="repos"]');
          if (repoStat) repoStat.textContent = user.public_repos;
          var allLink = document.querySelector(".repo-cta-text");
          if (allLink) allLink.textContent = "All " + user.public_repos + " repositories";
        }

        var requests = repoCards.map(function (card) {
          var full = card.getAttribute("data-repo");
          var preloaded =
            full === "Phantix-Labs-Ltd/Phantix-Pentest-Agent" ? agentRepo : null;
          if (preloaded) {
            hydrate(card, preloaded);
            return Promise.resolve();
          }
          return githubFetch("https://api.github.com/repos/" + full)
            .then(function (data) {
              hydrate(card, data);
            })
            .catch(function () {});
        });

        return Promise.all(requests);
      })
      .then(function () {
        var sync = document.getElementById("repo-sync");
        if (sync) sync.textContent = "synced live from GitHub";
      })
      .catch(function () {
        /* static metadata already rendered — nothing to do */
      });
  }

  /* ---------------------------------------------------------------------
     Pointer glow on project cards
     --------------------------------------------------------------------- */
  if (finePointer && !reduceMotion) {
    Array.prototype.slice.call(document.querySelectorAll(".project, .repo")).forEach(function (card) {
      card.addEventListener("pointermove", function (e) {
        var rect = card.getBoundingClientRect();
        card.style.setProperty("--mx", e.clientX - rect.left + "px");
        card.style.setProperty("--my", e.clientY - rect.top + "px");
      });
    });
  }

  /* ---------------------------------------------------------------------
     Certificate lightbox
     --------------------------------------------------------------------- */
  var lightbox = document.getElementById("lightbox");
  var lightboxImg = document.getElementById("lightbox-img");
  var lightboxCaption = document.getElementById("lightbox-caption");
  var lightboxClose = document.getElementById("lightbox-close");
  var lastFocused = null;

  function openLightbox(src, caption, alt) {
    if (!lightbox) return;
    lastFocused = document.activeElement;
    lightboxImg.src = src;
    lightboxImg.alt = alt || caption || "Certificate";
    lightboxCaption.textContent = caption || "";
    lightbox.hidden = false;
    document.body.style.overflow = "hidden";
    lightboxClose.focus();
  }

  function closeLightbox() {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    lightboxImg.src = "";
    document.body.style.overflow = "";
    if (lastFocused) lastFocused.focus();
  }

  Array.prototype.slice.call(document.querySelectorAll(".cert")).forEach(function (btn) {
    btn.addEventListener("click", function () {
      var img = btn.querySelector("img");
      openLightbox(
        btn.getAttribute("data-cert"),
        btn.getAttribute("data-caption"),
        img ? img.alt : ""
      );
    });
  });

  if (lightbox) {
    lightboxClose.addEventListener("click", closeLightbox);
    lightbox.addEventListener("click", function (e) {
      if (e.target === lightbox) closeLightbox();
    });
    window.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeLightbox();
    });
  }

  /* ---------------------------------------------------------------------
     Copy email + toast
     --------------------------------------------------------------------- */
  var copyBtn = document.getElementById("copy-email");
  var toast = null;

  function showToast(message) {
    if (!toast) {
      toast = document.createElement("div");
      toast.className = "toast";
      toast.setAttribute("role", "status");
      document.body.appendChild(toast);
    }
    toast.textContent = message;
    requestAnimationFrame(function () {
      toast.classList.add("show");
    });
    window.clearTimeout(showToast._t);
    showToast._t = window.setTimeout(function () {
      toast.classList.remove("show");
    }, 2200);
  }

  if (copyBtn) {
    copyBtn.addEventListener("click", function () {
      var email = copyBtn.getAttribute("data-email") || "";
      function done() {
        var original = copyBtn.textContent;
        copyBtn.textContent = "Copied ✓";
        showToast("Email copied to clipboard");
        window.setTimeout(function () {
          copyBtn.textContent = original;
        }, 2000);
      }
      function fallback() {
        window.prompt("Copy my email address:", email);
      }
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(email).then(done).catch(fallback);
      } else {
        fallback();
      }
    });
  }

  /* ---------------------------------------------------------------------
     Odds and ends
     --------------------------------------------------------------------- */
  var year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

  /* Smooth-scroll fallback for browsers without CSS scroll-behavior */
  if (!("scrollBehavior" in document.documentElement.style) && !reduceMotion) {
    Array.prototype.slice.call(document.querySelectorAll('a[href^="#"]')).forEach(function (link) {
      link.addEventListener("click", function (e) {
        var target = document.querySelector(link.getAttribute("href"));
        if (!target) return;
        e.preventDefault();
        window.scrollTo(0, target.getBoundingClientRect().top + window.pageYOffset - 84);
      });
    });
  }
})();
