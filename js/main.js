(() => {
  const header = document.querySelector("[data-header]");
  const menuButton = document.querySelector("[data-menu-button]");
  const mobileNav = document.querySelector("[data-mobile-nav]");
  const toast = document.querySelector("[data-toast]");
  let toastTimer;

  // Preview links choose a visual without changing the saved default.
  const businessOptions = document.querySelector('[data-business-options]');
  if (businessOptions) {
    const requested = new URLSearchParams(location.search).get('business-visual');
    const allowed = ['panels', 'diamonds', 'ribbons'];
    const selected = allowed.includes(requested) ? requested : 'diamonds';
    businessOptions.querySelectorAll('[data-layout]').forEach(diagram => {
      diagram.hidden = diagram.dataset.layout !== selected;
    });
  }

  const setHeaderState = () => header.classList.toggle("scrolled", window.scrollY > 24);
  window.addEventListener("scroll", setHeaderState, { passive: true });
  setHeaderState();

  const closeMenu = () => {
    menuButton.classList.remove("open");
    menuButton.setAttribute("aria-expanded", "false");
    menuButton.setAttribute("aria-label", "メニューを開く");
    mobileNav.classList.remove("open");
  };

  menuButton.addEventListener("click", () => {
    const isOpen = menuButton.classList.toggle("open");
    mobileNav.classList.toggle("open", isOpen);
    menuButton.setAttribute("aria-expanded", String(isOpen));
    menuButton.setAttribute("aria-label", isOpen ? "メニューを閉じる" : "メニューを開く");
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menuButton.classList.contains("open")) {
      closeMenu();
      menuButton.focus();
    }
  });
  const desktopBreakpoint = document.body.classList.contains('editorial-site') ? 1400 : 1280;
  window.matchMedia(`(min-width: ${desktopBreakpoint}px)`).addEventListener("change", (event) => {
    if (event.matches) closeMenu();
  });

  const showToast = (message) => {
    toast.textContent = message;
    toast.classList.add("show");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove("show"), 3500);
  };

  mobileNav.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeMenu));

  const agreement = document.querySelector("[data-agreement]");
  const submitButton = document.querySelector("[data-submit]");
  agreement?.addEventListener("change", () => {
    submitButton.disabled = !agreement.checked;
  });

  document.querySelector("[data-contact-form]")?.addEventListener("submit", (event) => {
    event.preventDefault();
    showToast("このフォームはデモです。お問い合わせ内容は送信されません。");
  });

  // Each listing owns its controls, items, and result count.
  document.querySelectorAll("[data-listing]").forEach((listing) => {
    const buttons = listing.querySelectorAll("[data-filter]");
    const search = listing.querySelector("[data-search]");
    const year = listing.querySelector("[data-year]");
    const month = listing.querySelector("[data-month]");
    const items = [...listing.querySelectorAll("[data-item]")];
    const status = listing.querySelector("[data-results]");
    const empty = listing.querySelector("[data-empty]");
    const requestedCategory = new URLSearchParams(location.search).get('category');
    let category = [...buttons].some(button => button.dataset.filter === requestedCategory) ? requestedCategory : 'all';
    buttons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.filter === category)));
    const update = () => {
      const query = (search?.value || "").trim().normalize("NFKC").toLocaleLowerCase("ja");
      let count = 0;
      items.forEach((item) => {
        const matches = (category === "all" || item.dataset.category === category)
          && (!year?.value || item.dataset.year === year.value)
          && (!month?.value || item.dataset.month === month.value)
          && (!query || item.textContent.normalize("NFKC").toLocaleLowerCase("ja").includes(query));
        item.hidden = !matches;
        if (matches) count++;
      });
      if (status) status.textContent = `${count}件を表示`;
      if (empty) empty.hidden = count !== 0;
    };
    buttons.forEach((button) => button.addEventListener("click", () => {
      category = button.dataset.filter;
      buttons.forEach((control) => control.setAttribute("aria-pressed", String(control === button)));
      update();
    }));
    search?.addEventListener("input", update);
    year?.addEventListener("change", update);
    month?.addEventListener("change", update);
    update();
  });

  // Links from the homepage open their matching inline article.
  const openHashTarget = () => {
    let target;
    try { target = document.getElementById(decodeURIComponent(location.hash.slice(1))); } catch { return; }
    if (!target) return;
    const details = target.matches("details") ? target : target.closest("details");
    if (details) details.open = true;
    if (location.hash) target.scrollIntoView({ block: "start" });
  };
  window.addEventListener("hashchange", openHashTarget);
  openHashTarget();

  if (!("IntersectionObserver" in window)) {
    document.querySelectorAll(".reveal").forEach(el => el.classList.add("is-visible"));
    document.querySelectorAll("[data-poster]").forEach(video => { video.poster = video.dataset.poster; });
    return;
  }
  const motionPreference = window.matchMedia("(prefers-reduced-motion: no-preference)");
  let motionAllowed = motionPreference.matches;
  motionPreference.addEventListener("change", e => { motionAllowed = e.matches; });
  const maskedVideos = document.querySelectorAll("[data-masked-video]");

  if (maskedVideos.length) {
    // preload="none" defers video, but browsers fetch posters immediately.
    // Keep the still available to reduced-motion visitors, too.
    const posterObserver = new IntersectionObserver((entries, observer) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const video = entry.target;
        video.poster = video.dataset.poster;
        observer.unobserve(video);
      }
    }, { rootMargin: "240px 0px" });
    maskedVideos.forEach(video => {
      if (video.dataset.poster) posterObserver.observe(video);
    });

    const visibleVideos = new Set();
    const loopTimers = new Map();

    const clearLoopTimer = (video) => {
      const timer = loopTimers.get(video);
      if (timer) window.clearTimeout(timer);
      loopTimers.delete(video);
    };

    const setVideoPlayback = (video, shouldPlay) => {
      if (!shouldPlay || document.hidden || !motionAllowed) {
        clearLoopTimer(video);
        video.pause();
        video.dataset.videoState = "paused";
        return;
      }

      if (loopTimers.has(video)) return;

      if (video.ended) video.currentTime = 0;
      video.playbackRate = Number(video.dataset.playbackRate || 0.72);
      const playAttempt = video.play();
      video.dataset.videoState = "playing";
      if (playAttempt) {
        playAttempt.catch((error) => {
          if (error.name === "AbortError") return;
          video.dataset.videoState = "blocked";
        });
      }
    };

    if (motionAllowed) {
      const videoObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) visibleVideos.add(entry.target);
            else visibleVideos.delete(entry.target);
            setVideoPlayback(entry.target, entry.isIntersecting);
          });
        },
        { threshold: 0.08 },
      );

      maskedVideos.forEach((video) => {
        video.loop = false;
        video.playbackRate = Number(video.dataset.playbackRate || 0.72);
        video.addEventListener("ended", () => {
          video.dataset.videoState = "holding";
          clearLoopTimer(video);

          const delay = Number(video.dataset.loopDelay || 1000);
          const timer = window.setTimeout(() => {
            loopTimers.delete(video);
            if (visibleVideos.has(video) && !document.hidden) {
              video.currentTime = 0;
              setVideoPlayback(video, true);
            }
          }, delay);

          loopTimers.set(video, timer);
        });
        videoObserver.observe(video);
      });
      const syncPlayback = () => {
        maskedVideos.forEach((video) => setVideoPlayback(video, visibleVideos.has(video)));
      };
      document.addEventListener("visibilitychange", syncPlayback);
      motionPreference.addEventListener("change", syncPlayback);
    } else {
      maskedVideos.forEach((video) => setVideoPlayback(video, false));
    }
  }

  const counters = document.querySelectorAll("[data-count-to]");

  const setCounterValue = (element, value) => {
    const prefix = element.dataset.countPrefix || "";
    const suffix = element.dataset.countSuffix || "";
    element.textContent = `${prefix}${Math.round(value).toLocaleString("ja-JP")}${suffix}`;
  };

  const runCounter = (element) => {
    if (element.dataset.counted === "true") return;
    element.dataset.counted = "true";

    const target = Number(element.dataset.countTo || 0);
    if (!motionAllowed || !Number.isFinite(target)) {
      setCounterValue(element, target);
      return;
    }

    const startedAt = performance.now();
    const duration = 1100;
    const update = (now) => {
      const progress = Math.min(1, (now - startedAt) / duration);
      const eased = 1 - Math.pow(1 - progress, 4);
      setCounterValue(element, target * eased);
      if (progress < 1) window.requestAnimationFrame(update);
    };
    window.requestAnimationFrame(update);
  };

  if (motionAllowed) {
    const counterObserver = new IntersectionObserver(
      (entries, currentObserver) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          runCounter(entry.target);
          currentObserver.unobserve(entry.target);
        });
      },
      { threshold: 0.35 },
    );
    counters.forEach((counter) => counterObserver.observe(counter));
  } else {
    counters.forEach(runCounter);
  }

  // Each entry plays once. Observe individual items so a long list never has
  // to fit in the viewport and a filtered-out article can still enter later.
  if (!motionAllowed) {
    document.querySelectorAll(".reveal").forEach(el => el.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver((entries, current) => {
    const groupCounts = new Map();
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      const group = target.matches("summary") ? target.parentElement.parentElement : target.parentElement;
      if (target.matches("details[open] > summary, :focus-within")) target.classList.add("skip-entry");
      const index = groupCounts.get(group) || 0;
      groupCounts.set(group, index + 1);
      const delay = target.dataset.delay ?? Math.min(index, 3) * 90;
      target.style.setProperty("--beat", delay + "ms");
      target.classList.add("is-visible");
      current.unobserve(target);
    }
  }, { rootMargin: "0px 0px -24px" });

  const enter = (effect, selector) => {
    document.querySelectorAll(selector).forEach(el => {
      el.dataset.enter = effect;
      observer.observe(el);
    });
  };
  enter("title", ".home-section-head > div, .editorial-title");
  enter("heading", ".page-kicker, .page-cta h2, .home-daily-notes h3");
  enter("ink", ".business-diagram:not([hidden])");
  enter("rule", ".article-list li, .company-facts > div, .home-daily-notes li, .foundation-links a, .steps li, .principles li");
  enter("lift", `
    .opening-phrase, .news-video-mark, .home-contact-grid form, .message-letter .page-copy > p,
    .message-signature, .policy-flow > div, .job-list summary, .news-entry summary
  `);
  enter("left", `
    .home-intro-grid > div:first-child, .home-destinations a:first-child, .home-photo-story figure,
    .business-feature:not(.reverse) > figure, .business-feature.reverse > div
  `);
  enter("right", `
    .home-photo-story > div, .home-destinations a:last-child, .news-cover > div,
    .business-feature.reverse > figure, .business-feature:not(.reverse) > div
  `);
  enter("curtain", `
    .home-business-card, .business-photo-index > a, .blog-card > summary, .work-card > summary,
    .company-opening figure, .president-opening figure, .compliance-opening figure,
    .company-detail-photo img, .news-cover img, .recruit-photo-pair figure, .message-ending-photo img
  `);
  enter("journal", ".home-journal-grid > a");
  enter("zoom", ".home-cases > a");

  // Tab navigation or opening a detail must not replay its reveal on blur.
  document.addEventListener("focusin", event => {
    const item = event.target.closest("[data-enter]");
    if (!item) return;
    item.classList.add("is-visible", "skip-entry");
    observer.unobserve(item);
  });

  // Read only the visible frames, batch writes, and leave document scrolling native.
  const frames = document.querySelectorAll(".hero-watch, .story-photo, .recruit-opening");
  if (!frames.length) return;
  const activeFrames = new Set();
  let scheduled = false;
  const paint = () => {
    scheduled = false;
    const changes = [];
    for (const frame of activeFrames) {
      const { top, height } = frame.getBoundingClientRect();
      const progress = Math.min(1, Math.max(0, (innerHeight - top) / (innerHeight + height)));
      const value = frame.classList.contains("hero-watch")
        ? 1 + Math.min(1, scrollY / height) * .085
        : ((progress - .5) * 8).toFixed(2) + "%";
      changes.push([frame.firstElementChild, value]);
    }
    for (const [image, value] of changes) image.style.setProperty("--drift", value);
  };
  const schedule = () => {
    if (!motionAllowed || scheduled || !activeFrames.size) return;
    scheduled = true;
    requestAnimationFrame(paint);
  };
  const frameObserver = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      if (isIntersecting) activeFrames.add(target);
      else activeFrames.delete(target);
    }
    schedule();
  });
  frames.forEach(frame => frameObserver.observe(frame));
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule);
})();
