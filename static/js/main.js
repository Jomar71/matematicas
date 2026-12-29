/**
 * MateQuest - Controlador Principal (Router de Pantallas y Estado Global)
 * Maneja la lógica de index.html (Inicio/Perfil), map.html (Mapa del Mundo) y arranque de game.html.
 */
window.MateQuest = window.MateQuest || {};

window.MateQuest.App = (function () {
  "use strict";

  const AVATAR_COLORS = [
    { name: "Azul Rayo", hex: "#4A90E2" },
    { name: "Verde Dragón", hex: "#7ED321" },
    { name: "Naranja Fuego", hex: "#F5A623" },
    { name: "Morado Mágico", hex: "#9013FE" },
    { name: "Rosa Estrella", hex: "#EC4899" },
    { name: "Turquesa Mar", hex: "#06B6D4" }
  ];

  let selectedColor = AVATAR_COLORS[0].hex;
  let selectedIcon = "flacuchis";
  let activeModalLevelId = null;

  function boot() {
    const page = document.body.getAttribute("data-page");
    if (page === "index") {
      initIndexPage();
    } else if (page === "map") {
      initMapPage();
    } else if (page === "game") {
      window.MateQuest.Game.init();
    }
  }

  // =========================================================================
  // PANTALLA 1: INDEX.HTML (INICIO Y CREACIÓN / CONTINUACIÓN DE PERFIL)
  // =========================================================================
  function initIndexPage() {
    const Storage = window.MateQuest.Storage;
    const UI = window.MateQuest.UI;
    // Crea automáticamente el avatar "Flacuchis" si aún no existe guardado
    const saved = Storage.ensureDefaultProfile();

    const mascotSlot = document.getElementById("index-mascot");
    if (mascotSlot) mascotSlot.innerHTML = UI.getMascotSVG("happy");

    selectedColor = saved.perfil.color || selectedColor;
    selectedIcon = saved.perfil.icono || "flacuchis";
    renderAvatarSelectors();

    const existingCard = document.getElementById("existing-profile-card");
    const createCard = document.getElementById("create-profile-card");

    renderExistingProfile(saved);
    if (existingCard) existingCard.hidden = false;
    if (createCard) createCard.hidden = true;

    const form = document.getElementById("profile-form");
    if (form) {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const nameInput = document.getElementById("player-name");
        const nombre = (nameInput.value || "").trim();
        if (!nombre) {
          UI.showToast("Escribe tu nombre de aventurero para empezar.", "warning");
          nameInput.focus();
          return;
        }
        UI.Sound.victory();
        const current = Storage.load();
        if (current && current.perfil && current.perfil.nombre) {
          Storage.updateProfile(nombre, selectedColor, selectedIcon);
        } else {
          Storage.createProfile(nombre, selectedColor, selectedIcon);
        }
        window.location.href = "./map.html";
      });
    }

    const btnContinue = document.getElementById("btn-continue-adventure");
    if (btnContinue) {
      btnContinue.addEventListener("click", () => {
        UI.Sound.click();
        window.location.href = "./map.html";
      });
    }

    const btnResumeLast = document.getElementById("btn-resume-last");
    if (btnResumeLast) {
      btnResumeLast.addEventListener("click", () => {
        UI.Sound.click();
        const st = Storage.load();
        const lvl = (st && st.ultimoNivel) || 1;
        const sub = (st && st.ultimoSubnivel) || 1;
        window.location.href = `./game.html?level=${lvl}&sublevel=${sub}`;
      });
    }

    const btnEdit = document.getElementById("btn-edit-profile");
    if (btnEdit) {
      btnEdit.addEventListener("click", () => {
        const st = Storage.load();
        if (st && st.perfil) {
          document.getElementById("player-name").value = st.perfil.nombre;
          selectedColor = st.perfil.color;
          selectedIcon = st.perfil.icono;
          renderAvatarSelectors();
          updateAvatarPreview();
        }
        if (existingCard) existingCard.hidden = true;
        if (createCard) createCard.hidden = false;
      });
    }

    const btnReset = document.getElementById("btn-reset-save");
    if (btnReset) {
      btnReset.addEventListener("click", () => {
        if (window.confirm("¿Seguro que quieres borrar todo tu progreso y crear un nuevo aventurero?")) {
          Storage.resetAll();
          window.location.reload();
        }
      });
    }
  }

  function renderExistingProfile(state) {
    const UI = window.MateQuest.UI;
    const Storage = window.MateQuest.Storage;
    const rank = Storage.getPlayerRank(state.xpTotal);

    document.getElementById("saved-avatar").innerHTML = UI.getAvatarHTML(state.perfil.icono, state.perfil.color, "avatar-xl", "happy");
    document.getElementById("saved-name").textContent = state.perfil.nombre;
    document.getElementById("saved-rank").textContent = `Nivel ${rank.level} · ${rank.title}`;
    document.getElementById("saved-stars").textContent = `${state.estrellasTotales}/180`;
    document.getElementById("saved-coins").textContent = state.monedas;
    document.getElementById("saved-xp").textContent = `${state.xpTotal} XP`;
    document.getElementById("saved-streak").textContent = `${state.rachaDiaria} día(s)`;

    const xpNext = document.getElementById("saved-xp-next");
    const xpBar = document.getElementById("saved-xp-bar");
    if (xpNext) xpNext.textContent = `${rank.progressPct}%`;
    if (xpBar) xpBar.style.width = `${rank.progressPct}%`;

    const lastBtn = document.getElementById("btn-resume-last");
    if (lastBtn) {
      lastBtn.textContent = `🚀 ¡A Jugar, ${state.perfil.nombre}! (Nivel ${state.ultimoNivel} - Subnivel ${state.ultimoSubnivel})`;
    }
  }

  function renderAvatarSelectors() {
    const UI = window.MateQuest.UI;
    const colorWrap = document.getElementById("color-picker");
    const iconWrap = document.getElementById("icon-picker");

    if (colorWrap) {
      colorWrap.innerHTML = "";
      AVATAR_COLORS.forEach((c) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "color-swatch" + (c.hex === selectedColor ? " selected" : "");
        btn.style.backgroundColor = c.hex;
        btn.title = c.name;
        btn.setAttribute("aria-label", c.name);
        btn.addEventListener("click", () => {
          UI.Sound.click();
          selectedColor = c.hex;
          renderAvatarSelectors();
          updateAvatarPreview();
        });
        colorWrap.appendChild(btn);
      });
    }

    if (iconWrap) {
      iconWrap.innerHTML = "";
      Object.keys(UI.AVATAR_ICONS).forEach((key) => {
        const item = UI.AVATAR_ICONS[key];
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "icon-choice" + (key === selectedIcon ? " selected" : "");
        btn.innerHTML = `<span class="icon-choice-svg" style="color:${selectedColor}">${item.svg}</span><span>${item.label}</span>`;
        btn.addEventListener("click", () => {
          UI.Sound.click();
          selectedIcon = key;
          renderAvatarSelectors();
          updateAvatarPreview();
        });
        iconWrap.appendChild(btn);
      });
    }
  }

  function updateAvatarPreview() {
    const preview = document.getElementById("avatar-preview");
    if (preview) {
      preview.innerHTML = window.MateQuest.UI.getAvatarHTML(selectedIcon, selectedColor, "avatar-xl");
    }
  }

  // =========================================================================
  // PANTALLA 2: MAP.HTML (MAPA DEL MUNDO CON 15 ISLAS + SUBNIVELES)
  // =========================================================================
  function initMapPage() {
    const Storage = window.MateQuest.Storage;
    const state = Storage.ensureDefaultProfile();

    renderMapHUD(state);
    renderWorldMap(state);
    renderDailyMissions(state);
    renderBadges(state);
    bindMapEvents(state);
  }

  function renderMapHUD(state) {
    const UI = window.MateQuest.UI;
    const Storage = window.MateQuest.Storage;
    const rank = Storage.getPlayerRank(state.xpTotal);

    document.getElementById("hud-avatar").innerHTML = UI.getAvatarHTML(state.perfil.icono, state.perfil.color, "avatar-sm", "happy");
    document.getElementById("hud-player-name").textContent = state.perfil.nombre;
    document.getElementById("hud-player-rank").textContent = `Nv.${rank.level} ${rank.title}`;
    document.getElementById("hud-stars-count").textContent = `${state.estrellasTotales}/180`;
    document.getElementById("hud-coins-count").textContent = state.monedas;
    document.getElementById("hud-xp-count").textContent = `${state.xpTotal} XP`;
    document.getElementById("hud-streak-count").textContent = `${state.rachaDiaria}d`;

    const miniFill = document.getElementById("hud-xp-mini-fill");
    if (miniFill) miniFill.style.width = `${rank.progressPct}%`;

    const bannerAvatar = document.getElementById("banner-hero-avatar");
    if (bannerAvatar) bannerAvatar.innerHTML = UI.getAvatarHTML(state.perfil.icono, state.perfil.color, "avatar-lg", "excited");

    const bannerGreeting = document.getElementById("banner-greeting");
    if (bannerGreeting) bannerGreeting.textContent = `¡Hola, ${state.perfil.nombre}! ¿Listo para sumar estrellas?`;

    const currentLvlCfg = window.MateQuest.LEVELS_CONFIG.levels.find((l) => l.id === state.ultimoNivel) || window.MateQuest.LEVELS_CONFIG.levels[0];
    const bannerQuest = document.getElementById("banner-quest-info");
    if (bannerQuest) {
      bannerQuest.textContent = `Misión actual: Nivel ${state.ultimoNivel} (${currentLvlCfg.shortTitle}) · Subnivel ${state.ultimoSubnivel}`;
    }

    const mascotTip = document.getElementById("map-mascot-icon");
    if (mascotTip) mascotTip.innerHTML = UI.getMascotSVG("happy");
  }

  function renderWorldMap(state) {
    const Storage = window.MateQuest.Storage;
    const UI = window.MateQuest.UI;
    const grid = document.getElementById("world-map-grid");
    const levels = window.MateQuest.LEVELS_CONFIG.levels;

    grid.innerHTML = "";

    levels.forEach((lvl) => {
      const unlocked = Storage.isLevelUnlocked(state, lvl.id);
      const lvlData = state.niveles[String(lvl.id)];
      const stars = lvlData ? lvlData.estrellasNivel : 0;
      const completed = lvlData ? lvlData.completado : false; // 12/12 estricto

      // Contar subniveles aprobados
      let approvedCount = 0;
      if (lvlData && lvlData.subniveles) {
        for (let s = 1; s <= 4; s++) {
          if (lvlData.subniveles[String(s)].aprobado) approvedCount++;
        }
      }

      const card = document.createElement("button");
      card.type = "button";
      card.className = `island-node theme-${lvl.theme} ${unlocked ? "unlocked" : "locked"} ${completed ? "completed" : ""} ${state.ultimoNivel === lvl.id ? "current-focus" : ""}`;
      card.disabled = !unlocked;

      card.innerHTML = `
        ${state.ultimoNivel === lvl.id && unlocked ? `<span class="island-current-pill">⭐ TU MISIÓN</span>` : ""}
        <div class="island-top">
          <span class="island-number">Nivel ${lvl.id}</span>
          ${completed ? `<span class="island-crown" title="Nivel Perfecto 12/12">👑 12/12</span>` : ""}
          ${!unlocked ? `<span class="island-lock">${UI.getLockSVG(20)}</span>` : ""}
        </div>
        <div class="island-icon">${lvl.icon}</div>
        <div class="island-theme-tag">${lvl.themeName}</div>
        <h3 class="island-title">${lvl.title}</h3>
        <div class="island-footer">
          <span class="island-stars">${UI.getStarSVG(stars > 0, 18)} <strong>${stars}/12</strong></span>
          <span class="island-sub-progress">${approvedCount}/4 pruebas</span>
        </div>
      `;

      if (unlocked) {
        card.addEventListener("click", () => {
          UI.Sound.click();
          openSublevelModal(lvl.id);
        });
      }

      grid.appendChild(card);
    });
  }

  function openSublevelModal(levelId) {
    const Storage = window.MateQuest.Storage;
    const UI = window.MateQuest.UI;
    const state = Storage.load();
    const lvl = window.MateQuest.LEVELS_CONFIG.levels.find((l) => l.id === Number(levelId));
    if (!lvl || !state) return;

    activeModalLevelId = lvl.id;
    const lvlData = state.niveles[String(lvl.id)];

    const modal = document.getElementById("sublevel-modal");
    const panel = document.getElementById("sublevel-panel");
    panel.className = `modal-card sublevel-panel theme-${lvl.theme}`;

    document.getElementById("submodal-title").textContent = `Nivel ${lvl.id}: ${lvl.title}`;
    document.getElementById("submodal-desc").textContent = lvl.description;
    document.getElementById("submodal-stars").textContent = `${lvlData.estrellasNivel}/12 estrellas ${lvlData.completado ? "· ¡Nivel Completado!" : "(12/12 para completar)"}`;

    const list = document.getElementById("sublevel-list");
    list.innerHTML = "";

    lvl.sublevels.forEach((sub) => {
      const unlocked = Storage.isSublevelUnlocked(state, lvl.id, sub.id);
      const subData = lvlData.subniveles[String(sub.id)];
      const isBoss = sub.type === "boss";

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `sublevel-btn ${unlocked ? "unlocked" : "locked"} ${isBoss ? "boss-btn" : ""} ${subData.aprobado ? "approved" : ""}`;
      btn.disabled = !unlocked;

      btn.innerHTML = `
        <div class="sublevel-info">
          <div class="sublevel-name">
            Subnivel ${sub.id}: ${sub.name} ${isBoss ? "👑" : ""}
          </div>
          <div class="sublevel-meta">
            ${sub.questions} ejercicios · Mejor: ${subData.mejorPuntaje} · Intentos: ${subData.intentos}
          </div>
        </div>
        <div class="sublevel-right">
          ${unlocked ? UI.getStarsRowHTML(subData.estrellas, 3, 22) : UI.getLockSVG(22)}
        </div>
      `;

      if (unlocked) {
        btn.addEventListener("click", () => {
          UI.Sound.click();
          Storage.setLastLocation(lvl.id, sub.id);
          window.location.href = `./game.html?level=${lvl.id}&sublevel=${sub.id}`;
        });
      }

      list.appendChild(btn);
    });

    modal.hidden = false;
  }

  function renderDailyMissions(state) {
    const container = document.getElementById("daily-missions-list");
    if (!container || !state.misionesDiarias) return;
    container.innerHTML = "";

    state.misionesDiarias.lista.forEach((m) => {
      const pct = Math.min(100, Math.round((m.progress / m.target) * 100));
      const div = document.createElement("div");
      div.className = `mission-card ${m.completed ? "mission-done" : ""}`;
      div.innerHTML = `
        <div class="mission-head">
          <strong>${m.completed ? "✅" : "🎯"} ${m.title}</strong>
          <span class="mission-reward">+${m.rewardCoins} 🪙</span>
        </div>
        <p class="mission-desc">${m.description}</p>
        <div class="mission-bar"><div class="mission-bar-fill" style="width:${pct}%"></div></div>
        <div class="mission-count">${m.progress}/${m.target} ${m.completed ? "¡Completada!" : ""}</div>
      `;
      container.appendChild(div);
    });
  }

  function renderBadges(state) {
    const container = document.getElementById("badges-list");
    if (!container) return;
    if (!state.insignias || state.insignias.length === 0) {
      container.innerHTML = `<p class="empty-badges">Consigue 12/12 estrellas en cualquier nivel para desbloquear tu primera insignia de Matemago.</p>`;
      return;
    }
    container.innerHTML = state.insignias
      .map((b) => `<span class="badge-pill">🏅 ${b}</span>`)
      .join("");
  }

  function bindMapEvents(state) {
    const modal = document.getElementById("sublevel-modal");
    const btnClose = document.getElementById("btn-close-submodal");
    if (btnClose && modal) {
      btnClose.addEventListener("click", () => {
        modal.hidden = true;
      });
    }
    if (modal) {
      modal.addEventListener("click", (e) => {
        if (e.target === modal) modal.hidden = true;
      });
    }
    const quickBtn = document.getElementById("btn-map-quickplay");
    if (quickBtn && state) {
      quickBtn.addEventListener("click", () => {
        window.MateQuest.UI.Sound.click();
        window.location.href = `./game.html?level=${state.ultimoNivel || 1}&sublevel=${state.ultimoSubnivel || 1}`;
      });
    }
  }

  document.addEventListener("DOMContentLoaded", boot);

  return {
    openSublevelModal
  };
})();
