/**
 * MateQuest - Módulo de Interfaz, SVGs Inline, Sonidos (Web Audio API) y Confeti
 * Cero archivos MP3 externos y 100% compatible con file:// y GitHub Pages.
 */
window.MateQuest = window.MateQuest || {};

window.MateQuest.UI = (function () {
  "use strict";

  let audioCtx = null;
  let soundEnabled = true;

  // =========================================================================
  // 1. SINTETIZADOR DE SONIDOS (Web Audio API)
  // =========================================================================
  function getAudioContext() {
    if (!soundEnabled) return null;
    try {
      if (!audioCtx) {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        if (AudioContextClass) {
          audioCtx = new AudioContextClass();
        }
      }
      if (audioCtx && audioCtx.state === "suspended") {
        audioCtx.resume();
      }
      return audioCtx;
    } catch (e) {
      return null;
    }
  }

  function playTone(freq, duration, type, volume, startDelay) {
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime + (startDelay || 0);
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type || "sine";
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(volume || 0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  const Sound = {
    isEnabled() {
      return soundEnabled;
    },
    toggle() {
      soundEnabled = !soundEnabled;
      return soundEnabled;
    },
    click() {
      playTone(520, 0.06, "triangle", 0.08, 0);
    },
    correct() {
      playTone(523.25, 0.11, "sine", 0.15, 0);      // C5
      playTone(659.25, 0.11, "sine", 0.15, 0.09);   // E5
      playTone(783.99, 0.18, "sine", 0.17, 0.18);   // G5
    },
    wrong() {
      playTone(240, 0.14, "sawtooth", 0.11, 0);
      playTone(185, 0.22, "sawtooth", 0.11, 0.13);
    },
    hint() {
      playTone(660, 0.1, "triangle", 0.12, 0);
      playTone(880, 0.15, "triangle", 0.12, 0.09);
    },
    star(index) {
      const base = 587.33 + (index || 0) * 110;
      playTone(base, 0.16, "triangle", 0.18, 0);
      playTone(base * 1.25, 0.22, "sine", 0.16, 0.1);
    },
    victory() {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, i) => {
        playTone(n, 0.22, "triangle", 0.16, i * 0.11);
      });
    },
    defeat() {
      playTone(330, 0.18, "sine", 0.14, 0);
      playTone(293.66, 0.18, "sine", 0.14, 0.17);
      playTone(261.63, 0.3, "sine", 0.14, 0.34);
    }
  };

  // =========================================================================
  // 2. ICONOS SVG INLINE (Avatares incluyendo "Flacuchis", Mascota, Monedas, Estrellas)
  // =========================================================================
  function getFlacuchisSVG(mood) {
    const mouth =
      mood === "sad"
        ? `<path d="M26 42 Q32 38 38 42" fill="none" stroke="#9A3412" stroke-width="2.2" stroke-linecap="round"/>`
        : mood === "excited"
          ? `<path d="M25 38 Q32 46 39 38 Z" fill="#9A3412"/>`
          : `<path d="M26 39 Q32 44 38 39" fill="none" stroke="#9A3412" stroke-width="2.2" stroke-linecap="round"/>`;

    return `<svg viewBox="0 0 64 64" width="100%" height="100%" role="img" aria-label="Avatar Flacuchis">
      <circle cx="32" cy="32" r="30" fill="currentColor" opacity="0.14"/>
      <text x="8" y="19" font-family="Nunito, system-ui, sans-serif" font-weight="900" font-size="9" fill="#F5A623">+</text>
      <text x="51" y="18" font-family="Nunito, system-ui, sans-serif" font-weight="900" font-size="9" fill="#9013FE">×</text>
      <!-- Capa y torso esbelto -->
      <path d="M16 60 Q19 45 32 44 Q45 45 48 60 Z" fill="currentColor"/>
      <path d="M22 44 Q32 50 42 44 Q40 49 32 50 Q24 49 22 44 Z" fill="#F5A623"/>
      <rect x="29" y="38" width="6" height="8" rx="3" fill="#FCD5B5"/>
      <!-- Cabeza alargada y amigable -->
      <ellipse cx="32" cy="28" rx="12" ry="13.5" fill="#FCD5B5" stroke="#E0A97E" stroke-width="1.2"/>
      <circle cx="19.5" cy="29" r="2.7" fill="#FCD5B5"/>
      <circle cx="44.5" cy="29" r="2.7" fill="#FCD5B5"/>
      <!-- Cabello despeinado aventurero -->
      <path d="M20 24 Q20 11 32 11 Q44 11 44 24 Q40 17 35 18 Q32 13 28 18 Q24 16 20 24 Z" fill="#3B2314"/>
      <path d="M29 12 Q31 5 36 10 Q33 9 32 12 Z" fill="#3B2314"/>
      <!-- Lentes de genio matemático -->
      <rect x="21.5" y="24" width="9" height="7.5" rx="3" fill="#FFFFFF" stroke="#1E293B" stroke-width="1.7"/>
      <rect x="33.5" y="24" width="9" height="7.5" rx="3" fill="#FFFFFF" stroke="#1E293B" stroke-width="1.7"/>
      <line x1="30.5" y1="27.5" x2="33.5" y2="27.5" stroke="#1E293B" stroke-width="1.7"/>
      <circle cx="26" cy="27.7" r="2" fill="#1E293B"/>
      <circle cx="38" cy="27.7" r="2" fill="#1E293B"/>
      <circle cx="26.7" cy="27" r="0.7" fill="#FFFFFF"/>
      <circle cx="38.7" cy="27" r="0.7" fill="#FFFFFF"/>
      <ellipse cx="23" cy="34" rx="2" ry="1.1" fill="#FB7185" opacity="0.6"/>
      <ellipse cx="41" cy="34" rx="2" ry="1.1" fill="#FB7185" opacity="0.6"/>
      ${mouth}
      <!-- Estrella dorada en el pecho -->
      <polygon points="32,51 33.3,54 36.5,54.3 34,56.3 34.8,59.3 32,57.6 29.2,59.3 30,56.3 27.5,54.3 30.7,54" fill="#FFD700"/>
    </svg>`;
  }

  const AVATAR_ICONS = {
    flacuchis: {
      label: "Flacuchis",
      svg: getFlacuchisSVG("happy")
    },
    dragon: {
      label: "Dragón",
      svg: `<svg viewBox="0 0 64 64" width="100%" height="100%"><circle cx="32" cy="34" r="20" fill="currentColor" opacity="0.22"/><path d="M18 18 L12 8 L24 14 Z M46 18 L52 8 L40 14 Z" fill="#FFD700"/><circle cx="32" cy="34" r="18" fill="currentColor"/><circle cx="25" cy="31" r="4" fill="#fff"/><circle cx="39" cy="31" r="4" fill="#fff"/><circle cx="26" cy="31" r="2" fill="#1e293b"/><circle cx="40" cy="31" r="2" fill="#1e293b"/><path d="M25 41 Q32 47 39 41" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/></svg>`
    },
    robot: {
      label: "Robot",
      svg: `<svg viewBox="0 0 64 64" width="100%" height="100%"><line x1="32" y1="8" x2="32" y2="16" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><circle cx="32" cy="8" r="4" fill="#FFD700"/><rect x="14" y="16" width="36" height="32" rx="9" fill="currentColor"/><rect x="20" y="24" width="24" height="12" rx="4" fill="#1e293b"/><circle cx="26" cy="30" r="3" fill="#7ED321"/><circle cx="38" cy="30" r="3" fill="#7ED321"/><rect x="24" y="40" width="16" height="4" rx="2" fill="#fff"/></svg>`
    },
    mago: {
      label: "Mago",
      svg: `<svg viewBox="0 0 64 64" width="100%" height="100%"><polygon points="32,6 14,28 50,28" fill="currentColor"/><rect x="10" y="26" width="44" height="5" rx="2.5" fill="#FFD700"/><circle cx="32" cy="41" r="14" fill="#FFE0B2"/><circle cx="27" cy="39" r="2.3" fill="#1e293b"/><circle cx="37" cy="39" r="2.3" fill="#1e293b"/><path d="M27 46 Q32 50 37 46" fill="none" stroke="#8D6E63" stroke-width="2.5" stroke-linecap="round"/></svg>`
    },
    astronauta: {
      label: "Astronauta",
      svg: `<svg viewBox="0 0 64 64" width="100%" height="100%"><circle cx="32" cy="32" r="22" fill="currentColor"/><rect x="17" y="20" width="30" height="22" rx="10" fill="#1e293b"/><path d="M22 25 Q26 22 31 23" fill="none" stroke="#60A5FA" stroke-width="3" stroke-linecap="round"/><circle cx="26" cy="32" r="2.5" fill="#fff"/><circle cx="38" cy="32" r="2.5" fill="#fff"/><path d="M28 37 Q32 40 36 37" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>`
    },
    buho: {
      label: "Búho",
      svg: `<svg viewBox="0 0 64 64" width="100%" height="100%"><ellipse cx="32" cy="35" rx="20" ry="21" fill="currentColor"/><polygon points="16,18 22,25 14,26" fill="currentColor"/><polygon points="48,18 42,25 50,26" fill="currentColor"/><circle cx="24" cy="30" r="7" fill="#fff"/><circle cx="40" cy="30" r="7" fill="#fff"/><circle cx="24" cy="30" r="3.5" fill="#1e293b"/><circle cx="40" cy="30" r="3.5" fill="#1e293b"/><polygon points="32,34 28,40 36,40" fill="#F5A623"/></svg>`
    },
    estrella: {
      label: "Estrella",
      svg: `<svg viewBox="0 0 64 64" width="100%" height="100%"><polygon points="32,6 40,22 58,24.5 45,37 48,55 32,46.5 16,55 19,37 6,24.5 24,22" fill="currentColor"/><circle cx="26" cy="30" r="2.5" fill="#1e293b"/><circle cx="38" cy="30" r="2.5" fill="#1e293b"/><path d="M27 37 Q32 41 37 37" fill="none" stroke="#1e293b" stroke-width="2.5" stroke-linecap="round"/></svg>`
    }
  };

  function getMascotSVG(mood) {
    const happyMouth = mood === "sad"
      ? `<path d="M51 57 Q60 50 69 57" fill="none" stroke="#1B4D27" stroke-width="3" stroke-linecap="round"/>`
      : mood === "excited"
        ? `<path d="M49 51 Q60 63 71 51 Z" fill="#1B4D27"/>`
        : `<path d="M51 53 Q60 61 69 53" fill="none" stroke="#1B4D27" stroke-width="3" stroke-linecap="round"/>`;

    return `
      <svg viewBox="0 0 120 120" class="mascot-svg" role="img" aria-label="Drako, mascota guía">
        <defs>
          <linearGradient id="mqDrakoBody" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#7ED321"/>
            <stop offset="100%" stop-color="#3CA55C"/>
          </linearGradient>
        </defs>
        <path d="M22 65 Q4 42 26 44 Q32 52 34 62 Z" fill="#F5A623" stroke="#C77B08" stroke-width="2.5"/>
        <path d="M98 65 Q116 42 94 44 Q88 52 86 62 Z" fill="#F5A623" stroke="#C77B08" stroke-width="2.5"/>
        <ellipse cx="60" cy="76" rx="30" ry="28" fill="url(#mqDrakoBody)" stroke="#2B7A3D" stroke-width="3"/>
        <ellipse cx="60" cy="80" rx="18" ry="18" fill="#FFF176"/>
        <circle cx="60" cy="44" r="26" fill="url(#mqDrakoBody)" stroke="#2B7A3D" stroke-width="3"/>
        <polygon points="41,24 34,9 49,19" fill="#FFD700" stroke="#C77B08" stroke-width="2"/>
        <polygon points="79,24 86,9 71,19" fill="#FFD700" stroke="#C77B08" stroke-width="2"/>
        <circle cx="49" cy="42" r="6.5" fill="#FFFFFF"/>
        <circle cx="71" cy="42" r="6.5" fill="#FFFFFF"/>
        <circle cx="50.5" cy="42" r="3.5" fill="#1F2937"/>
        <circle cx="72.5" cy="42" r="3.5" fill="#1F2937"/>
        <circle cx="52" cy="40.5" r="1.4" fill="#FFFFFF"/>
        <circle cx="74" cy="40.5" r="1.4" fill="#FFFFFF"/>
        <ellipse cx="41" cy="50" rx="4" ry="2.5" fill="#FF8A80" opacity="0.7"/>
        <ellipse cx="79" cy="50" rx="4" ry="2.5" fill="#FF8A80" opacity="0.7"/>
        ${happyMouth}
        <polygon points="60,70 62.5,76 69,76.5 64,80.5 65.5,87 60,83.5 54.5,87 56,80.5 51,76.5 57.5,76" fill="#9013FE"/>
      </svg>`;
  }

  function getStarSVG(filled, size) {
    const s = size || 22;
    const fill = filled ? "#FFD700" : "#CBD5E1";
    const stroke = filled ? "#D48806" : "#94A3B8";
    return `<svg class="icon-star ${filled ? "star-filled" : "star-empty"}" viewBox="0 0 64 64" width="${s}" height="${s}" aria-hidden="true"><polygon points="32,4 40.5,21.5 60,24.3 46,38 49.3,57.4 32,48.2 14.7,57.4 18,38 4,24.3 23.5,21.5" fill="${fill}" stroke="${stroke}" stroke-width="3" stroke-linejoin="round"/></svg>`;
  }

  function getStarsRowHTML(earned, max, size) {
    const total = max || 3;
    let html = `<span class="stars-row" aria-label="${earned} de ${total} estrellas">`;
    for (let i = 1; i <= total; i++) {
      html += getStarSVG(i <= earned, size || 20);
    }
    html += `</span>`;
    return html;
  }

  function getCoinSVG(size) {
    const s = size || 20;
    return `<svg class="icon-coin" viewBox="0 0 64 64" width="${s}" height="${s}" aria-hidden="true"><circle cx="32" cy="32" r="28" fill="#FFD700" stroke="#D48806" stroke-width="4"/><circle cx="32" cy="32" r="20" fill="#FFEA70" stroke="#F5A623" stroke-width="2.5"/><text x="32" y="40" text-anchor="middle" font-family="Nunito, system-ui, sans-serif" font-weight="900" font-size="24" fill="#B86B00">M</text></svg>`;
  }

  function getLockSVG(size) {
    const s = size || 24;
    return `<svg class="icon-lock" viewBox="0 0 64 64" width="${s}" height="${s}" aria-hidden="true"><path d="M20 28 V20 A12 12 0 0 1 44 20 V28" fill="none" stroke="#64748B" stroke-width="6" stroke-linecap="round"/><rect x="14" y="27" width="36" height="28" rx="8" fill="#94A3B8" stroke="#475569" stroke-width="3"/><circle cx="32" cy="39" r="4" fill="#334155"/><rect x="30" y="41" width="4" height="8" rx="2" fill="#334155"/></svg>`;
  }

  function getHeartSVG(alive, size) {
    const s = size || 24;
    const fill = alive ? "#EF4444" : "#CBD5E1";
    const stroke = alive ? "#B91C1C" : "#94A3B8";
    return `<svg class="icon-heart ${alive ? "heart-alive" : "heart-lost"}" viewBox="0 0 64 64" width="${s}" height="${s}" aria-hidden="true"><path d="M32 56 C32 56 8 40 8 22 C8 13 15 8 22 8 C27 8 30 11 32 15 C34 11 37 8 42 8 C49 8 56 13 56 22 C56 40 32 56 32 56 Z" fill="${fill}" stroke="${stroke}" stroke-width="3" stroke-linejoin="round"/></svg>`;
  }

  function getAvatarHTML(iconKey, color, sizeClass, mood) {
    const c = color || "#4A90E2";
    let svg;
    if (iconKey === "flacuchis" && mood) {
      svg = getFlacuchisSVG(mood);
    } else {
      const entry = AVATAR_ICONS[iconKey] || AVATAR_ICONS.flacuchis;
      svg = entry.svg;
    }
    return `<div class="avatar-badge ${sizeClass || ""}" style="color:${c}; border-color:${c};">${svg}</div>`;
  }

  /**
   * Muestra un texto flotante animado (+10 XP, ¡COMBO!) sobre la tarjeta
   */
  function showFloatingReward(text, isGold) {
    const el = document.createElement("div");
    el.className = `floating-reward ${isGold ? "floating-gold" : ""}`;
    el.textContent = text;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 1150);
  }

  // =========================================================================
  // 3. CONFETI EN CANVAS (Partículas nativas)
  // =========================================================================
  function launchConfetti(intensity) {
    let canvas = document.getElementById("mq-confetti-canvas");
    if (!canvas) {
      canvas = document.createElement("canvas");
      canvas.id = "mq-confetti-canvas";
      canvas.style.cssText = "position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:9999;";
      document.body.appendChild(canvas);
    }
    const ctx = canvas.getContext("2d");
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const colors = ["#4A90E2", "#7ED321", "#F5A623", "#9013FE", "#FFD700", "#FF5E7E"];
    const count = intensity === "big" ? 130 : 48;
    const particles = [];

    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: intensity === "big" ? -20 - Math.random() * 140 : canvas.height * 0.35 + (Math.random() - 0.5) * 80,
        vx: (Math.random() - 0.5) * 8,
        vy: intensity === "big" ? 3 + Math.random() * 5 : -4 - Math.random() * 6,
        size: 6 + Math.random() * 7,
        color: colors[Math.floor(Math.random() * colors.length)],
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.25,
        life: 1
      });
    }

    let frame = 0;
    function tick() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      let active = false;
      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.22;
        p.rot += p.vrot;
        p.life -= intensity === "big" ? 0.008 : 0.018;
        if (p.life > 0 && p.y < canvas.height + 30) {
          active = true;
          ctx.save();
          ctx.globalAlpha = Math.max(0, p.life);
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.65);
          ctx.restore();
        }
      });
      frame++;
      if (active && frame < 180) {
        requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    }
    requestAnimationFrame(tick);
  }

  // =========================================================================
  // 4. NOTIFICACIONES TOAST
  // =========================================================================
  function showToast(message, type) {
    let container = document.getElementById("mq-toast-container");
    if (!container) {
      container = document.createElement("div");
      container.id = "mq-toast-container";
      container.className = "toast-container";
      document.body.appendChild(container);
    }
    const toast = document.createElement("div");
    toast.className = `toast toast-${type || "info"} anim-pop-in`;
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => {
      toast.classList.add("toast-hide");
      setTimeout(() => toast.remove(), 350);
    }, 3200);
  }

  return {
    Sound,
    AVATAR_ICONS,
    getFlacuchisSVG,
    getMascotSVG,
    getStarSVG,
    getStarsRowHTML,
    getCoinSVG,
    getLockSVG,
    getHeartSVG,
    getAvatarHTML,
    showFloatingReward,
    launchConfetti,
    showToast
  };
})();
