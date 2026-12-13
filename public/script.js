/**
 * ACFATREATMENT — INTERACTIVE SCRIPT
 * Landing Page Kemitraan Bisnis Treatment Sepatu, Helm, Koper, & Stroller
 */

document.addEventListener("DOMContentLoaded", () => {
  // Faktor perbesaran halaman di layar lebar (CSS zoom pada <html>, 1 = normal)
  const pageZoom = () => parseFloat(getComputedStyle(document.documentElement).zoom) || 1;

  // =========================================================================
  // 0. LENIS SMOOTH SCROLL CONTROLLER (MOMENTUM & INERTIA SCROLL SEPERTI WEALTHCLUB.ID)
  // =========================================================================
  let lenisInstance = null;
  let lenisRafId = 0;
  let lenisGsapTick = null;

  function destroyLenis() {
    if (lenisRafId) {
      cancelAnimationFrame(lenisRafId);
      lenisRafId = 0;
    }
    if (lenisGsapTick && typeof gsap !== "undefined") {
      gsap.ticker.remove(lenisGsapTick);
      lenisGsapTick = null;
    }
    if (lenisInstance) {
      if (typeof lenisInstance.destroy === "function") {
        lenisInstance.destroy();
      }
      lenisInstance = null;
    }
    if (window.lenis) {
      window.lenis = null;
    }
  }

  function initLenis() {
    if (typeof Lenis === "undefined") return;

    const reducedMotionMQ = window.matchMedia("(prefers-reduced-motion: reduce)");
    const mobileOrTouchMQ = window.matchMedia("(hover: none), (pointer: coarse), (max-width: 1024px)");

    function startLenis() {
      if (lenisInstance) return;

      lenisInstance = new Lenis({
        duration: 1.5, // 1.5s easing: menghasilkan scroll yang tenang, elegan, dan halus
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), // Easing eksponensial
        orientation: "vertical",
        gestureOrientation: "vertical",
        smoothWheel: true,
        syncTouch: false, // Gunakan native scroll bawaan HP/tablet agar ringan tanpa nge-frame
        wheelMultiplier: 0.85, // Memperlambat wheel agar tidak melompat cepat dan terasa berbobot
        touchMultiplier: 1.5,
        infinite: false,
        prevent: (node) => Boolean(node && node.closest && node.closest("[data-lenis-prevent], .ekosistem-modal, .cf-turnstile"))
      });

      window.lenis = lenisInstance;

      // Sinkronisasi dua arah dengan GSAP ScrollTrigger
      if (typeof ScrollTrigger !== "undefined") {
        lenisInstance.on("scroll", ScrollTrigger.update);
      }

      if (typeof gsap !== "undefined") {
        lenisGsapTick = (time) => {
          if (lenisInstance) lenisInstance.raf(time * 1000);
        };
        gsap.ticker.add(lenisGsapTick);
        gsap.ticker.lagSmoothing(0);
      } else {
        const raf = (time) => {
          if (!lenisInstance) return;
          lenisInstance.raf(time);
          lenisRafId = requestAnimationFrame(raf);
        };
        lenisRafId = requestAnimationFrame(raf);
      }
    }

    function syncLenisMode() {
      if (reducedMotionMQ.matches || mobileOrTouchMQ.matches) {
        destroyLenis();
      } else {
        startLenis();
      }
    }

    syncLenisMode();

    if (reducedMotionMQ.addEventListener) {
      reducedMotionMQ.addEventListener("change", syncLenisMode);
    }
    if (mobileOrTouchMQ.addEventListener) {
      mobileOrTouchMQ.addEventListener("change", syncLenisMode);
    }
  }

  initLenis();

  // =========================================================================
  // 1. KONFIGURASI KEMITRAAN & KONTAK
  // =========================================================================
  const CONFIG = {
    whatsappNumber: "6282359637321",
    whatsappDisplay: "+62 823-5963-7321",
    email: "sayyidahmed86@gmail.com",
    youtubeVideoId: "UhSJwrgIjIU" // Video profil YouTube resmi Anda
  };

  // Helper untuk membersihkan ID YouTube jika diisi link lengkap
  function extractYouTubeId(urlOrId) {
    if (!urlOrId) return "UhSJwrgIjIU";
    const clean = urlOrId.trim();
    if (/^[a-zA-Z0-9_-]{11}$/.test(clean)) return clean;
    const match = clean.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([\w-]{11})/);
    return match ? match[1] : clean.substring(0, 11);
  }

  const cleanVideoId = extractYouTubeId(CONFIG.youtubeVideoId);

  // =========================================================================
  // 2. YOUTUBE VIDEO EMBED & SCROLL AUTOPLAY CONTROLLER
  // =========================================================================
  const videoTimeStatus = document.getElementById("videoTimeStatus");
  if (videoTimeStatus) {
    videoTimeStatus.textContent = "HD 1080p";
  }

  const youtubeIframe = document.getElementById("youtubePlayerIframe");
  const videoContainer = document.querySelector(".testimoni-video-container");

  if (youtubeIframe && videoContainer) {
    // Pastikan URL iframe siap dengan enablejsapi=1, mute=1, playsinline=1, rel=0
    const desiredSrc = `https://www.youtube.com/embed/${cleanVideoId}?enablejsapi=1&mute=1&playsinline=1&rel=0`;
    if (!youtubeIframe.src || !youtubeIframe.src.includes("enablejsapi=1")) {
      youtubeIframe.src = desiredSrc;
    }

    function sendYTCommand(command, args = "") {
      try {
        if (youtubeIframe && youtubeIframe.contentWindow) {
          youtubeIframe.contentWindow.postMessage(
            JSON.stringify({ event: "command", func: command, args: args }),
            "*"
          );
        }
      } catch (err) {
        // Cross-origin safe guard
      }
    }

    let isVideoPlaying = false;

    function playYT() {
      // Browser modern (Chrome/Safari/Edge/iOS/Android) mewajibkan video dalam kondisi mute
      // agar diizinkan autoplay saat discroll tanpa interaksi tombol khusus.
      sendYTCommand("mute");
      sendYTCommand("playVideo");
      isVideoPlaying = true;
    }

    function pauseYT() {
      if (isVideoPlaying) {
        sendYTCommand("pauseVideo");
        isVideoPlaying = false;
      }
    }

    // Saat iframe selesai termuat, cek apakah posisi saat ini sudah di area video
    youtubeIframe.addEventListener("load", () => {
      sendYTCommand("mute");
      const rect = videoContainer.getBoundingClientRect();
      const inView = rect.top < window.innerHeight * 0.75 && rect.bottom > window.innerHeight * 0.25;
      if (inView) {
        playYT();
      }
    });

    // Deteksi scroll menggunakan IntersectionObserver (efisien dan tidak membebani memori)
    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            // Ketika user scroll dan video masuk ke layar (>= 30% area terlihat)
            if (entry.isIntersecting && entry.intersectionRatio >= 0.28) {
              playYT();
            } else if (!entry.isIntersecting || entry.intersectionRatio < 0.15) {
              // Ketika user scroll menjauh ke atas atau ke bawah
              pauseYT();
            }
          });
        },
        {
          threshold: [0.1, 0.28, 0.5, 0.8]
        }
      );
      observer.observe(videoContainer);
    } else {
      // Fallback untuk browser lawas
      let scrollTimer = null;
      window.addEventListener("scroll", () => {
        if (scrollTimer) return;
        scrollTimer = setTimeout(() => {
          scrollTimer = null;
          const rect = videoContainer.getBoundingClientRect();
          const inView = rect.top < window.innerHeight * 0.75 && rect.bottom > window.innerHeight * 0.25;
          if (inView) {
            playYT();
          } else {
            pauseYT();
          }
        }, 150);
      }, { passive: true });
    }
  }

  // =========================================================================
  // 3. PILIH PAKET -> SCROLL KE FORM & FOCUS NAMA (PAKET OPSIONAL)
  // =========================================================================
  const selectPackageBtns = document.querySelectorAll(".select-package-btn");
  const formName = document.getElementById("formName");
  const daftarSection = document.getElementById("daftar");
  let selectedPackage = "";

  selectPackageBtns.forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      selectedPackage = btn.getAttribute("data-package") || "";

      if (daftarSection) {
        const isMobile = window.innerWidth <= 768;
        const navOffset = (isMobile ? 85 : 110) * pageZoom();
        if (window.lenis) {
          window.lenis.scrollTo(daftarSection, {
            offset: -navOffset,
            duration: 1.5
          });
        } else {
          const targetPos = daftarSection.getBoundingClientRect().top + window.pageYOffset - navOffset;
          window.scrollTo({
            top: targetPos,
            behavior: "smooth"
          });
        }
        setTimeout(() => {
          if (formName) formName.focus();
        }, 600);
      }
    });
  });

  // =========================================================================
  // 4. FORMULIR KONSULTASI SIMPEL (NAMA & KOTA) LANGSUNG KE WHATSAPP
  // =========================================================================
  const partnerForm = document.getElementById("partnerInquiryForm");

  if (partnerForm) {
    partnerForm.addEventListener("submit", (e) => {
      e.preventDefault();

      const name = document.getElementById("formName").value.trim();
      const city = document.getElementById("formCity").value.trim();

      let details = `• Nama: ${name}\n• Kota: ${city}`;
      if (selectedPackage) {
        details += `\n• Minat Paket: ${selectedPackage}`;
      }

      const message =
        `Halo Tim Kemitraan acfatreatment,

Saya tertarik untuk konsultasi peluang kemitraan:
${details}

Mohon informasi lebih lanjut dan arahan selanjutnya. Terima kasih!`;

      const encoded = encodeURIComponent(message);
      const waUrl = `https://wa.me/${CONFIG.whatsappNumber}?text=${encoded}`;
      window.open(waUrl, "_blank", "noopener,noreferrer");
    });
  }

  // =========================================================================
  // 5. MOBILE NAV TOGGLE
  // =========================================================================
  const menuToggle = document.getElementById("menuToggle");
  const mainNav = document.getElementById("mainNav");
  const navLinks = document.querySelectorAll(".nav-link, .nav-cta");

  if (menuToggle && mainNav) {
    menuToggle.addEventListener("click", () => {
      const isOpen = mainNav.classList.toggle("open");
      menuToggle.setAttribute("aria-expanded", String(isOpen));

      const lines = menuToggle.querySelectorAll(".hamburger-line");
      if (isOpen) {
        lines[0].style.transform = "translateY(7px) rotate(45deg)";
        lines[1].style.opacity = "0";
        lines[2].style.transform = "translateY(-7px) rotate(-45deg)";
      } else {
        lines[0].style.transform = "none";
        lines[1].style.opacity = "1";
        lines[2].style.transform = "none";
      }
    });

    navLinks.forEach((link) => {
      link.addEventListener("click", () => {
        mainNav.classList.remove("open");
        menuToggle.setAttribute("aria-expanded", "false");
        const lines = menuToggle.querySelectorAll(".hamburger-line");
        lines[0].style.transform = "none";
        lines[1].style.opacity = "1";
        lines[2].style.transform = "none";
      });
    });
  }

  // =========================================================================
  // UNIVERSAL SMOOTH SCROLL DENGAN CLEARANCE NAVBAR MELAYANG (SEMUA LINK #)
  // =========================================================================
  const allAnchorLinks = document.querySelectorAll('a[href^="#"]');
  allAnchorLinks.forEach((anchor) => {
    // Abaikan jika sudah di-handle oleh selectPackageBtns
    if (anchor.classList.contains("select-package-btn")) return;

    anchor.addEventListener("click", function (e) {
      const targetHash = this.getAttribute("href");
      if (!targetHash || targetHash === "#") return;

      const targetEl = document.querySelector(targetHash);
      if (targetEl) {
        e.preventDefault();
        const isMobile = window.innerWidth <= 768;
        const navOffset = (isMobile ? 85 : 110) * pageZoom();
        if (window.lenis) {
          window.lenis.scrollTo(targetEl, {
            offset: -navOffset,
            duration: 1.5
          });
        } else {
          const elementPosition = targetEl.getBoundingClientRect().top;
          const offsetPosition = elementPosition + window.pageYOffset - navOffset;
          window.scrollTo({
            top: offsetPosition,
            behavior: "smooth"
          });
        }

        // Tutup menu mobile jika sedang terbuka
        if (mainNav && mainNav.classList.contains("open")) {
          mainNav.classList.remove("open");
          if (menuToggle) menuToggle.setAttribute("aria-expanded", "false");
          const lines = menuToggle.querySelectorAll(".hamburger-line");
          if (lines.length) {
            lines[0].style.transform = "none";
            lines[1].style.opacity = "1";
            lines[2].style.transform = "none";
          }
        }
      }
    });
  });

  // =========================================================================
  // 6. SCROLL SPY UNTUK NAVIGASI AKTIF
  // =========================================================================
  const sections = document.querySelectorAll("main section[id]");
  const headerLinks = document.querySelectorAll(".nav .nav-link");

  window.addEventListener("scroll", () => {
    const scrollPos = window.scrollY + 120 * pageZoom();
    sections.forEach((section) => {
      const secRect = section.getBoundingClientRect();
      const top = secRect.top + window.scrollY;
      const height = secRect.height;
      const id = section.getAttribute("id");

      if (scrollPos >= top && scrollPos < top + height) {
        headerLinks.forEach((link) => {
          link.classList.remove("active");
          if (link.getAttribute("href") === `#${id}`) {
            link.classList.add("active");
          }
        });
      }
    });
  }, { passive: true });

  // =========================================================================
  // 7. DYNAMIC 2-WAY SCROLL REVEAL (INTERSECTION OBSERVER)
  // =========================================================================
  function initScrollReveal() {
    // Otomatis atur delay berurutan untuk grup kartu
    const groups = document.querySelectorAll(".reveal-group");
    groups.forEach((group) => {
      const items = group.querySelectorAll(".reveal-item");
      items.forEach((item, idx) => {
        if (!item.style.transitionDelay) {
          item.style.transitionDelay = `${idx * 140}ms`;
        }
      });
    });

    const revealElements = document.querySelectorAll(".reveal-item");
    if (!revealElements.length) return;

    if (!("IntersectionObserver" in window)) {
      revealElements.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    // Observer dua arah: Berjalan saat scroll ke bawah DAN saat scroll balik ke atas
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
        } else {
          // Hanya reset ketika elemen keluar ke bawah (bukan saat scroll ke bawah melewati elemen)
          const rect = entry.target.getBoundingClientRect();
          if (rect.top > (window.innerHeight || document.documentElement.clientHeight)) {
            entry.target.classList.remove("is-visible");
          }
        }
      });
    }, {
      threshold: 0.12,
      rootMargin: "0px 0px -40px 0px"
    });

    revealElements.forEach((el) => observer.observe(el));
  }

  initScrollReveal();

  // =========================================================================
  // 8. SCROLL PROGRESS BAR (INDIKATOR SCROLL DINAMIS)
  // =========================================================================
  const progressBar = document.getElementById("scrollProgressBar");
  if (progressBar) {
    window.addEventListener("scroll", () => {
      const winScroll = document.documentElement.scrollTop || document.body.scrollTop;
      const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
      const scrolled = height > 0 ? (winScroll / height) * 100 : 0;
      progressBar.style.width = `${scrolled}%`;
    }, { passive: true });
  }

  // =========================================================================
  // 8.5. COUNT-UP ANGKA BENCHMARK OUTLET (ULANG SETIAP MASUK LAYAR)
  // =========================================================================
  (function initMetricCountUp() {
    const nums = document.querySelectorAll("#angka-outlet .metric-num[data-count]");
    if (!nums.length) return;

    const DURATION = 1200;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const items = Array.from(nums).map((el) => {
      let node = Array.from(el.childNodes).find((n) => n.nodeType === 3);
      if (!node) {
        node = document.createTextNode("");
        el.insertBefore(node, el.firstChild);
      }
      return { el, node, target: parseInt(el.dataset.count, 10) || 0, raf: 0 };
    });

    if (reduced || !("IntersectionObserver" in window)) return;

    const easeOut = (t) => 1 - Math.pow(1 - t, 3);

    function run(item) {
      cancelAnimationFrame(item.raf);
      const start = performance.now();
      const tick = (now) => {
        const p = Math.min((now - start) / DURATION, 1);
        item.node.nodeValue = String(Math.round(item.target * easeOut(p)));
        if (p < 1) item.raf = requestAnimationFrame(tick);
      };
      item.raf = requestAnimationFrame(tick);
    }

    function reset(item) {
      cancelAnimationFrame(item.raf);
      item.node.nodeValue = "0";
    }

    items.forEach(reset);

    const section = document.getElementById("angka-outlet");
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        items.forEach(entry.isIntersecting ? run : reset);
      });
    }, { threshold: 0.35 });
    io.observe(section);
  })();

  // =========================================================================
  // 8.6. WORD PULL UP — ANIMASI JUDUL SECTION (H1, H2, JUDUL BLOK H3)
  // =========================================================================
  (function initWordPullUp() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const headings = document.querySelectorAll("h1, h2, .block-title h3, .event-title-lockup h3");
    if (!headings.length) return;

    const STEP = 80; // jeda antar kata (ms)

    // Pecah teks per kata, tag di dalam (em, strong) dipertahankan, <br> tetap
    function splitWords(root, counter) {
      Array.from(root.childNodes).forEach((node) => {
        if (node.nodeType === 3) {
          const parts = node.nodeValue.split(/(\s+)/);
          const frag = document.createDocumentFragment();
          parts.forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) {
              frag.appendChild(document.createTextNode(part));
            } else {
              const span = document.createElement("span");
              span.className = "wpu-word";
              span.setAttribute("aria-hidden", "true");
              span.style.transitionDelay = `${counter.i++ * STEP}ms`;
              span.textContent = part;
              frag.appendChild(span);
            }
          });
          node.parentNode.replaceChild(frag, node);
        } else if (node.nodeType === 1 && node.tagName !== "BR") {
          splitWords(node, counter);
        }
      });
    }

    headings.forEach((h) => {
      const clone = h.cloneNode(true);
      clone.querySelectorAll("br").forEach((br) => br.replaceWith(" "));
      const label = clone.textContent.replace(/\s+/g, " ").trim();
      h.setAttribute("aria-label", label);
      splitWords(h, { i: 0 });
      h.classList.add("wpu-ready");

      // Hindari tabrakan dengan animasi reveal-item pada wadahnya
      const host = h.closest(".reveal-item");
      if (host) host.classList.add("wpu-host");
    });

    if (!("IntersectionObserver" in window)) {
      headings.forEach((h) => h.classList.add("wpu-in"));
      return;
    }

    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("wpu-in");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.4, rootMargin: "0px 0px -40px 0px" });

    headings.forEach((h) => io.observe(h));
  })();

  // =========================================================================
  // 9. TAHUN COPYRIGHT
  // =========================================================================
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // =========================================================================
  // 9.5 ANIMASI GARIS JATUH BERGULIR SESUAI SCROLL
  // =========================================================================
  (function initDropLine() {
    const dropWraps = document.querySelectorAll(".scroll-drop-line-wrap");
    if (!dropWraps.length) return;

    function updateDropLine() {
      const vh = window.innerHeight;
      const start = vh * 0.90;
      const end = vh * 0.35;

      dropWraps.forEach((dropWrap) => {
        const dropLine = dropWrap.querySelector(".drop-line-glow");
        const dropDot = dropWrap.querySelector(".drop-line-dot");
        if (!dropLine) return;

        const rect = dropWrap.getBoundingClientRect();
        const progress = Math.min(1, Math.max(0, (start - rect.top) / (start - end)));
        const pct = (progress * 100).toFixed(1);

        dropLine.style.height = `${pct}%`;
        if (dropDot) {
          dropDot.style.top = `${pct}%`;
          dropDot.style.opacity = progress > 0.05 ? "1" : "0";
        }
      });
    }

    window.addEventListener("scroll", (function (f) { let q = false; return function () { if (q) return; q = true; requestAnimationFrame(function () { q = false; f(); }); }; })(updateDropLine), { passive: true });
    window.addEventListener("resize", updateDropLine, { passive: true });
    updateDropLine();
  })();

  // =========================================================================
  // 10. MANFAAT BLUR-TO-FOCUS & EFEK ULIR SCROLL ANIMATION (Wealthclub Style)
  // =========================================================================
  (function initManfaatBlur() {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Jika pengguna mengaktifkan preferensi kurangi gerakan di OS/browser: tampilkan langsung tajam
    if (prefersReduced) {
      document.querySelectorAll(".mw").forEach((w) => w.classList.add("mw-focused"));
      return;
    }

    const items = document.querySelectorAll(".manfaat-item");
    if (!items.length) return;

    function updateScrollEffects() {
      const vh = window.innerHeight;
      const isMobile = window.innerWidth <= 768;

      items.forEach((item) => {
        const rect = item.getBoundingClientRect();
        // Item starts entering around 90% of viewport, finishes reveal around 32%
        const start = isMobile ? vh * 0.90 : vh * 0.88;
        const end = isMobile ? vh * 0.32 : vh * 0.38;
        const progress = Math.min(1, Math.max(0, (start - rect.top) / (start - end)));

        // 1. Efek Ulir: Rotation tilt based on scroll progress (hook tengah tetap 0deg)
        const wordsWrap = item.querySelector(".manfaat-words");
        if (wordsWrap) {
          if (item.classList.contains("manfaat-hook-item")) {
            wordsWrap.style.setProperty("--rot", "0deg");
          } else {
            const maxRot = isMobile ? 1.6 : 2.5;
            const rot = (1 - progress) * maxRot;
            wordsWrap.style.setProperty("--rot", `${rot.toFixed(2)}deg`);
          }
        }

        // 2. Word-by-word blur-to-focus reveal
        const words = item.querySelectorAll(".mw");
        const totalWords = words.length;
        if (!totalWords) return;

        words.forEach((word, i) => {
          // Stagger each word sequentially across progress 0..0.95
          const threshold = (i / totalWords) * 0.95;
          if (progress >= threshold) {
            word.classList.add("mw-focused");
          } else {
            word.classList.remove("mw-focused");
          }
        });
      });
    }

    // Touch support for mobile: tapping immediately brings the touched item into full focus
    items.forEach((item) => {
      item.addEventListener("touchstart", () => {
        item.classList.add("is-touched");
        item.querySelectorAll(".mw").forEach((w) => w.classList.add("mw-focused"));
        const wordsWrap = item.querySelector(".manfaat-words");
        if (wordsWrap) wordsWrap.style.setProperty("--rot", "0deg");
      }, { passive: true });
    });

    window.addEventListener("scroll", (function (f) { let q = false; return function () { if (q) return; q = true; requestAnimationFrame(function () { q = false; f(); }); }; })(updateScrollEffects), { passive: true });
    window.addEventListener("resize", updateScrollEffects, { passive: true });
    updateScrollEffects();
  })();

  // =========================================================================
  // 11. EKOSISTEM BISNIS (CAROUSEL & DETAIL MODAL)
  // =========================================================================
  (function initEkosistem() {
    const track = document.getElementById("ekosistemTrack");
    if (!track) return;

    const cards = Array.from(track.querySelectorAll(".ekosistem-card"));
    const pillarBtns = Array.from(document.querySelectorAll("#ekosistem .ekosistem-pillar-btn"));
    const prevBtn = document.getElementById("ekosistemPrev");
    const nextBtn = document.getElementById("ekosistemNext");
    const dotsWrap = document.getElementById("ekosistemDots");
    const dots = dotsWrap ? Array.from(dotsWrap.querySelectorAll(".ekosistem-dot")) : [];
    const desktopSplitMQ = window.matchMedia("(min-width: 901px)");

    const modal = document.getElementById("ekosistemModal");
    const modalBackdrop = document.getElementById("ekosistemModalBackdrop");
    const modalClose = document.getElementById("ekosistemModalClose");
    const modalBody = document.getElementById("ekosistemModalBody");

    const EKOSISTEM_DATA = [
      {
        tag: "01 / Layanan & retail",
        title: "ACFA Treatment Co",
        desc: "Lini bisnis utama yang bergerak di bidang jasa perawatan bergaransi serta penjualan produk perawatan mandiri untuk pasar produktif.",
        points: [
          "Layanan cuci dan reparasi sepatu, tas, topi, helm, koper, hingga aksesoris.",
          "Memiliki 13 cabang operasional aktif di berbagai kota Indonesia dengan 10.000+ klien.",
          "Memproduksi lini parfum eksklusif De'Acfa dengan tagline \"Exclusive Care For Your Favorite Items\"."
        ]
      },
      {
        tag: "02 / Supplier chemical",
        title: "Acfalabs",
        desc: "Divisi penyedia bahan baku kimia dan formulasi khusus untuk memastikan setiap cabang menghasilkan kualitas perawatan yang seragam.",
        points: [
          "Menyuplai cairan pembersih, whitening, unyellowing, hingga bahan pewarnaan (recolour) untuk mitra.",
          "Menjaga ketersediaan stok bahan baku langsung dari pusat agar mitra tidak bergantung pada pihak ketiga.",
          "Formulasi disesuaikan untuk keamanan berbagai material sepatu, tas, dan helm."
        ]
      },
      {
        tag: "03 / Manufaktur mesin",
        title: "Acfa Machina",
        desc: "Unit manufaktur peralatan yang merancang dan memproduksi mesin pendukung operasional cuci dan reparasi sepatu.",
        points: [
          "Memproduksi mesin cuci dan peralatan reparasi sepatu khusus kebutuhan gerai.",
          "Mempercepat durasi pengerjaan treatment di cabang dengan standar hasil yang konsisten.",
          "Memudahkan upgrade peralatan seiring peningkatan kapasitas order cabang."
        ]
      }
    ];

    let currentIndex = 0;
    let isDragging = false;
    let hasDragged = false;
    let startX = 0;
    let scrollStart = 0;
    let isPointerDown = false;

    // Helper: Scroll card to center (mobile carousel) or vertical target (desktop split)
    function scrollToCard(index) {
      if (index < 0 || index >= cards.length) return;
      if (desktopSplitMQ.matches) {
        track.scrollLeft = 0;
        setActiveCard(index);
        return;
      }
      const card = cards[index];
      const cardCenter = card.offsetLeft + card.offsetWidth / 2;
      const trackCenter = track.clientWidth / 2;
      const targetScroll = cardCenter - trackCenter;

      track.scrollTo({
        left: targetScroll,
        behavior: "smooth"
      });
      setActiveCard(index);
    }

    // Helper: Update active card and controls
    function setActiveCard(index) {
      if (index < 0 || index >= cards.length) return;
      currentIndex = index;

      cards.forEach((c, i) => {
        const isActive = i === index;
        c.classList.toggle("is-active", isActive);
        c.setAttribute("aria-selected", isActive ? "true" : "false");
      });

      pillarBtns.forEach((btn, i) => {
        btn.classList.toggle("is-active", i === index);
      });

      dots.forEach((dot, i) => {
        const isActive = i === index;
        dot.classList.toggle("active", isActive);
        dot.setAttribute("aria-selected", isActive ? "true" : "false");
      });

      if (prevBtn) prevBtn.disabled = index === 0;
      if (nextBtn) nextBtn.disabled = index === cards.length - 1;
    }

    // Detect closest card to center during horizontal scroll (mobile/tablet)
    let scrollTimeout = null;
    function onTrackScroll() {
      if (desktopSplitMQ.matches) return;
      if (scrollTimeout) cancelAnimationFrame(scrollTimeout);
      scrollTimeout = requestAnimationFrame(() => {
        const trackCenter = track.scrollLeft + track.clientWidth / 2;
        let closestIndex = 0;
        let minDiff = Infinity;

        cards.forEach((card, i) => {
          const cardCenter = card.offsetLeft + card.offsetWidth / 2;
          const diff = Math.abs(cardCenter - trackCenter);
          if (diff < minDiff) {
            minDiff = diff;
            closestIndex = i;
          }
        });

        if (closestIndex !== currentIndex) {
          setActiveCard(closestIndex);
        }
      });
    }

    track.addEventListener("scroll", onTrackScroll, { passive: true });

    // Sync sticky left pillar indicator while scrolling vertically on desktop
    let pageScrollRaf = 0;
    function syncSplitActiveOnScroll() {
      pageScrollRaf = 0;
      if (!desktopSplitMQ.matches) return;
      const targetY = window.innerHeight * 0.38;
      let closestIdx = 0;
      let minDist = Infinity;

      cards.forEach((card, i) => {
        const rect = card.getBoundingClientRect();
        const cardMid = rect.top + rect.height / 2;
        const dist = Math.abs(cardMid - targetY);
        if (dist < minDist) {
          minDist = dist;
          closestIdx = i;
        }
      });

      if (closestIdx !== currentIndex) {
        setActiveCard(closestIdx);
      }
    }

    window.addEventListener("scroll", () => {
      if (!desktopSplitMQ.matches || pageScrollRaf) return;
      pageScrollRaf = requestAnimationFrame(syncSplitActiveOnScroll);
    }, { passive: true });

    // Pillar nav clicks on desktop smoothly scroll to the matching card
    pillarBtns.forEach((btn, i) => {
      btn.addEventListener("click", () => {
        const card = cards[i];
        if (!card) return;
        setActiveCard(i);
        const navOffset = 110 * pageZoom();
        if (window.lenis) {
          window.lenis.scrollTo(card, { offset: -navOffset, duration: 1.0 });
        } else {
          const y = card.getBoundingClientRect().top + window.pageYOffset - navOffset;
          window.scrollTo({ top: y, behavior: "smooth" });
        }
      });
    });

    // Desktop Mouse Drag Handling (mobile/tablet carousel mode only)
    track.addEventListener("mousedown", (e) => {
      if (desktopSplitMQ.matches) return;
      isPointerDown = true;
      hasDragged = false;
      startX = e.pageX;
      scrollStart = track.scrollLeft;
    });

    window.addEventListener("mousemove", (e) => {
      if (!isPointerDown) return;
      const dx = e.pageX - startX;
      if (Math.abs(dx) > 6) {
        hasDragged = true;
        isDragging = true;
        track.scrollLeft = scrollStart - dx;
      }
    });

    window.addEventListener("mouseup", () => {
      if (!isPointerDown) return;
      isPointerDown = false;
      if (hasDragged) {
        setTimeout(() => {
          isDragging = false;
          hasDragged = false;
        }, 50);
      }
    });

    // Touch Swipe Handling for Mobile
    let touchStartX = 0;
    let touchStartY = 0;
    let touchDragged = false;

    track.addEventListener("touchstart", (e) => {
      if (!e.touches.length) return;
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
      touchDragged = false;
    }, { passive: true });

    track.addEventListener("touchmove", (e) => {
      if (!e.touches.length) return;
      const dx = Math.abs(e.touches[0].clientX - touchStartX);
      const dy = Math.abs(e.touches[0].clientY - touchStartY);
      if (dx > 8 || dy > 8) {
        touchDragged = true;
      }
    }, { passive: true });

    track.addEventListener("touchend", () => {
      if (touchDragged) {
        setTimeout(() => {
          touchDragged = false;
        }, 80);
      }
    }, { passive: true });

    // Card Click: Desktop split -> 1-click opens modal directly; Mobile carousel -> inactive centers, active opens modal
    cards.forEach((card, i) => {
      card.addEventListener("click", (e) => {
        if (isDragging || hasDragged || touchDragged) {
          e.preventDefault();
          return;
        }

        if (desktopSplitMQ.matches) {
          setActiveCard(i);
          openModal(i);
          return;
        }

        if (i !== currentIndex) {
          scrollToCard(i);
        } else {
          openModal(i);
        }
      });

      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          setActiveCard(i);
          openModal(i);
        }
      });
    });

    // Arrow Buttons
    if (prevBtn) {
      prevBtn.addEventListener("click", () => {
        scrollToCard(Math.max(0, currentIndex - 1));
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener("click", () => {
        scrollToCard(Math.min(cards.length - 1, currentIndex + 1));
      });
    }

    // Dot Indicators
    dots.forEach((dot, i) => {
      dot.addEventListener("click", () => {
        scrollToCard(i);
      });
    });

    // ==================== MODAL LOGIC ====================
    function openModal(index) {
      const data = EKOSISTEM_DATA[index];
      if (!data || !modal || !modalBody) return;

      const pointsHtml = data.points
        .map(
          (pt) => `
            <li class="modal-point-item">
              <span class="modal-point-icon" aria-hidden="true">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                  <polyline points="20 6 9 17 4 12"></polyline>
                </svg>
              </span>
              <span>${pt}</span>
            </li>`
        )
        .join("");

      modalBody.innerHTML = `
        <span class="modal-header-tag">${data.tag}</span>
        <h3 class="modal-title">${data.title}</h3>
        <p class="modal-desc">${data.desc}</p>
        <ul class="modal-points-list">
          ${pointsHtml}
        </ul>
        <div class="modal-footer-actions">
          <button type="button" class="modal-btn-dismiss" id="modalDismissBtn">Tutup Rincian</button>
          <a href="https://wa.me/${CONFIG.whatsappNumber}?text=Halo%20Tim%20Kemitraan%2C%20saya%20ingin%20tanya%20lebih%20lanjut%20tentang%20entitas%20${encodeURIComponent(data.title)}" target="_blank" rel="noopener" class="modal-btn-cta">
            Konsultasi WhatsApp <span>↗</span>
          </a>
        </div>
      `;

      modal.classList.add("is-open");
      modal.setAttribute("aria-hidden", "false");
      document.body.classList.add("modal-open");
      if (window.lenis) window.lenis.stop();

      const dismissBtn = modalBody.querySelector("#modalDismissBtn");
      if (dismissBtn) dismissBtn.addEventListener("click", closeModal);

      if (modalClose) modalClose.focus();
    }

    function closeModal() {
      if (!modal) return;
      modal.classList.remove("is-open");
      modal.setAttribute("aria-hidden", "true");
      document.body.classList.remove("modal-open");
      if (window.lenis) window.lenis.start();
      if (cards[currentIndex]) cards[currentIndex].focus();
    }

    if (modalClose) modalClose.addEventListener("click", closeModal);
    if (modalBackdrop) modalBackdrop.addEventListener("click", closeModal);

    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && modal && modal.classList.contains("is-open")) {
        closeModal();
      }
    });

    if (desktopSplitMQ.addEventListener) {
      desktopSplitMQ.addEventListener("change", () => {
        scrollToCard(0);
      });
    }

    // Initial positioning
    window.addEventListener("load", () => {
      scrollToCard(0);
      if (typeof ScrollTrigger !== "undefined") {
        ScrollTrigger.refresh();
      }
    });
    scrollToCard(0);
  })();

  // =========================================================================
  // 12. PAKET KEMITRAAN — SLIDE HORIZONTAL DI MOBILE
  // =========================================================================
  (function initPackageMobileSlider() {
    const track = document.getElementById("packageTrack");
    if (!track) return;

    const cards = Array.from(track.querySelectorAll(".package-card"));
    if (!cards.length) return;

    const prevBtn = document.getElementById("packagePrev");
    const nextBtn = document.getElementById("packageNext");
    const dotsWrap = document.getElementById("packageDots");
    const dots = dotsWrap ? Array.from(dotsWrap.querySelectorAll(".ekosistem-dot")) : [];
    const mobileMQ = window.matchMedia("(max-width: 768px)");

    let currentIdx = 0;
    let rafId = 0;

    function setActive(idx) {
      currentIdx = Math.max(0, Math.min(cards.length - 1, idx));
      cards.forEach((card, i) => {
        card.classList.toggle("is-active", i === currentIdx);
      });
      dots.forEach((dot, i) => {
        const active = i === currentIdx;
        dot.classList.toggle("active", active);
        dot.setAttribute("aria-selected", active ? "true" : "false");
      });
      if (prevBtn) prevBtn.disabled = currentIdx === 0;
      if (nextBtn) nextBtn.disabled = currentIdx === cards.length - 1;
    }

    function goToSlide(idx, smooth = true) {
      if (!mobileMQ.matches) return;
      const targetIdx = Math.max(0, Math.min(cards.length - 1, idx));
      const card = cards[targetIdx];
      const left = card.offsetLeft + card.offsetWidth / 2 - track.clientWidth / 2;
      track.scrollTo({
        left: Math.max(0, left),
        behavior: smooth ? "smooth" : "auto"
      });
      setActive(targetIdx);
    }

    function detectClosest() {
      rafId = 0;
      if (!mobileMQ.matches) return;
      const mid = track.scrollLeft + track.clientWidth / 2;
      let best = 0;
      let minDist = Infinity;
      cards.forEach((card, i) => {
        const dist = Math.abs(card.offsetLeft + card.offsetWidth / 2 - mid);
        if (dist < minDist) {
          minDist = dist;
          best = i;
        }
      });
      if (best !== currentIdx) setActive(best);
    }

    track.addEventListener("scroll", () => {
      if (!mobileMQ.matches) return;
      if (!rafId) rafId = requestAnimationFrame(detectClosest);
    }, { passive: true });

    if (prevBtn) prevBtn.addEventListener("click", () => goToSlide(currentIdx - 1));
    if (nextBtn) nextBtn.addEventListener("click", () => goToSlide(currentIdx + 1));

    dots.forEach((dot, i) => {
      dot.addEventListener("click", () => goToSlide(i));
    });

    cards.forEach((card, i) => {
      card.addEventListener("click", (e) => {
        if (!mobileMQ.matches || i === currentIdx) return;
        if (e.target.closest("a, button")) return;
        goToSlide(i);
      });
    });

    if (mobileMQ.matches) {
      setActive(0);
      requestAnimationFrame(() => goToSlide(0, false));
    }

    if (mobileMQ.addEventListener) {
      mobileMQ.addEventListener("change", (e) => {
        if (e.matches) {
          goToSlide(0, false);
        }
      });
    }
  })();
});

