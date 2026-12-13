/* Sikder — portfolio interactions & motion */
(function () {
  "use strict";

  var root = document.documentElement;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var gsap = window.gsap;
  var ScrollTrigger = window.ScrollTrigger;
  var motion = !!gsap && !!ScrollTrigger && !reduced;
  var lenis = null;

  /* ------------------------------------------------------------------------
     Work data — edit this list to add or change projects.
     ------------------------------------------------------------------------ */
  var WORK = [
    {
      type: "video",
      title: "Voyager 1: Beyond Everything",
      sub: "Documentary · Space science",
      desc: "An interstellar documentary about humanity's farthest spacecraft. Rhythmic pacing, telemetry-style HUD graphics, restored archival footage and custom typography.",
      role: "Lead editor, motion graphics, narrative sequencing",
      tools: "Premiere Pro, After Effects, Photoshop",
      image: "assets/design/voyager-thumbnail-2.webp",
      url: "https://www.youtube.com/watch?v=mZSs4lW9-n8"
    },
    {
      type: "video",
      title: "Uttar Pradesh: Governance & Reality",
      sub: "Investigative documentary",
      desc: "A fast-paced investigative documentary on administration, infrastructure and policy in Uttar Pradesh, cut with tension and sharp editorial rhythm.",
      role: "Timeline assembly, editorial pacing, archival curation",
      tools: "Premiere Pro, After Effects, Photoshop",
      image: "assets/design/uttar-pradesh-thumbnail.webp",
      url: "https://www.youtube.com/watch?v=Ukf5jY53J3Y"
    },
    {
      type: "video",
      title: "India Needs Jobs: Economic Dilemma",
      sub: "Data-driven documentary",
      desc: "An analytical documentary that breaks down employment data and demographic pressure with custom animated charts and text call-outs.",
      role: "Editing, data visualisation, motion infographics",
      tools: "Premiere Pro, After Effects, Photoshop",
      image: "assets/design/india-needs-jobs-thumbnail.webp",
      url: "https://www.youtube.com/watch?v=wc0twYCiIvw"
    },
    {
      type: "video",
      title: "Why Nobody Talks About the Closest Black Hole to Us",
      sub: "Documentary · Space science",
      desc: "A space documentary about the closest known black hole to Earth and why it gets so little attention.",
      role: "Video editing",
      tools: "Premiere Pro, After Effects",
      image: "assets/thumbnails/closest-black-hole.jpg",
      url: "https://www.youtube.com/watch?v=qT1RwhQDpsU"
    },
    {
      type: "thumb",
      title: "Humanity's Farthest Journey",
      sub: "Voyager 1 · Variant A",
      desc: "Space documentary thumbnail with focused lighting on the spacecraft, cinematic dust and bold distressed type.",
      role: "Composition, matte painting",
      tools: "Photoshop",
      image: "assets/thumbnails/thumb_farthest_human_object.webp"
    },
    {
      type: "thumb",
      title: "Humanity's Farthest Journey",
      sub: "Voyager 1 · Variant B",
      desc: "A deeper, more existential take on the same video, built around cosmic dust and a clear typographic hierarchy.",
      role: "Composition, layout",
      tools: "Photoshop",
      image: "assets/thumbnails/thumb_beyond_everything.webp"
    },
    {
      type: "thumb",
      title: "Humanity's Farthest Journey",
      sub: "Voyager 1 · Variant C",
      desc: "A third direction for the Voyager 1 video, leading with the spacecraft's extraordinary distance from Earth.",
      role: "Thumbnail design, composition",
      tools: "Photoshop",
      image: "assets/design/voyager-thumbnail-3.webp"
    },
    {
      type: "thumb",
      title: "The Reality of Yogi's Uttar Pradesh",
      sub: "Political documentary",
      desc: "Documentary portrait with high micro-contrast and provocative editorial framing.",
      role: "Portrait composite, typography",
      tools: "Photoshop",
      image: "assets/thumbnails/thumb_reality_of_yogi.webp"
    },
    {
      type: "thumb",
      title: "Why Can't India Create Enough Jobs?",
      sub: "Economy · Variant A",
      desc: "High-impact thumbnail on India's job crisis with bold red type and emotional portraiture.",
      role: "Thumbnail design, composition",
      tools: "Photoshop",
      image: "assets/thumbnails/thumb_no_jobs.webp"
    },
    {
      type: "thumb",
      title: "Why Can't India Create Enough Jobs?",
      sub: "Economy · Variant B",
      desc: "An alternate take using distressed red typography and a curtain-reveal composition.",
      role: "Thumbnail design, portrait composite",
      tools: "Photoshop",
      image: "assets/thumbnails/thumb_unemployment_crisis.webp"
    },
    {
      type: "thumb",
      title: "Sherman: The Real Story",
      sub: "Reality Check · Variant A",
      desc: "Documentary thumbnail exploring the story behind the subject.",
      role: "Thumbnail design, composition",
      tools: "Photoshop",
      image: "assets/thumbnails/thumb_sherman_reality_check_1.webp"
    },
    {
      type: "thumb",
      title: "Sherman: The Real Story",
      sub: "Reality Check · Variant B",
      desc: "An alternate thumbnail for the same documentary.",
      role: "Thumbnail design, composition",
      tools: "Photoshop",
      image: "assets/thumbnails/thumb_sherman_reality_check_2.webp"
    }
  ];

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (m) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m];
    });
  }
  function pad(n) { return n < 10 ? "0" + n : "" + n; }
  function youtubeId(url) {
    var m = /(?:v=|youtu\.be\/|embed\/)([\w-]{11})/.exec(url || "");
    return m ? m[1] : null;
  }

  /* ------------------------------------------------------------------------
     Hero marquee
     ------------------------------------------------------------------------ */
  function buildMarquee() {
    var el = $("#marquee");
    if (!el) return;
    var imgs = WORK.map(function (w) { return w.image; });
    var rows = [imgs.filter(function (_, i) { return i % 2 === 0; }), imgs.filter(function (_, i) { return i % 2 === 1; })];
    el.innerHTML = rows.map(function (row) {
      var html = row.concat(row).map(function (src) {
        return '<img src="' + esc(src) + '" alt="" decoding="async" draggable="false">';
      }).join("");
      return '<div class="marquee-row">' + html + "</div>";
    }).join("");
  }

  /* ------------------------------------------------------------------------
     Thumbnail fan (Services card) — cycles through every thumbnail
     ------------------------------------------------------------------------ */
  function initFan() {
    var fan = $("#fan");
    if (!fan) return;
    var all = WORK.filter(function (w) { return w.type === "thumb"; });
    if (all.length < 4) return;
    // Deal the thumbnails out so variants of the same video never sit next to each other.
    var groups = {}, keys = [];
    all.forEach(function (w) { if (!groups[w.title]) { groups[w.title] = []; keys.push(w.title); } groups[w.title].push(w); });
    var thumbs = [];
    while (thumbs.length < all.length) {
      keys.forEach(function (k) { if (groups[k].length) thumbs.push(groups[k].shift()); });
    }
    fan.innerHTML = thumbs.map(function (w) {
      return '<img data-pos="in" src="' + esc(w.image) + '" alt="" decoding="async" draggable="false">';
    }).join("");
    var imgs = $$("img", fan);
    imgs.forEach(function (img) { if (img.decode) img.decode().catch(function () {}); });
    var n = imgs.length;
    var current = 0;
    var HOLD = 3200;
    // Resting poses. These must match the [data-pos] rules in site.css.
    var POSE = {
      front: { transform: "translate3d(0%, -3%, 0px) rotateY(0deg) rotate(0deg) scale(1.07)", filter: "brightness(1) saturate(1)" },
      right: { transform: "translate3d(45%, 5%, -120px) rotateY(-14deg) rotate(4deg) scale(0.9)", filter: "brightness(0.5) saturate(0.8)" },
      left: { transform: "translate3d(-45%, 5%, -120px) rotateY(14deg) rotate(-4deg) scale(0.9)", filter: "brightness(0.5) saturate(0.8)" },
      enter: { transform: "translate3d(80%, 9%, -240px) rotateY(-30deg) rotate(7deg) scale(0.82)", filter: "brightness(0.4) saturate(0.8)", opacity: 0 },
      exit: { transform: "translate3d(-80%, 9%, -240px) rotateY(30deg) rotate(-7deg) scale(0.82)", filter: "brightness(0.4) saturate(0.8)", opacity: 0 },
      swing: { transform: "translate3d(-108%, 1%, -60px) rotateY(26deg) rotate(-9deg) scale(0.95)", filter: "brightness(0.72) saturate(0.9)" }
    };
    var DUR = 1700;
    var EASE = "cubic-bezier(0.7, 0, 0.2, 1)";
    var HALF = "cubic-bezier(0.45, 0, 0.55, 1)";
    function kf(pose, extra) {
      var o = { transform: pose.transform, filter: pose.filter, opacity: pose.opacity === undefined ? 1 : pose.opacity };
      for (var k in extra) o[k] = extra[k];
      return o;
    }
    function at(i) { return imgs[((i % n) + n) % n]; }
    function place() {
      imgs.forEach(function (img, i) {
        var rel = (i - current + n) % n;
        img.setAttribute("data-pos", rel === 0 ? "front" : rel === 1 ? "right" : rel === n - 1 ? "left" : rel === n - 2 ? "out" : "in");
      });
    }
    place();
    if (reduced || !imgs[0].animate) return;

    // One step of the shuffle. The right card comes forward into the light while the front card
    // swings clear to the left and tucks in underneath; they swap depth at the halfway point,
    // when they no longer overlap, so nothing ever pops over anything else.
    function step() {
      current = (current + 1) % n;
      var newFront = at(current), oldFront = at(current - 1), oldLeft = at(current - 2), newRight = at(current + 1);
      place();
      oldFront.animate([{ zIndex: 4 }, { zIndex: 4, offset: 0.5 }, { zIndex: 1, offset: 0.5 }, { zIndex: 1 }], { duration: DUR });
      newFront.animate([kf(POSE.right), kf(POSE.front)], { duration: DUR, easing: EASE });
      oldFront.animate([kf(POSE.front, { easing: HALF }), kf(POSE.swing, { offset: 0.5, easing: HALF }), kf(POSE.left)], { duration: DUR });
      oldLeft.animate([kf(POSE.left), kf(POSE.exit)], { duration: DUR * 0.7, easing: EASE });
      newRight.animate([kf(POSE.enter), kf(POSE.right)], { duration: DUR, easing: EASE, delay: DUR * 0.15, fill: "backwards" });
    }

    // The first change comes shortly after the stack is seen, then one every HOLD.
    var timer = null, kick = null;
    function start() {
      if (timer || kick) return;
      kick = setTimeout(function () {
        kick = null;
        step();
        timer = setInterval(step, HOLD);
      }, 700);
    }
    function stop() { clearTimeout(kick); kick = null; clearInterval(timer); timer = null; }
    var inView = !("IntersectionObserver" in window);
    function sync() { if (inView && !document.hidden) start(); else stop(); }
    if (!inView) {
      new IntersectionObserver(function (entries) {
        inView = entries[entries.length - 1].isIntersecting;
        sync();
      }, { threshold: 0.2 }).observe(fan);
    }
    document.addEventListener("visibilitychange", sync);
    sync();
  }

  /* ------------------------------------------------------------------------
     Work slider
     ------------------------------------------------------------------------ */
  var slider = $("#slider");
  var track = $("#track");
  var progressBar = $("#progress-bar");
  var prevBtn = $("#prev");
  var nextBtn = $("#next");
  var viewToggle = $("#view-toggle");
  var tabs = $$(".tab");
  var pill = $(".tabs-pill");
  var filter = "video";
  var list = [];

  function cardsHTML() {
    return list.map(function (w, i) {
      var isVideo = w.type === "video";
      return (
        '<li><button class="card" type="button" data-i="' + i + '">' +
          '<span class="card-media">' +
            '<img src="' + esc(w.image) + '" alt="' + esc(w.title) + '" loading="lazy" decoding="async" draggable="false">' +
            '<span class="card-badge">' + (isVideo ? "Video edit" : "Thumbnail") + "</span>" +
            (isVideo ? '<span class="card-play" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg></span>' : "") +
          "</span>" +
          '<span class="card-meta">' +
            '<span><span class="card-title">' + esc(w.title) + "</span></span>" +
            '<span class="card-num">' + pad(i + 1) + " / " + pad(list.length) + "</span>" +
          "</span>" +
        "</button></li>"
      );
    }).join("");
  }

  function renderTrack() {
    list = WORK.filter(function (w) { return w.type === filter; });
    track.innerHTML = cardsHTML();
    track.scrollLeft = 0;
    updateProgress();
  }

  // "View all": the full list in its own scrolling panel, so the page itself never gets longer.
  var all = $("#all"), allGrid = $("#all-grid");

  function openAll() {
    if (!all || typeof all.showModal !== "function") return;
    $("#all-title").textContent = filter === "video" ? "All video edits" : "All thumbnails";
    $("#all-count").textContent = pad(list.length);
    allGrid.innerHTML = cardsHTML();
    all.showModal();
    $("#all-scroll").scrollTop = 0;
    if (lenis) lenis.stop();
    if (!motion) return;
    gsap.killTweensOf(all);
    gsap.fromTo(all, { opacity: 0 }, { opacity: 1, duration: 0.35, ease: "power2.out" });
    gsap.fromTo($$("li", allGrid), { opacity: 0, y: 28 }, { opacity: 1, y: 0, duration: 0.8, ease: "expo.out", stagger: 0.04, delay: 0.05 });
  }

  function closeAll() {
    if (!all || !all.open) return;
    var done = function () {
      all.close();
      if (motion) gsap.set(all, { clearProps: "opacity" });
      if (lenis) lenis.start();
    };
    if (motion) gsap.to(all, { opacity: 0, duration: 0.3, ease: "power2.in", onComplete: done });
    else done();
  }

  function updateProgress() {
    var max = track.scrollWidth - track.clientWidth;
    var frac = track.scrollWidth ? Math.min(1, track.clientWidth / track.scrollWidth) : 1;
    var p = max > 1 ? Math.min(1, Math.max(0, track.scrollLeft / max)) : 1;
    if (progressBar) progressBar.style.transform = "scaleX(" + (frac + (1 - frac) * p).toFixed(4) + ")";
    if (prevBtn) prevBtn.disabled = track.scrollLeft <= 2;
    if (nextBtn) nextBtn.disabled = max <= 2 || track.scrollLeft >= max - 2;
  }

  function movePill() {
    var active = $(".tab.is-active");
    if (!active || !pill) return;
    pill.style.width = active.offsetWidth + "px";
    pill.style.transform = "translateX(" + (active.offsetLeft - 5) + "px)";
  }

  function setFilter(next) {
    if (next === filter) return;
    filter = next;
    tabs.forEach(function (t) {
      var on = t.getAttribute("data-filter") === next;
      t.classList.toggle("is-active", on);
      t.setAttribute("aria-selected", on ? "true" : "false");
    });
    movePill();
    if (motion) {
      gsap.to(track, {
        opacity: 0, y: 16, duration: 0.25, ease: "power2.in",
        onComplete: function () {
          renderTrack();
          gsap.fromTo($$("li", track), { opacity: 0, y: 28 }, { opacity: 1, y: 0, duration: 0.8, ease: "expo.out", stagger: 0.06 });
          gsap.set(track, { opacity: 1, y: 0 });
          if (ScrollTrigger) ScrollTrigger.refresh();
        }
      });
    } else {
      renderTrack();
    }
  }

  function stepSize() {
    var li = $("li", track);
    if (!li) return track.clientWidth;
    return li.getBoundingClientRect().width + parseFloat(getComputedStyle(track).columnGap || 0);
  }

  function initSlider() {
    if (!track) return;
    $("#count-video").textContent = WORK.filter(function (w) { return w.type === "video"; }).length;
    $("#count-thumb").textContent = WORK.filter(function (w) { return w.type === "thumb"; }).length;
    renderTrack();
    movePill();

    tabs.forEach(function (t) {
      t.addEventListener("click", function () { setFilter(t.getAttribute("data-filter")); });
    });
    // Services cards jump to the Work section with the matching tab selected.
    $$("[data-work]").forEach(function (a) {
      a.addEventListener("click", function () { setFilter(a.getAttribute("data-work")); });
      // The whole card is clickable, not only its title.
      var card = a.closest(".service");
      if (card) card.addEventListener("click", function (e) { if (!e.target.closest("a")) a.click(); });
    });
    track.addEventListener("scroll", updateProgress, { passive: true });
    window.addEventListener("resize", function () { updateProgress(); movePill(); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(movePill);

    prevBtn.addEventListener("click", function () { track.scrollBy({ left: -stepSize(), behavior: reduced ? "auto" : "smooth" }); });
    nextBtn.addEventListener("click", function () { track.scrollBy({ left: stepSize(), behavior: reduced ? "auto" : "smooth" }); });

    // Mouse wheel over the cards slides them sideways, one card per notch.
    // At the first or last card the wheel is released, so the page carries on scrolling.
    var wheelLock = 0;
    track.addEventListener("wheel", function (e) {
      if (e.ctrlKey || Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
      var max = track.scrollWidth - track.clientWidth;
      var dir = e.deltaY > 0 ? 1 : -1;
      var now = Date.now();
      var busy = now < wheelLock;
      var atEnd = dir > 0 ? track.scrollLeft >= max - 2 : track.scrollLeft <= 2;
      if (max <= 2 || (atEnd && !busy)) return;
      e.preventDefault();
      e.stopPropagation();
      if (busy) return;
      wheelLock = now + 420;
      track.scrollBy({ left: dir * stepSize(), behavior: reduced ? "auto" : "smooth" });
    }, { passive: false });

    viewToggle.addEventListener("click", openAll);
    if (all) {
      $("#all-close").addEventListener("click", closeAll);
      all.addEventListener("cancel", function (e) { e.preventDefault(); closeAll(); });
      allGrid.addEventListener("click", function (e) {
        var card = e.target.closest(".card");
        if (card) openLightbox(parseInt(card.getAttribute("data-i"), 10), $(".card-media", card));
      });
    }

    // Mouse drag-to-scroll (touch uses native scrolling).
    var down = false, moved = false, startX = 0, startLeft = 0;
    track.addEventListener("pointerdown", function (e) {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      down = true; moved = false; startX = e.clientX; startLeft = track.scrollLeft;
    });
    window.addEventListener("pointermove", function (e) {
      if (!down) return;
      var dx = e.clientX - startX;
      if (!moved && Math.abs(dx) > 6) { moved = true; track.classList.add("is-dragging"); }
      if (moved) track.scrollLeft = startLeft - dx;
    });
    window.addEventListener("pointerup", function () {
      if (!down) return;
      down = false;
      if (!moved) return;
      // Settle on the nearest card, then hand control back to scroll-snap.
      var tRect = track.getBoundingClientRect();
      var padLeft = parseFloat(getComputedStyle(track).paddingLeft) || 0;
      var best = null, bestDist = Infinity;
      $$("li", track).forEach(function (li) {
        var d = li.getBoundingClientRect().left - tRect.left - padLeft;
        if (Math.abs(d) < bestDist) { bestDist = Math.abs(d); best = d; }
      });
      if (best !== null) track.scrollBy({ left: best, behavior: "smooth" });
      setTimeout(function () { track.classList.remove("is-dragging"); }, 420);
    });

    track.addEventListener("click", function (e) {
      var card = e.target.closest(".card");
      if (!card || moved) { moved = false; return; }
      openLightbox(parseInt(card.getAttribute("data-i"), 10), $(".card-media", card));
    });
  }

  /* ------------------------------------------------------------------------
     Lightbox
     ------------------------------------------------------------------------ */
  var lb = $("#lightbox");
  var lbMedia = $("#lb-media");
  var lbImg = $("#lb-img");
  var lbFrame = $("#lb-frame");
  var lbInfo = $("#lb-info");
  var lbIndex = 0;
  var frameTimer = null;

  function fillLightbox(i) {
    var w = list[i];
    lbIndex = i;
    clearTimeout(frameTimer);
    lbFrame.innerHTML = "";
    lbImg.src = w.image;
    lbImg.alt = w.title;
    $("#lb-cat").textContent = w.type === "video" ? "Video edit" : "Thumbnail";
    $("#lb-title").textContent = w.title;
    $("#lb-desc").textContent = w.desc;
    $("#lb-role").textContent = w.role;
    $("#lb-tools").textContent = w.tools;
    $("#lb-count").textContent = pad(i + 1) + " / " + pad(list.length);
    var link = $("#lb-link");
    link.href = w.url || w.image;
    $("span", link).textContent = w.url ? "Watch on YouTube" : "Open full size";
    var id = youtubeId(w.url);
    if (id) {
      frameTimer = setTimeout(function () {
        lbFrame.innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&rel=0" title="' + esc(w.title) +
          '" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>';
      }, motion ? 750 : 0);
    }
  }

  function openLightbox(i, sourceEl) {
    if (!lb || typeof lb.showModal !== "function") return;
    fillLightbox(i);
    lb.showModal();
    $("#lb-scroll").scrollTop = 0;
    if (lenis) lenis.stop();
    if (!motion) return;
    gsap.killTweensOf([lb, lbMedia, lbInfo]);
    gsap.fromTo(lb, { opacity: 0 }, { opacity: 1, duration: 0.35, ease: "power2.out" });
    var to = lbMedia.getBoundingClientRect();
    var from = sourceEl ? sourceEl.getBoundingClientRect() : null;
    if (from && to.width) {
      gsap.fromTo(lbMedia,
        { x: from.left - to.left, y: from.top - to.top, scaleX: from.width / to.width, scaleY: from.height / to.height, transformOrigin: "0 0" },
        { x: 0, y: 0, scaleX: 1, scaleY: 1, duration: 0.85, ease: "expo.out", clearProps: "transform" });
    }
    gsap.fromTo(lbInfo, { opacity: 0, y: 28 }, { opacity: 1, y: 0, duration: 0.8, ease: "expo.out", delay: 0.2 });
  }

  function closeLightbox() {
    if (!lb || !lb.open) return;
    clearTimeout(frameTimer);
    var done = function () {
      lbFrame.innerHTML = "";
      lb.close();
      if (motion) gsap.set(lb, { clearProps: "opacity" });
      if (lenis && !(all && all.open)) lenis.start();
    };
    if (motion) gsap.to(lb, { opacity: 0, duration: 0.3, ease: "power2.in", onComplete: done });
    else done();
  }

  function stepLightbox(dir) {
    var next = (lbIndex + dir + list.length) % list.length;
    if (!motion) { fillLightbox(next); return; }
    gsap.to([lbMedia, lbInfo], {
      opacity: 0, x: -24 * dir, duration: 0.22, ease: "power2.in",
      onComplete: function () {
        fillLightbox(next);
        gsap.fromTo([lbMedia, lbInfo], { opacity: 0, x: 24 * dir }, { opacity: 1, x: 0, duration: 0.6, ease: "expo.out", stagger: 0.05, clearProps: "transform" });
      }
    });
  }

  function initLightbox() {
    if (!lb) return;
    $("#lb-close").addEventListener("click", closeLightbox);
    $("#lb-prev").addEventListener("click", function () { stepLightbox(-1); });
    $("#lb-next").addEventListener("click", function () { stepLightbox(1); });
    lb.addEventListener("cancel", function (e) { e.preventDefault(); closeLightbox(); });
    lb.addEventListener("click", function (e) {
      if (e.target === lb || e.target.classList.contains("lb-inner") || e.target.classList.contains("lb-scroll")) closeLightbox();
    });
    lb.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") stepLightbox(1);
      if (e.key === "ArrowLeft") stepLightbox(-1);
    });
  }

  /* ------------------------------------------------------------------------
     Header, menu, anchors
     ------------------------------------------------------------------------ */
  var header = $("#header");
  var menuToggle = $("#menu-toggle");
  var menu = $("#menu");

  function setMenu(open) {
    root.classList.toggle("menu-open", open);
    menuToggle.setAttribute("aria-expanded", open ? "true" : "false");
    menuToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    menu.setAttribute("aria-hidden", open ? "false" : "true");
    document.body.style.overflow = open ? "hidden" : "";
    if (lenis) { if (open) lenis.stop(); else lenis.start(); }
  }

  function initHeader() {
    var lastY = window.scrollY;
    function onScroll() {
      var y = window.scrollY;
      header.classList.toggle("is-scrolled", y > 24);
      if (!root.classList.contains("menu-open")) {
        if (y > lastY + 4 && y > 320) header.classList.add("is-hidden");
        else if (y < lastY - 4 || y <= 320) header.classList.remove("is-hidden");
      }
      lastY = y;
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    menuToggle.addEventListener("click", function () { setMenu(!root.classList.contains("menu-open")); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && root.classList.contains("menu-open")) setMenu(false);
    });
    window.addEventListener("resize", function () {
      if (window.innerWidth > 860 && root.classList.contains("menu-open")) setMenu(false);
    });

    document.addEventListener("click", function (e) {
      var a = e.target.closest('a[href^="#"]');
      if (!a) return;
      var id = a.getAttribute("href").slice(1);
      var target = id ? document.getElementById(id) : null;
      if (!target) return;
      e.preventDefault();
      if (root.classList.contains("menu-open")) setMenu(false);
      var top = id === "top";
      if (lenis) {
        lenis.scrollTo(top ? 0 : target, { offset: top ? 0 : -(header.offsetHeight - 1), duration: 1.4 });
      } else {
        var y = top ? 0 : target.getBoundingClientRect().top + window.scrollY - header.offsetHeight + 1;
        window.scrollTo({ top: y, behavior: reduced ? "auto" : "smooth" });
      }
    });

    // Highlight the current section in the nav.
    if ("IntersectionObserver" in window) {
      var links = $$(".nav a");
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          links.forEach(function (l) { l.classList.toggle("is-current", l.getAttribute("href") === "#" + en.target.id); });
        });
      }, { rootMargin: "-45% 0px -50% 0px" });
      $$("main section[id]").forEach(function (s) { io.observe(s); });
    }
  }

  /* ------------------------------------------------------------------------
     Scroll motion
     ------------------------------------------------------------------------ */
  function initMotion() {
    if (!motion) return;
    gsap.registerPlugin(ScrollTrigger);

    if (window.Lenis) {
      lenis = new window.Lenis({ duration: 1.15, easing: function (t) { return Math.min(1, 1.001 - Math.pow(2, -10 * t)); } });
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(function (time) { lenis.raf(time * 1000); });
      gsap.ticker.lagSmoothing(0);
    }

    var lineSpans = $$(".line > span");
    gsap.set(lineSpans, { y: 0, yPercent: 115 });
    gsap.set("[data-reveal]", { y: 36 });
    gsap.set("[data-hero]", { y: 24 });

    // Hero intro — wait briefly for web fonts so the headline doesn't reflow mid-animation.
    var played = false;
    function playHero() {
      if (played) return;
      played = true;
      var tl = gsap.timeline({ delay: 0.1 });
      tl.to($$(".hero .line > span"), { yPercent: 0, duration: 1.35, ease: "expo.out", stagger: 0.12 })
        .to($$(".hero [data-hero]"), { opacity: 1, y: 0, duration: 1.1, ease: "expo.out", stagger: 0.09 }, 0.35);
    }
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(playHero);
    setTimeout(playHero, 1200);

    // Headline line reveals
    $$("[data-lines]").forEach(function (el) {
      gsap.to($$(".line > span", el), {
        yPercent: 0, duration: 1.25, ease: "expo.out", stagger: 0.11,
        scrollTrigger: { trigger: el, start: "top 86%", once: true }
      });
    });

    // Block reveals
    ScrollTrigger.batch("[data-reveal]", {
      start: "top 90%",
      once: true,
      onEnter: function (els) {
        gsap.to(els, { opacity: 1, y: 0, duration: 1.1, ease: "expo.out", stagger: 0.09, overwrite: true });
        els.forEach(function (el, i) {
          setTimeout(function () { el.classList.add("is-in"); }, i * 90);
        });
      }
    });

    // Image parallax
    $$("[data-parallax]").forEach(function (img) {
      gsap.fromTo(img, { yPercent: 0 }, {
        yPercent: -13, ease: "none",
        scrollTrigger: { trigger: img.parentElement, start: "top bottom", end: "bottom top", scrub: true }
      });
    });

    // Photos settle into place as they arrive: slightly zoomed in, easing back to rest.
    $$(".about-photo img, .service-media:not(.service-media--fan) > img").forEach(function (img) {
      gsap.fromTo(img, { scale: 1.14 }, {
        scale: 1, duration: 1.9, ease: "expo.out",
        scrollTrigger: { trigger: img.parentElement, start: "top 90%", once: true }
      });
    });

    // Hero text eases back and dims as the page scrolls past it.
    gsap.to(".hero > .container", {
      y: 48, opacity: 0.18, ease: "none",
      scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true }
    });

    // Marquee drifts slightly with scroll for depth
    gsap.to("#marquee", {
      xPercent: -4, ease: "none",
      scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true }
    });

    window.addEventListener("load", function () { ScrollTrigger.refresh(); });
  }

  /* ------------------------------------------------------------------------
     Copy email
     ------------------------------------------------------------------------ */
  function initCopy() {
    var btn = $("#copy-mail");
    if (!btn) return;
    btn.addEventListener("click", function () {
      var mail = btn.getAttribute("data-mail");
      var ok = function () {
        btn.textContent = "Copied";
        setTimeout(function () { btn.textContent = "Copy email"; }, 1800);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(mail).then(ok, function () { window.prompt("Copy email address:", mail); });
      } else {
        window.prompt("Copy email address:", mail);
      }
    });
  }

  /* ------------------------------------------------------------------------
     Boot
     ------------------------------------------------------------------------ */
  function boot() {
    buildMarquee();
    initFan();
    initSlider();
    initLightbox();
    initMotion();
    initHeader();
    initCopy();
    if (!motion) root.classList.remove("js");
    window.__siteReady = true;
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
