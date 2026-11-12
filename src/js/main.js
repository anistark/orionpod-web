document.addEventListener("DOMContentLoaded", () => {
  // Video background: detect playback and swap out the static image fallback
  const videoBg = document.querySelector(".video-bg");
  if (videoBg) {
    videoBg.addEventListener("playing", () => {
      document.body.classList.add("video-playing");
    });
    // If the video fails or isn't supported, the poster + CSS image fallback remain
  }
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) entry.target.classList.add("visible");
      });
    },
    // threshold 0, not a fraction: an element taller than the viewport
    // (like a long changelog card) could otherwise never reach it and stay hidden
    { threshold: 0, rootMargin: "0px 0px -40px 0px" },
  );

  document
    .querySelectorAll(".fade-in, .fade-in-left, .fade-in-right")
    .forEach((el) => observer.observe(el));

  // The visitor's OS, for download buttons and the download page's tabs
  const ua = navigator.userAgent;
  const isMobile = /Android|iPhone|iPad|iPod/.test(ua);
  const visitorOs = /Windows/.test(ua)
    ? "windows"
    : /Linux/.test(ua) && !isMobile
      ? "linux"
      : "macos";

  // Download buttons point at the build for the visitor's OS
  const downloads = window.ORIONPOD_DOWNLOADS || {};
  document.querySelectorAll("[data-os-download]").forEach((link) => {
    const label = link.querySelector("[data-os-label]");
    if (isMobile) {
      link.href = "/download/";
      link.dataset.os = "mobile";
      if (label) label.textContent = "Get OrionPod";
      return;
    }
    const build = downloads[visitorOs];
    if (!build) return;
    link.href = build.url;
    link.dataset.os = visitorOs;
    if (label) label.textContent = `Download for ${build.label}`;
  });

  // Download page: OS tabs show only that platform's assets
  const osTabs = document.querySelectorAll(".os-tab");
  if (osTabs.length) {
    const osNames = { macos: "macOS", windows: "Windows", linux: "Linux" };

    const selectOs = (os) => {
      osTabs.forEach((tab) => {
        const active = tab.dataset.os === os;
        tab.classList.toggle("active", active);
        tab.setAttribute("aria-pressed", active);
      });
      document.querySelectorAll(".release-assets").forEach((list) => {
        let shown = 0;
        list.querySelectorAll("[data-platform]").forEach((row) => {
          const match = row.dataset.platform === os;
          row.style.display = match ? "" : "none";
          if (match) shown++;
        });
        const empty = list.querySelector(".asset-empty");
        empty.textContent = `No ${osNames[os]} build in this release.`;
        empty.style.display = shown ? "none" : "";
      });
      document.querySelectorAll("[data-os-only]").forEach((el) => {
        el.style.display = el.dataset.osOnly === os ? "" : "none";
      });
      document.querySelectorAll("[data-os-req]").forEach((el) => {
        el.style.opacity = el.dataset.osReq === os ? "" : "0.45";
      });
    };

    osTabs.forEach((tab) =>
      tab.addEventListener("click", () => selectOs(tab.dataset.os)),
    );

    selectOs(visitorOs);
  }

  // Cards light up under the pointer
  document.querySelectorAll(".bento-card, .spot").forEach((card) => {
    card.addEventListener("pointermove", (e) => {
      const box = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${e.clientX - box.left}px`);
      card.style.setProperty("--my", `${e.clientY - box.top}px`);
    });
  });

  // Scroll progress, and the nav link of the section in view
  const progress = document.getElementById("scroll-progress");
  const navItems = [...document.querySelectorAll(".nav-item")];
  const sections = [...document.querySelectorAll("section[id]")];
  let scrollQueued = false;

  const onScroll = () => {
    scrollQueued = false;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (progress) {
      progress.style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`;
    }
    let current = null;
    for (const section of sections) {
      if (section.getBoundingClientRect().top <= window.innerHeight * 0.4) {
        current = section.id;
      }
    }
    navItems.forEach((item) => {
      const samePage = item.pathname === window.location.pathname;
      const active = item.hash
        ? samePage && item.hash === `#${current}`
        : samePage;
      if (active && !item.classList.contains("active")) {
        // In the Developers page's section nav, keep the active link in view
        const track = item.closest(".subnav-track");
        track?.scrollTo({
          left: item.offsetLeft - (track.clientWidth - item.offsetWidth) / 2,
          behavior: "smooth",
        });
      }
      item.classList.toggle("active", active);
    });
  };

  window.addEventListener(
    "scroll",
    () => {
      if (scrollQueued) return;
      scrollQueued = true;
      requestAnimationFrame(onScroll);
    },
    { passive: true },
  );
  onScroll();

  // Tabs: [data-tabs] holds [data-tab] buttons and [data-panel] panels
  document.querySelectorAll("[data-tabs]").forEach((root) => {
    const tabs = [...root.querySelectorAll("[data-tab]")];
    const panels = [...root.querySelectorAll("[data-panel]")];
    tabs.forEach((tab) =>
      tab.addEventListener("click", () => {
        tabs.forEach((t) => t.setAttribute("aria-selected", t === tab));
        panels.forEach((panel) => {
          panel.hidden = panel.dataset.panel !== tab.dataset.tab;
          if (panel.hidden) return;
          // Replay the panel's meters from zero
          panel.querySelectorAll(".meter > i").forEach((fill) => {
            fill.style.transition = "none";
            fill.style.width = "0";
            void fill.offsetWidth;
            fill.style.transition = "";
            fill.style.width = "";
          });
        });
      }),
    );
  });

  // Copy buttons: [data-copy="text"], or [data-copy-panel] for the open tab panel
  const copied = (button) => {
    const icon = button.querySelector("iconify-icon");
    const original = icon?.getAttribute("icon");
    button.classList.add("copied");
    icon?.setAttribute("icon", "lucide:check");
    setTimeout(() => {
      button.classList.remove("copied");
      if (original) icon.setAttribute("icon", original);
    }, 1400);
  };

  window.orionpodCopy = async (text, button) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      return;
    }
    if (button) copied(button);
  };

  document.addEventListener("click", (e) => {
    const button = e.target.closest("[data-copy], [data-copy-panel]");
    if (!button) return;
    e.preventDefault();
    const text =
      button.dataset.copy ??
      button.closest("[data-tabs]")?.querySelector("[data-panel]:not([hidden])")
        ?.textContent;
    if (text) window.orionpodCopy(text.trim(), button);
  });

  // Video demo mute/unmute
  const muteBtn = document.getElementById("video-mute-toggle");
  const demoIframe = document.getElementById("demo-video");
  if (muteBtn && demoIframe) {
    let isMuted = true;

    muteBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      isMuted = !isMuted;
      const command = isMuted ? "mute" : "unMute";
      demoIframe.contentWindow.postMessage(
        JSON.stringify({ event: "command", func: command }),
        "*",
      );
      muteBtn
        .querySelector("iconify-icon")
        .setAttribute("icon", isMuted ? "mdi:volume-off" : "mdi:volume-high");
      muteBtn.setAttribute(
        "aria-label",
        isMuted ? "Unmute video" : "Mute video",
      );
      muteBtn.setAttribute("title", isMuted ? "Unmute" : "Mute");
    });
  }

  // Screenshot carousel
  const track = document.querySelector(".carousel-track");
  if (track) {
    let scrollPos = 0;
    const speed = 0.5;
    let paused = false;

    track.addEventListener("mouseenter", () => (paused = true));
    track.addEventListener("mouseleave", () => (paused = false));

    const animate = () => {
      if (!paused) {
        scrollPos += speed;
        if (scrollPos >= track.scrollWidth / 2) scrollPos = 0;
        track.style.transform = `translateX(-${scrollPos}px)`;
      }
      requestAnimationFrame(animate);
    };

    animate();
  }
});