// ===== MOBILE FIXES (berjalan saat parsing, sebelum DOMContentLoaded) =====
(function () {
  "use strict";

  var coarse =
    window.matchMedia("(pointer: coarse)").matches || window.innerWidth <= 1024;

  // A4. Resize akibat address bar naik/turun tidak memicu refresh ScrollTrigger
  if (window.ScrollTrigger && typeof ScrollTrigger.config === "function") {
    ScrollTrigger.config({ ignoreMobileResize: true });
  }

  // A4. Di layar sentuh: abaikan resize yang lebarnya tidak berubah,
  // dan debounce 200ms untuk resize yang lebarnya berubah (rotasi layar).
  if (coarse) {
    var lastW = window.innerWidth;
    var timer = null;
    var redispatching = false;

    window.addEventListener("resize", function (e) {
      if (redispatching) return;
      e.stopImmediatePropagation();
      if (window.innerWidth === lastW) return;

      clearTimeout(timer);
      timer = setTimeout(function () {
        lastW = window.innerWidth;
        redispatching = true;
        window.dispatchEvent(new Event("resize"));
        redispatching = false;
      }, 200);
    });
  }

  // B15. Menu mobile: tutup dengan Escape atau tap di luar menu
  var toggle = document.getElementById("menuToggle");
  var nav = document.getElementById("mainNav");

  function closeMenu() {
    if (!toggle || !nav || !nav.classList.contains("open")) return;
    nav.classList.remove("open");
    toggle.setAttribute("aria-expanded", "false");
    toggle.querySelectorAll(".hamburger-line").forEach(function (line) {
      line.removeAttribute("style");
    });
  }

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeMenu();
  });

  document.addEventListener("pointerdown", function (e) {
    if (!nav || !toggle || !nav.classList.contains("open")) return;
    if (nav.contains(e.target) || toggle.contains(e.target)) return;
    closeMenu();
  });
})();




// =========================================================================
// SLIDER MOBILE (Gerai & Cabang, Layanan & Chemical): indikator titik
// =========================================================================
(function () {
  var sliders = document.querySelectorAll("[data-slider]");
  sliders.forEach(function (track) {
    var dotsWrap = track.nextElementSibling;
    if (!dotsWrap || !dotsWrap.classList.contains("slider-dots")) return;
    var cards = Array.prototype.slice.call(track.children);
    var dots = [];

    cards.forEach(function () {
      var d = document.createElement("span");
      dotsWrap.appendChild(d);
      dots.push(d);
    });

    function update() {
      var max = track.scrollWidth - track.clientWidth;
      var idx = 0;
      if (max > 0 && track.scrollLeft >= max - 4) {
        idx = cards.length - 1;
      } else {
        var best = Infinity;
        cards.forEach(function (c, i) {
          var dist = Math.abs(c.offsetLeft - track.offsetLeft - track.scrollLeft - parseFloat(getComputedStyle(track).paddingLeft || 0));
          if (dist < best) { best = dist; idx = i; }
        });
      }
      dots.forEach(function (d, i) { d.classList.toggle("active", i === idx); });
    }

    var ticking = false;
    track.addEventListener("scroll", function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () { update(); ticking = false; });
    }, { passive: true });
    window.addEventListener("resize", update);
    update();
  });
}
)
  ();

// =========================================================================
// TAB SWITCHER: KONSEP GERAI MITRA & RUANG KERJA
// =========================================================================
(function () {
  var showcaseBlock = document.getElementById("showcaseGerai");
  if (!showcaseBlock) return;

  var tabBtns = Array.prototype.slice.call(showcaseBlock.querySelectorAll(".showcase-tab-btn"));
  var panels = Array.prototype.slice.call(showcaseBlock.querySelectorAll(".showcase-tab-panel"));

  tabBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var targetId = btn.getAttribute("data-tab-target");

      tabBtns.forEach(function (b) {
        var isTarget = b === btn;
        b.classList.toggle("is-active", isTarget);
        b.setAttribute("aria-selected", isTarget ? "true" : "false");
      });

      panels.forEach(function (panel) {
        var isTarget = panel.id === targetId;
        panel.classList.toggle("is-active", isTarget);
        panel.hidden = !isTarget;

        if (isTarget) {
          // Pastikan kartu pada tab yang baru dibuka langsung terlihat (tidak tertahan blur reveal)
          panel.querySelectorAll(".reveal-item").forEach(function (item) {
            item.classList.add("is-visible");
          });

          // Reset posisi horizontal slider & titik indikator di versi mobile
          var sliderTrack = panel.querySelector("[data-slider]");
          if (sliderTrack) {
            sliderTrack.scrollTo({ left: 0, behavior: "auto" });
            sliderTrack.dispatchEvent(new Event("scroll"));
          }
        }
      });
    });
  });
})();

// =========================================================================
// AUTO-HIDE NAVBAR & TOMBOL WHATSAPP SAAT TIDAK ADA GERAKAN (IDLE 2.5 DETIK)
// =========================================================================
(function () {
  var header = document.querySelector(".site-header");
  var waBtn = document.querySelector(".floating-wa-btn");
  var mainNav = document.getElementById("mainNav");
  if (!header && !waBtn) return;

  var idleTimer = null;
  var isPointerInsideUI = false;
  var IDLE_DELAY = 1500; // 1.5 detik tanpa gerakan

  function showFloatingUI() {
    if (header) header.classList.remove("is-auto-hidden");
    if (waBtn) waBtn.classList.remove("is-auto-hidden");
  }

  function hideFloatingUI() {
    // Tetap tampil jika masih di bagian paling atas halaman (Hero)
    if (window.scrollY < 100) return;
    // Jangan sembunyi jika kursor sedang mengarah ke navbar / tombol WA
    if (isPointerInsideUI) return;
    // Jangan sembunyi jika menu mobile sedang terbuka
    if (mainNav && mainNav.classList.contains("open")) return;

    if (header) header.classList.add("is-auto-hidden");
    if (waBtn) waBtn.classList.add("is-auto-hidden");
  }

  function resetIdleTimer() {
    showFloatingUI();
    clearTimeout(idleTimer);
    if (window.scrollY >= 100) {
      idleTimer = setTimeout(hideFloatingUI, IDLE_DELAY);
    }
  }

  // Jeda auto-hide saat kursor berada di atas navbar atau tombol WhatsApp
  [header, waBtn].forEach(function (el) {
    if (!el) return;
    el.addEventListener("mouseenter", function () {
      isPointerInsideUI = true;
      showFloatingUI();
      clearTimeout(idleTimer);
    });
    el.addEventListener("mouseleave", function () {
      isPointerInsideUI = false;
      resetIdleTimer();
    });
  });

  // Dengarkan gerakan pengguna (scroll, mouse, sentuhan, keyboard)
  ["scroll", "mousemove", "pointermove", "touchstart", "keydown"].forEach(function (evt) {
    window.addEventListener(evt, resetIdleTimer, { passive: true });
  });
})();

// =========================================================================
// GALERI GERAI & WORKSHOP LIGHTBOX POPUP (DESKTOP & MOBILE)
// =========================================================================
(function () {
  var showcaseBlock = document.getElementById("showcaseGerai");
  var modal = document.getElementById("galleryLightboxModal");
  if (!showcaseBlock || !modal) return;

  var backdrop = document.getElementById("galleryLightboxBackdrop");
  var closeBtn = document.getElementById("galleryLightboxClose");
  var modalImg = document.getElementById("galleryLightboxImg");
  var modalTag = document.getElementById("galleryLightboxTag");
  var modalTitle = document.getElementById("galleryLightboxTitle");
  var modalDesc = document.getElementById("galleryLightboxDesc");
  var cards = Array.prototype.slice.call(showcaseBlock.querySelectorAll(".branch-card"));
  var lastFocusedCard = null;

  var ZOOM_ICON_SVG =
    '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
    'stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">' +
    '<circle cx="11" cy="11" r="7"></circle>' +
    '<line x1="21" y1="21" x2="16.65" y2="16.65"></line>' +
    '<line x1="11" y1="8" x2="11" y2="14"></line>' +
    '<line x1="8" y1="11" x2="14" y2="11"></line>' +
    "</svg>";

  function openGalleryLightbox(card) {
    var img = card.querySelector(".branch-media img");
    if (!img || !modalImg) return;

    var badge = card.querySelector(".branch-badge");
    var titleEl = card.querySelector(".branch-caption h4");
    var descEl = card.querySelector(".branch-caption p");

    modalImg.src = img.currentSrc || img.getAttribute("src") || "";
    modalImg.alt = img.getAttribute("alt") || (titleEl ? titleEl.textContent.trim() : "");

    if (modalTag) {
      var badgeText = badge ? badge.textContent.trim() : "";
      modalTag.textContent = badgeText;
      modalTag.style.display = badgeText ? "inline-block" : "none";
    }
    if (modalTitle) {
      modalTitle.textContent = titleEl ? titleEl.textContent.trim() : "";
      modalTitle.style.display = "block";
    }
    if (modalDesc) {
      modalDesc.textContent = descEl ? descEl.textContent.trim() : "";
      modalDesc.style.display = "block";
    }

    lastFocusedCard = card;
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");
    if (window.lenis) window.lenis.stop();

    if (closeBtn) closeBtn.focus({ preventScroll: true });
  }

  function closeGalleryLightbox() {
    if (!modal.classList.contains("is-open")) return;
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");

    if (!document.querySelector(".ekosistem-modal.is-open")) {
      document.body.classList.remove("modal-open");
      if (window.lenis) window.lenis.start();
    }

    if (lastFocusedCard) {
      lastFocusedCard.focus({ preventScroll: true });
      lastFocusedCard = null;
    }
  }

  cards.forEach(function (card) {
    var media = card.querySelector(".branch-media");
    var titleEl = card.querySelector(".branch-caption h4");
    var labelTitle = titleEl ? titleEl.textContent.trim() : "gambar gerai";

    if (media && !media.querySelector(".branch-zoom-hint")) {
      var hint = document.createElement("span");
      hint.className = "branch-zoom-hint";
      hint.setAttribute("aria-hidden", "true");
      hint.innerHTML = ZOOM_ICON_SVG;
      media.appendChild(hint);
    }

    card.setAttribute("role", "button");
    card.setAttribute("tabindex", "0");
    card.setAttribute("aria-label", "Perbesar gambar: " + labelTitle);

    card.addEventListener("click", function () {
      openGalleryLightbox(card);
    });

    card.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openGalleryLightbox(card);
      }
    });
  });

  if (closeBtn) closeBtn.addEventListener("click", closeGalleryLightbox);
  if (backdrop) backdrop.addEventListener("click", closeGalleryLightbox);

  window.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && modal.classList.contains("is-open")) {
      closeGalleryLightbox();
    }
  });
})();

// =========================================================================
// LAYANAN & CHEMICAL DETAIL MODAL (DESKTOP & MOBILE)
// =========================================================================
(function () {
  var modal = document.getElementById("layananModal");
  var backdrop = document.getElementById("layananModalBackdrop");
  var closeBtn = document.getElementById("layananModalClose");
  var modalBody = document.getElementById("layananModalBody");
  var cards = Array.prototype.slice.call(document.querySelectorAll(".product-service-card[data-layanan]"));
  if (!modal || !modalBody || !cards.length) return;

  var WA_NUMBER = "6282359637321";
  var lastFocusedCard = null;

  var LAYANAN_DATA = {
    "shoe-care": {
      tag: "01 / Shoe care",
      title: "Shoe Care",
      desc: "Layanan perawatan sepatu harian hingga kolektor, didukung rangkaian formula Acfalabs yang aman menjaga lem, warna, dan tekstur material.",
      points: [
        "Sub-layanan: Fast & Deep Cleaning, Leather & Suede Revival, Unyellowing Midsole, Recolor/Repaint, dan Hydrophobic Coating.",
        "Formula Chemical: Foam Cleaner pH-netral tanpa deterjen keras untuk upper mesh, kanvas, dan knit agar tidak menguning.",
        "Treatment Khusus: Suede & Nubuck Conditioner serta Oxidizing Gel terkontrol untuk mengembalikan kecerahan sol oksidasi.",
        "Finishing Proteksi: Water-repellent coating anti-air & anti-debu serta parfum anti-bakteri standar workshop ACFA."
      ]
    },
    "helmet-care": {
      tag: "02 / Helmet care",
      title: "Helmet Care",
      desc: "Perawatan helm menyeluruh dari busa interior hingga kilap cangkang luar dan kejernihan visor dengan formula antibakteri.",
      points: [
        "Sub-layanan: Deep Cleaning Busa & Tali Helm, Polish Body Shell, Visor De-fog & Anti-Scratch Care, serta Sanitasi Ozone.",
        "Formula Chemical: Interior Sanitizer & Enzymatic Cleaner yang mengangkat minyak kulit kepala dan keringat tanpa merusak busa.",
        "Treatment Visor & Shell: Hydrophobic Visor Polish agar air hujan cepat turun dan Wax Shield pelindung cat helm.",
        "Sterilisasi: Kombinasi fogging & pengeringan terkontrol agar helm bebas bau apek dan aman dipakai langsung."
      ]
    },
    "koper-care": {
      tag: "03 / Koper care",
      title: "Koper Care",
      desc: "Solusi perawatan koper kabin hingga bagasi besar setelah perjalanan jauh, mengangkat noda bandara dan menjaga kelancaran mekanik koper.",
      points: [
        "Sub-layanan: Pembersihan Eksterior Hardcase & Fabric, Penghilangan Stiker/Residue Bandara, Servis Roda & Handle, dan Sanitasi Dalam.",
        "Formula Chemical: Adhesive & Tar Remover aman bodi polikarbonat/ABS yang melunakkan bekas selotip tanpa menggores permukaan.",
        "Interior Care: Kain Pelapis Deep Cleaner & Neutralizer untuk menghilangkan bau lembap setelah penyimpanan lama.",
        "Mechanical Care: Pelumas kering & pembersih bearing roda serta resleting agar putaran kembali ringan."
      ]
    },
    "stroller-care": {
      tag: "04 / Stroller care",
      title: "Stroller Care",
      desc: "Perawatan khusus perlengkapan bayi dengan standar kebersihan ekstra, memastikan setiap bagian aman untuk kulit sensitif anak.",
      points: [
        "Sub-layanan: Deep Clean Kain Jok & Kanopi, Pembersihan Rangka Aluminium/Plastik, Roda & Rem, serta Sterilisasi UV/Ozone.",
        "Formula Chemical: Baby-Safe Botanical Cleaner (non-toksik, bebas alkohol keras, bebas pemutih, dan hipoalergenik).",
        "Sterilisasi Higiene: Anti-mite & bio-sanitizer untuk membasmi tungau, sisa tumpahan susu/makanan, serta kuman pada sabuk pengaman.",
        "Finishing Aman: Pembilasan menyeluruh bebas residu kimia dan pewangi lembut khusus perlengkapan bayi."
      ]
    },
    "topi-care": {
      tag: "05 / Topi care",
      title: "Topi Care",
      desc: "Pembersihan presisi untuk topi snapback, baseball cap, hingga bucket hat tanpa mengubah bentuk mahkota maupun merusak karton visor.",
      points: [
        "Sub-layanan: Sweatband Stain Removal, Crown Deep Clean dengan Blocking Frame, Reshape Visor, dan Color Protection.",
        "Formula Chemical: Gentle Sweat-Break Solution yang melarutkan kerak garam keringat dan minyak di bagian dahi topi.",
        "Proteksi Warna: Anti-bleeding agent untuk menjaga panel warna kontras dan bordir tetap tajam tanpa luntur.",
        "Pengeringan Terstruktur: Menggunakan cetakan penahan bentuk dan pengering suhu rendah agar siluet topi tetap tegak."
      ]
    },
    "bag-care": {
      tag: "06 / Bag care",
      title: "Bag Care",
      desc: "Perawatan lengkap tas kasual, ransel kerja, hingga tas kulit premium dengan kontrol kelembapan dan proteksi anti-jamur.",
      points: [
        "Sub-layanan: Deep Cleaning Canvas/Nylon, Leather Conditioning & Spa, Pembersihan Lining Dalam, dan Polish Hardware Logam.",
        "Formula Chemical: Leather Cream & Mild Milk Cleanser untuk menutrisi pori kulit agar tetap lentur dan tidak pecah-pecah.",
        "Anti-Jamur Tropis: Anti-fungal treatment yang mencegah bercak jamur pada tas yang lama disimpan di lemari lembap.",
        "Finishing Proteksi: Coating pelindung noda cair untuk material kain/kulit serta pengkilap resleting dan pengait tas."
      ]
    }
  };

  function openLayananModal(card) {
    var key = card.getAttribute("data-layanan");
    var data = LAYANAN_DATA[key];
    if (!data) return;

    var pointsHtml = data.points
      .map(function (pt) {
        return (
          '<li class="modal-point-item">' +
          '<span class="modal-point-icon" aria-hidden="true">' +
          '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">' +
          '<polyline points="20 6 9 17 4 12"></polyline>' +
          "</svg>" +
          "</span>" +
          "<span>" + pt + "</span>" +
          "</li>"
        );
      })
      .join("");

    modalBody.innerHTML =
      '<span class="modal-header-tag">' + data.tag + "</span>" +
      '<h3 class="modal-title" id="layananModalTitle">' + data.title + "</h3>" +
      '<p class="modal-desc">' + data.desc + "</p>" +
      '<p class="layanan-modal-subhead">Cakupan Layanan &amp; Formula Chemical</p>' +
      '<ul class="modal-points-list">' + pointsHtml + "</ul>" +
      '<div class="modal-footer-actions">' +
      '<button type="button" class="modal-btn-dismiss" id="layananDismissBtn">Tutup Rincian</button>' +
      '<a href="https://wa.me/' + WA_NUMBER + "?text=Halo%20Tim%20Kemitraan%2C%20saya%20ingin%20tanya%20detail%20layanan%20dan%20chemical%20untuk%20kategori%20" + encodeURIComponent(data.title) + '" target="_blank" rel="noopener" class="modal-btn-cta">' +
      "Konsultasi WhatsApp <span>↗</span>" +
      "</a>" +
      "</div>";

    lastFocusedCard = card;
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");
    if (window.lenis) window.lenis.stop();

    var dismissBtn = modalBody.querySelector("#layananDismissBtn");
    if (dismissBtn) dismissBtn.addEventListener("click", closeLayananModal);
    if (closeBtn) closeBtn.focus();
  }

  function closeLayananModal() {
    if (!modal.classList.contains("is-open")) return;
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");

    if (!document.querySelector(".ekosistem-modal.is-open")) {
      document.body.classList.remove("modal-open");
      if (window.lenis) window.lenis.start();
    }

    if (lastFocusedCard) {
      lastFocusedCard.focus();
      lastFocusedCard = null;
    }
  }

  cards.forEach(function (card) {
    card.addEventListener("click", function () {
      openLayananModal(card);
    });

    card.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openLayananModal(card);
      }
    });
  });

  if (closeBtn) closeBtn.addEventListener("click", closeLayananModal);
  if (backdrop) backdrop.addEventListener("click", closeLayananModal);

  window.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && modal.classList.contains("is-open")) {
      closeLayananModal();
    }
  });
})();

// =========================================================================
// SIMULASI BEP & KOMPARASI MODAL (#paket)
// =========================================================================
(function () {
  var openBtn = document.getElementById("openBepModalBtn");
  var modal = document.getElementById("bepModal");
  if (!openBtn || !modal) return;

  var dialog = modal.querySelector(".ekosistem-modal-dialog");
  var backdrop = document.getElementById("bepModalBackdrop");
  var closeBtn = document.getElementById("bepModalClose");
  var dismissBtn = document.getElementById("bepModalDismissBtn");
  var tabBtns = Array.prototype.slice.call(modal.querySelectorAll("[data-bep-tab]"));
  var tabPanels = Array.prototype.slice.call(modal.querySelectorAll("[data-bep-panel]"));

  function setActiveBepTab(tabKey) {
    tabBtns.forEach(function (btn) {
      var active = btn.getAttribute("data-bep-tab") === tabKey;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", active ? "true" : "false");
    });

    tabPanels.forEach(function (panel) {
      var active = panel.getAttribute("data-bep-panel") === tabKey;
      panel.classList.toggle("is-active", active);
      panel.hidden = !active;
    });

    if (dialog) dialog.scrollTop = 0;
  }

  function openBepModal() {
    setActiveBepTab("bep-komparasi");
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");
    if (window.lenis) window.lenis.stop();
    if (dialog) dialog.scrollTop = 0;
    if (closeBtn) closeBtn.focus({ preventScroll: true });
  }

  function closeBepModal() {
    if (!modal.classList.contains("is-open")) return;
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");

    if (!document.querySelector(".ekosistem-modal.is-open")) {
      document.body.classList.remove("modal-open");
      if (window.lenis) window.lenis.start();
    }

    openBtn.focus();
  }

  tabBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      setActiveBepTab(btn.getAttribute("data-bep-tab"));
    });
  });

  openBtn.addEventListener("click", openBepModal);
  if (closeBtn) closeBtn.addEventListener("click", closeBepModal);
  if (dismissBtn) dismissBtn.addEventListener("click", closeBepModal);
  if (backdrop) backdrop.addEventListener("click", closeBepModal);

  window.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && modal.classList.contains("is-open")) {
      closeBepModal();
    }
  });
})();
// =========================================================================
  // 4. FORMULIR KONSULTASI + TURNSTILE CAPTCHA + RATE LIMIT (LOCALSTORAGE)
  // =========================================================================
  const partnerForm = document.getElementById("partnerInquiryForm");

  if (partnerForm) {
    const RATE_LIMIT_KEY = "acfa_wa_form_submissions";
    const MAX_ATTEMPTS = 3;
    const WINDOW_MS = 5 * 60 * 1000; // 5 menit

    partnerForm.addEventListener("submit", (e) => {
      e.preventDefault();

      const name = document.getElementById("formName").value.trim();
      const city = document.getElementById("formCity").value.trim();
      const captchaError = document.getElementById("captchaError");

      const showError = (msg) => {
        if (captchaError) {
          captchaError.textContent = msg;
          captchaError.style.display = "block";
        }
      };

      const hideError = () => {
        if (captchaError) {
          captchaError.style.display = "none";
        }
      };

      // 1. Cek Rate Limit di browser
      const now = Date.now();
      let timestamps = [];
      try {
        timestamps = JSON.parse(localStorage.getItem(RATE_LIMIT_KEY) || "[]");
        if (!Array.isArray(timestamps)) timestamps = [];
      } catch (_) {
        timestamps = [];
      }

      timestamps = timestamps.filter((ts) => typeof ts === "number" && now - ts < WINDOW_MS);

      if (timestamps.length >= MAX_ATTEMPTS) {
        const waitSeconds = Math.max(1, Math.ceil((WINDOW_MS - (now - timestamps[0])) / 1000));
        showError(`Terlalu banyak pengiriman. Silakan tunggu ${waitSeconds} detik lagi sebelum mengirim ulang.`);
        return;
      }

      // 2. Cek token Cloudflare Turnstile
      const turnstileToken = document.querySelector('[name="cf-turnstile-response"]')?.value;
      if (!turnstileToken) {
        showError("Silakan selesaikan verifikasi keamanan terlebih dahulu.");
        return;
      }

      hideError();

      // Catat waktu pengiriman valid
      timestamps.push(now);
      try {
        localStorage.setItem(RATE_LIMIT_KEY, JSON.stringify(timestamps));
      } catch (_) {
        // Abaikan jika storage penuh atau diblokir browser
      }

      // 3. Susun pesan WhatsApp
      let details = `• Nama: ${name}\n• Kota: ${city}`;
      if (selectedPackage) {
        details += `\n• Minat Paket: ${selectedPackage}`;
      }

      const message =
        `Halo Tim Kemitraan acfatreatment,\n\n` +
        `Saya tertarik untuk konsultasi peluang kemitraan:\n` +
        `${details}\n\n` +
        `Mohon informasi lebih lanjut dan arahan selanjutnya. Terima kasih!`;

      const waUrl = `https://wa.me/${CONFIG.whatsappNumber}?text=${encodeURIComponent(message)}`;

      if (window.turnstile && typeof window.turnstile.reset === "function") {
        window.turnstile.reset();
      }

      window.open(waUrl, "_blank", "noopener,noreferrer");
    });
  }

// =========================================================================
// INFINITE HORIZONTAL MARQUEE (VANILLA JS DUPLICATE CONTENT CONTROLLER)
// =========================================================================
(function () {
  function initBrandMarquee() {
    var track = document.getElementById("brandMarqueeTrack");
    if (!track) return;

    var baseGroup = track.querySelector("[data-marquee-group]");
    var viewport = track.parentElement;
    if (!baseGroup || !viewport) return;

    var reducedMotionMQ = window.matchMedia("(prefers-reduced-motion: reduce)");
    var SPEED_PX_PER_SEC = 90;

    function buildMarquee() {
      // Hapus kloningan lama sebelum menghitung ulang
      var oldClones = track.querySelectorAll("[data-marquee-clone]");
      for (var i = 0; i < oldClones.length; i++) {
        track.removeChild(oldClones[i]);
      }

      if (reducedMotionMQ.matches) {
        track.style.removeProperty("--marquee-shift");
        track.style.removeProperty("--marquee-duration");
        return;
      }

      var groupWidth = baseGroup.getBoundingClientRect().width;
      var viewportWidth = viewport.getBoundingClientRect().width;
      if (groupWidth <= 0 || viewportWidth <= 0) return;

      // Gandakan konten hingga cukup menutup viewport + 1 siklus penuh tanpa celah kosong
      var minTotalWidth = viewportWidth + groupWidth;
      var totalGroups = 1;
      while (totalGroups < 2 || totalGroups * groupWidth < minTotalWidth) {
        var clone = baseGroup.cloneNode(true);
        clone.removeAttribute("data-marquee-group");
        clone.setAttribute("data-marquee-clone", "true");
        clone.setAttribute("aria-hidden", "true");
        track.appendChild(clone);
        totalGroups++;
      }

      var durationSec = Math.max(12, groupWidth / SPEED_PX_PER_SEC);
      track.style.setProperty("--marquee-shift", "-" + groupWidth.toFixed(2) + "px");
      track.style.setProperty("--marquee-duration", durationSec.toFixed(2) + "s");
    }

    buildMarquee();

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(buildMarquee);
    }

    var resizeTimer = null;
    window.addEventListener("resize", function () {
      if (resizeTimer) clearTimeout(resizeTimer);
      resizeTimer = setTimeout(buildMarquee, 150);
    }, { passive: true });

    if (reducedMotionMQ.addEventListener) {
      reducedMotionMQ.addEventListener("change", buildMarquee);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initBrandMarquee);
  } else {
    initBrandMarquee();
  }
})();

// =========================================================================
// SMOOTH CURSOR (VANILLA JS SPRING PHYSICS + ROTATION CONTROLLER)
// =========================================================================
(function () {
  function createSpring(initialValue, config) {
    return {
      value: initialValue,
      target: initialValue,
      velocity: 0,
      damping: config.damping,
      stiffness: config.stiffness,
      mass: config.mass || 1,
      restDelta: config.restDelta || 0.001,
    };
  }

  function stepSpring(spring, dtSec) {
    // Sub-step integration keeps stiff springs stable across frame rates
    var maxStep = 0.008;
    var remaining = dtSec;

    while (remaining > 0) {
      var step = remaining > maxStep ? maxStep : remaining;
      var force = spring.stiffness * (spring.target - spring.value);
      var dampingForce = spring.damping * spring.velocity;
      var acceleration = (force - dampingForce) / spring.mass;

      spring.velocity += acceleration * step;
      spring.value += spring.velocity * step;
      remaining -= step;
    }

    var settled =
      Math.abs(spring.target - spring.value) < spring.restDelta &&
      Math.abs(spring.velocity) < spring.restDelta;

    if (settled) {
      spring.value = spring.target;
      spring.velocity = 0;
      return false;
    }
    return true;
  }

  function initSmoothCursor() {
    var cursorEl = document.getElementById("smoothCursor");
    if (!cursorEl || !window.matchMedia) return;

    var finePointerMQ = window.matchMedia("(hover: hover) and (pointer: fine)");
    var reducedMotionMQ = window.matchMedia("(prefers-reduced-motion: reduce)");

    var baseSpring = { damping: 45, stiffness: 550, mass: 1, restDelta: 0.001 };
    var cursorX = createSpring(0, baseSpring);
    var cursorY = createSpring(0, baseSpring);
    var rotation = createSpring(0, { damping: 60, stiffness: 300, mass: 1, restDelta: 0.001 });
    var scale = createSpring(0, { damping: 35, stiffness: 500, mass: 1, restDelta: 0.001 });

    var isEnabled = false;
    var hasEntered = false;
    var isSuspended = false;
    var coordScale = 1;
    var rafId = 0;
    var scaleResetTimer = null;
    var lastFrameTime = 0;
    var lastMousePos = { x: 0, y: 0 };
    var lastMoveTime = Date.now();
    var previousAngle = 0;
    var accumulatedRotation = 0;
    var mouseMoveThrottleRaf = 0;
    var latestMouseEvent = null;

    var SUSPEND_SELECTOR =
      "input, textarea, select, [contenteditable='true'], .cf-turnstile, iframe";

    function measureCoordScale() {
      var prevTransform = cursorEl.style.transform;
      cursorEl.style.transform = "translate3d(100px, 100px, 0)";
      var rect = cursorEl.getBoundingClientRect();
      cursorEl.style.transform = prevTransform;
      if (rect && rect.left > 20) {
        coordScale = rect.left / 100;
      } else {
        coordScale = 1;
      }
    }

    function render() {
      var x = cursorX.value / coordScale;
      var y = cursorY.value / coordScale;
      // Put translate(-12.7px, -2.8px) last so the arrow tip stays pinned at (x, y) even when rotating/scaling
      cursorEl.style.transform =
        "translate3d(" +
        x.toFixed(2) +
        "px, " +
        y.toFixed(2) +
        "px, 0) rotate(" +
        rotation.value.toFixed(2) +
        "deg) scale(" +
        scale.value.toFixed(4) +
        ") translate(-12.7px, -2.8px)";
    }

    function tick(now) {
      if (!lastFrameTime) lastFrameTime = now;
      var dtSec = Math.min((now - lastFrameTime) / 1000, 0.032);
      lastFrameTime = now;

      var movingX = stepSpring(cursorX, dtSec);
      var movingY = stepSpring(cursorY, dtSec);
      var movingRot = stepSpring(rotation, dtSec);
      var movingScale = stepSpring(scale, dtSec);

      render();

      if (movingX || movingY || movingRot || movingScale) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = 0;
        lastFrameTime = 0;
      }
    }

    function startLoop() {
      if (!rafId) {
        lastFrameTime = 0;
        rafId = requestAnimationFrame(tick);
      }
    }

    function hideCursor() {
      hasEntered = false;
      cursorEl.classList.remove("is-visible");
      if (isSuspended) {
        isSuspended = false;
        document.body.classList.remove("smooth-cursor-suspended");
      }
    }

    function updateSuspendState(target) {
      var shouldSuspend =
        Boolean(target && typeof target.closest === "function" && target.closest(SUSPEND_SELECTOR));
      if (shouldSuspend !== isSuspended) {
        isSuspended = shouldSuspend;
        document.body.classList.toggle("smooth-cursor-suspended", shouldSuspend);
      }
    }

    function processMouseMove(e) {
      var currentPos = { x: e.clientX, y: e.clientY };
      updateSuspendState(e.target);

      if (!hasEntered) {
        hasEntered = true;
        measureCoordScale();
        cursorX.value = currentPos.x;
        cursorX.target = currentPos.x;
        cursorX.velocity = 0;
        cursorY.value = currentPos.y;
        cursorY.target = currentPos.y;
        cursorY.velocity = 0;
        scale.value = 0;
        scale.target = 1;
        scale.velocity = 0;
        lastMousePos = currentPos;
        lastMoveTime = Date.now();
        render();
        cursorEl.classList.add("is-visible");
        startLoop();
        return;
      }

      var now = Date.now();
      var deltaTime = now - lastMoveTime;
      var vx = 0;
      var vy = 0;

      if (deltaTime > 0) {
        vx = (currentPos.x - lastMousePos.x) / deltaTime;
        vy = (currentPos.y - lastMousePos.y) / deltaTime;
      }

      lastMoveTime = now;
      lastMousePos = currentPos;

      cursorX.target = currentPos.x;
      cursorY.target = currentPos.y;

      var speed = Math.sqrt(vx * vx + vy * vy);
      if (speed > 0.1) {
        var currentAngle = Math.atan2(vy, vx) * (180 / Math.PI) + 90;
        var angleDiff = currentAngle - previousAngle;
        if (angleDiff > 180) angleDiff -= 360;
        if (angleDiff < -180) angleDiff += 360;

        accumulatedRotation += angleDiff;
        rotation.target = accumulatedRotation;
        previousAngle = currentAngle;

        scale.target = 0.95;
        if (scaleResetTimer) clearTimeout(scaleResetTimer);
        scaleResetTimer = setTimeout(function () {
          scale.target = 1;
          startLoop();
        }, 150);
      }

      startLoop();
    }

    function onMouseMove(e) {
      latestMouseEvent = e;
      if (mouseMoveThrottleRaf) return;
      mouseMoveThrottleRaf = requestAnimationFrame(function () {
        mouseMoveThrottleRaf = 0;
        if (isEnabled && latestMouseEvent) {
          processMouseMove(latestMouseEvent);
        }
      });
    }

    function onMouseDown(e) {
      if (!isEnabled) return;
      updateSuspendState(e.target);
      cursorX.value = e.clientX;
      cursorX.target = e.clientX;
      cursorX.velocity = 0;
      cursorY.value = e.clientY;
      cursorY.target = e.clientY;
      cursorY.velocity = 0;
      scale.target = 0.85;
      render();
      startLoop();
    }

    function onMouseUp() {
      if (!isEnabled) return;
      scale.target = 1;
      startLoop();
    }

    function onMouseOver(e) {
      if (isEnabled) updateSuspendState(e.target);
    }

    function onResize() {
      if (isEnabled) measureCoordScale();
    }

    function enable() {
      if (isEnabled) return;
      isEnabled = true;
      document.body.classList.add("has-smooth-cursor");
      measureCoordScale();
      window.addEventListener("mousemove", onMouseMove, { passive: true });
      window.addEventListener("mousedown", onMouseDown, { passive: true });
      window.addEventListener("mouseup", onMouseUp, { passive: true });
      window.addEventListener("resize", onResize, { passive: true });
      document.addEventListener("mouseover", onMouseOver, { passive: true });
      document.addEventListener("mouseleave", hideCursor);
      window.addEventListener("blur", hideCursor);
    }

    function disable() {
      if (!isEnabled) return;
      isEnabled = false;
      hideCursor();
      document.body.classList.remove("has-smooth-cursor");
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mousedown", onMouseDown);
      window.removeEventListener("mouseup", onMouseUp);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("mouseover", onMouseOver);
      document.removeEventListener("mouseleave", hideCursor);
      window.removeEventListener("blur", hideCursor);
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      if (mouseMoveThrottleRaf) {
        cancelAnimationFrame(mouseMoveThrottleRaf);
        mouseMoveThrottleRaf = 0;
      }
      if (scaleResetTimer) {
        clearTimeout(scaleResetTimer);
        scaleResetTimer = null;
      }
      latestMouseEvent = null;
    }

    function syncAvailability() {
      if (finePointerMQ.matches && !reducedMotionMQ.matches) {
        enable();
      } else {
        disable();
      }
    }

    syncAvailability();

    if (finePointerMQ.addEventListener) {
      finePointerMQ.addEventListener("change", syncAvailability);
    }
    if (reducedMotionMQ.addEventListener) {
      reducedMotionMQ.addEventListener("change", syncAvailability);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initSmoothCursor);
  } else {
    initSmoothCursor();
  }
})();

// =========================================================================
// SITE PRELOADER (VANILLA JS FADE-OUT & SMOOTH HERO ENTRANCE)
// =========================================================================
(function () {
  function initSitePreloader() {
    var preloader = document.getElementById("sitePreloader");
    if (!preloader) {
      document.body.classList.remove("is-preloading");
      return;
    }

    var reducedMotion =
      window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) {
      preloader.classList.add("is-done");
      preloader.setAttribute("aria-hidden", "true");
      document.body.classList.remove("is-preloading");
      return;
    }

    var startTime = Date.now();
    var MIN_DISPLAY_MS = 750;
    var MAX_WAIT_MS = 2800;
    var hasFinished = false;
    var fallbackTimer = null;

    function finishPreloader() {
      if (hasFinished) return;
      hasFinished = true;
      if (fallbackTimer) clearTimeout(fallbackTimer);

      preloader.classList.add("is-fading-out");

      setTimeout(function () {
        document.body.classList.remove("is-preloading");
      }, 220);

      setTimeout(function () {
        preloader.classList.add("is-done");
        preloader.setAttribute("aria-hidden", "true");
      }, 720);
    }

    function scheduleFinish() {
      var elapsed = Date.now() - startTime;
      var remaining = Math.max(0, MIN_DISPLAY_MS - elapsed);
      setTimeout(finishPreloader, remaining);
    }

    fallbackTimer = setTimeout(finishPreloader, MAX_WAIT_MS);

    if (document.readyState === "complete") {
      scheduleFinish();
    } else {
      window.addEventListener("load", scheduleFinish, { once: true });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initSitePreloader);
  } else {
    initSitePreloader();
  }
})();
