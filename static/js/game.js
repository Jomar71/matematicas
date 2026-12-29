/**
 * MateQuest - Motor de Juego Activo (game.html)
 *
 * REGLAS IMPLEMENTADAS:
 * - 5 ejercicios en subniveles 1-3; 6 ejercicios en Subnivel 4 (Jefe).
 * - Aprobación ESTRICTA: 100% requerido (5/5 o 6/6). Con 4/5 o menos NO aprueba y gana 0 estrellas.
 * - 3 corazones por subnivel. Al perder los 3, se reinicia el subnivel (sin perder estrellas previas).
 * - XP: +10 por acierto, +5 bonus por racha de 3 aciertos, +20 por aprobar 100%, +50 por nivel 12/12.
 * - Estrellas por subnivel (si aprueba con 100%):
 *   - 3 estrellas: 0 pistas y tiempo <= bonusTime.
 *   - 2 estrellas: 1-2 pistas (o leve exceso de tiempo sin pasarse de 1.6x).
 *   - 1 estrella: 3+ pistas o tiempo alto.
 * - Botón de pista cuesta 5 monedas y muestra pista contextual del ejercicio.
 * - Botón "Siguiente subnivel" SOLO se activa si el subnivel actual se aprobó con 100%.
 */
window.MateQuest = window.MateQuest || {};

window.MateQuest.Game = (function () {
  "use strict";

  const HINT_COST = 5;

  let session = null;
  let timerInterval = null;
  let keypadValue = "";
  let isTransitioning = false;

  function getQueryParams() {
    const params = new URLSearchParams(window.location.search);
    return {
      level: parseInt(params.get("level"), 10),
      sublevel: parseInt(params.get("sublevel"), 10)
    };
  }

  function init() {
    const Storage = window.MateQuest.Storage;
    const UI = window.MateQuest.UI;
    const state = Storage.ensureDefaultProfile();

    const q = getQueryParams();
    let levelId = Number.isInteger(q.level) ? q.level : state.ultimoNivel || 1;
    let sublevelId = Number.isInteger(q.sublevel) ? q.sublevel : state.ultimoSubnivel || 1;

    // Validar que el subnivel esté desbloqueado (seguridad ante edición de URL)
    if (!Storage.isSublevelUnlocked(state, levelId, sublevelId)) {
      UI.showToast("Ese subnivel aún está bloqueado. ¡Aprueba el anterior con 100%!", "warning");
      levelId = state.ultimoNivel || 1;
      sublevelId = state.ultimoSubnivel || 1;
      if (!Storage.isSublevelUnlocked(state, levelId, sublevelId)) {
        levelId = 1;
        sublevelId = 1;
      }
    }

    Storage.setLastLocation(levelId, sublevelId);
    startSublevel(levelId, sublevelId);
    bindStaticControls();
  }

  function bindStaticControls() {
    const UI = window.MateQuest.UI;
    const btnHint = document.getElementById("btn-hint");
    if (btnHint) {
      btnHint.addEventListener("click", handleUseHint);
    }

    const btnSound = document.getElementById("btn-sound");
    if (btnSound) {
      btnSound.addEventListener("click", () => {
        const enabled = UI.Sound.toggle();
        btnSound.textContent = enabled ? "🔊 Sonido" : "🔇 Silencio";
      });
    }

    const btnRetry = document.getElementById("btn-modal-retry");
    if (btnRetry) {
      btnRetry.addEventListener("click", () => {
        UI.Sound.click();
        hideResultModal();
        startSublevel(session.level.id, session.sublevel.id);
      });
    }

    const btnNext = document.getElementById("btn-modal-next");
    if (btnNext) {
      btnNext.addEventListener("click", () => {
        if (btnNext.disabled) return;
        UI.Sound.click();
        goToNextSublevel();
      });
    }

    const btnMap = document.getElementById("btn-modal-map");
    if (btnMap) {
      btnMap.addEventListener("click", () => {
        UI.Sound.click();
        window.location.href = "./map.html";
      });
    }
  }

  function startSublevel(levelId, sublevelId) {
    stopTimer();
    const Exercises = window.MateQuest.Exercises;
    const generated = Exercises.generateSet(levelId, sublevelId);

    session = {
      level: generated.level,
      sublevel: generated.sublevel,
      questions: generated.questions,
      currentIndex: 0,
      hearts: 3,
      correctCount: 0,
      wrongCount: 0,
      streak: 0,
      multStreak: 0,
      partialXp: 0,
      hintsUsed: 0,
      hintUsedOnCurrent: false,
      elapsedSeconds: 0,
      finished: false
    };

    // Aplicar tema CSS del nivel al body
    document.body.className = `page-game theme-${session.level.theme}`;

    renderHUD();
    renderMascot("happy", `¡Vamos por el 100%! Necesitas ${session.questions.length}/${session.questions.length} para aprobar.`);
    renderCurrentQuestion();
    startTimer();
  }

  function startTimer() {
    stopTimer();
    timerInterval = setInterval(() => {
      if (!session || session.finished) return;
      session.elapsedSeconds++;
      updateTimerUI();
    }, 1000);
  }

  function stopTimer() {
    if (timerInterval) {
      clearInterval(timerInterval);
      timerInterval = null;
    }
  }

  function computePotentialStars() {
    if (!session) return 3;
    const bonus = session.sublevel.bonusTime;
    if (session.hintsUsed === 0 && session.elapsedSeconds <= bonus) return 3;
    if (session.hintsUsed <= 2 && session.elapsedSeconds <= Math.round(bonus * 1.6)) return 2;
    return 1;
  }

  function formatTime(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }

  function updateTimerUI() {
    const timerEl = document.getElementById("hud-timer");
    const bonusBar = document.getElementById("bonus-time-fill");
    const potStarsEl = document.getElementById("hud-potential-stars");
    if (!session) return;

    const bonus = session.sublevel.bonusTime;
    if (timerEl) {
      timerEl.textContent = `${formatTime(session.elapsedSeconds)} / ${formatTime(bonus)}`;
    }
    if (bonusBar) {
      const remainingPct = Math.max(0, 100 - (session.elapsedSeconds / bonus) * 100);
      bonusBar.style.width = `${remainingPct}%`;
      bonusBar.classList.toggle("bonus-expired", session.elapsedSeconds > bonus);
    }
    if (potStarsEl) {
      const pot = computePotentialStars();
      potStarsEl.innerHTML = window.MateQuest.UI.getStarsRowHTML(pot, 3, 18);
    }
  }

  function renderHUD() {
    const Storage = window.MateQuest.Storage;
    const UI = window.MateQuest.UI;
    const state = Storage.load();
    if (!state || !session) return;

    const titleEl = document.getElementById("game-level-title");
    if (titleEl) {
      const bossTag = session.sublevel.type === "boss" ? " 👑" : "";
      titleEl.textContent = `Nivel ${session.level.id}: ${session.level.shortTitle} · ${session.sublevel.name}${bossTag}`;
    }

    // Corazones
    const heartsEl = document.getElementById("hud-hearts");
    if (heartsEl) {
      let h = "";
      for (let i = 1; i <= 3; i++) {
        h += UI.getHeartSVG(i <= session.hearts, 26);
      }
      heartsEl.innerHTML = h;
    }

    // Monedas y XP
    const coinsEl = document.getElementById("hud-coins");
    if (coinsEl) coinsEl.textContent = state.monedas;

    const xpEl = document.getElementById("hud-xp");
    if (xpEl) xpEl.textContent = state.xpTotal + session.partialXp;

    const starsEl = document.getElementById("hud-global-stars");
    if (starsEl) starsEl.textContent = `${state.estrellasTotales}/180`;

    // Progreso de pregunta
    const total = session.questions.length;
    const currentNum = Math.min(session.currentIndex + 1, total);
    const progText = document.getElementById("hud-progress-text");
    if (progText) progText.textContent = `Ejercicio ${currentNum} de ${total}`;

    const progFill = document.getElementById("hud-progress-fill");
    if (progFill) {
      progFill.style.width = `${(session.currentIndex / total) * 100}%`;
    }

    // Estado botón de pista
    const btnHint = document.getElementById("btn-hint");
    if (btnHint) {
      btnHint.disabled = session.hintUsedOnCurrent || state.monedas < HINT_COST;
      btnHint.title = state.monedas < HINT_COST ? "Necesitas 5 monedas para usar una pista" : "Usar pista (-5 monedas)";
    }

    updateTimerUI();
  }

  function renderMascot(mood, text) {
    const UI = window.MateQuest.UI;
    const Storage = window.MateQuest.Storage;
    const state = Storage.load();
    const playerBox = document.getElementById("game-player-avatar");
    const mascotBox = document.getElementById("game-mascot-avatar");
    const bubble = document.getElementById("game-mascot-text");
    const comboPill = document.getElementById("hud-combo-pill");

    if (playerBox && state && state.perfil) {
      playerBox.innerHTML = UI.getAvatarHTML(state.perfil.icono, state.perfil.color, "avatar-sm", mood);
    }
    if (mascotBox) mascotBox.innerHTML = UI.getMascotSVG(mood);
    if (bubble && text) bubble.textContent = text;
    if (comboPill && session) {
      if (session.streak >= 2) {
        comboPill.hidden = false;
        comboPill.textContent = session.streak >= 3 ? `🔥 ¡COMBO x${session.streak}!` : `🔥 Racha x${session.streak}`;
      } else {
        comboPill.hidden = true;
      }
    }
  }

  function renderCurrentQuestion() {
    isTransitioning = false;
    session.hintUsedOnCurrent = false;
    keypadValue = "";

    const q = session.questions[session.currentIndex];
    const promptEl = document.getElementById("question-prompt");
    const visualEl = document.getElementById("question-visual");
    const hintBox = document.getElementById("question-hint-box");
    const areaEl = document.getElementById("interaction-area");
    const badgeEl = document.getElementById("interaction-type-badge");

    if (hintBox) {
      hintBox.hidden = true;
      hintBox.textContent = "";
    }
    if (promptEl) promptEl.textContent = q.prompt;
    if (visualEl) {
      visualEl.innerHTML = q.visualHTML || "";
      visualEl.hidden = !q.visualHTML;
    }

    const labels = {
      multiple: "Opción múltiple",
      keypad: "Teclado numérico",
      dragdrop: "Arrastra y suelta"
    };
    if (badgeEl) badgeEl.textContent = labels[q.interaction] || "Desafío";

    areaEl.innerHTML = "";
    if (q.interaction === "multiple") {
      renderMultipleChoice(areaEl, q);
    } else if (q.interaction === "keypad") {
      renderKeypad(areaEl, q);
    } else {
      renderDragDrop(areaEl, q);
    }

    renderHUD();
  }

  // =========================================================================
  // INTERACCIÓN A: OPCIÓN MÚLTIPLE (4 OPCIONES)
  // =========================================================================
  function renderMultipleChoice(container, q) {
    const grid = document.createElement("div");
    grid.className = "options-grid";
    const letters = ["A", "B", "C", "D"];

    q.options.forEach((opt, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "option-btn";
      btn.innerHTML = `<span class="option-letter">${letters[idx]}</span><span class="option-value">${opt}</span>`;
      btn.addEventListener("click", () => {
        if (isTransitioning) return;
        submitAnswer(opt, btn);
      });
      grid.appendChild(btn);
    });
    container.appendChild(grid);
  }

  // =========================================================================
  // INTERACCIÓN B: TECLADO NUMÉRICO EN PANTALLA (SIN TECLADO FÍSICO)
  // =========================================================================
  function renderKeypad(container, q) {
    const wrap = document.createElement("div");
    wrap.className = "keypad-wrapper";

    const display = document.createElement("div");
    display.id = "keypad-display";
    display.className = "keypad-display";
    display.textContent = "—";
    wrap.appendChild(display);

    const grid = document.createElement("div");
    grid.className = "keypad-grid";

    const keys = ["7", "8", "9", "4", "5", "6", "1", "2", "3", q.allowDecimal ? "." : "C", "0", "⌫"];
    keys.forEach((k) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "keypad-btn" + (k === "C" || k === "⌫" ? " keypad-action" : "");
      btn.textContent = k;
      btn.addEventListener("click", () => {
        if (isTransitioning) return;
        window.MateQuest.UI.Sound.click();
        if (k === "C") {
          keypadValue = "";
        } else if (k === "⌫") {
          keypadValue = keypadValue.slice(0, -1);
        } else if (k === ".") {
          if (!keypadValue.includes(".")) {
            keypadValue = keypadValue === "" ? "0." : keypadValue + ".";
          }
        } else if (keypadValue.length < 7) {
          keypadValue += k;
        }
        display.textContent = keypadValue === "" ? "—" : keypadValue;
      });
      grid.appendChild(btn);
    });

    const submitBtn = document.createElement("button");
    submitBtn.type = "button";
    submitBtn.className = "btn btn-primary keypad-submit";
    submitBtn.textContent = "Comprobar respuesta ✓";
    submitBtn.addEventListener("click", () => {
      if (isTransitioning || keypadValue === "") return;
      submitAnswer(keypadValue, display);
    });

    wrap.appendChild(grid);
    wrap.appendChild(submitBtn);
    container.appendChild(wrap);
  }

  // =========================================================================
  // INTERACCIÓN C: ARRASTRAR Y SOLTAR NATIVO HTML5 (+ clic accesible)
  // =========================================================================
  function renderDragDrop(container, q) {
    const wrap = document.createElement("div");
    wrap.className = "dragdrop-wrapper";

    const dropZone = document.createElement("div");
    dropZone.className = "drop-zone";
    dropZone.innerHTML = `<span class="drop-zone-label">${q.dropLabel || "Arrastra la respuesta correcta aquí"}</span>`;

    dropZone.addEventListener("dragover", (e) => {
      e.preventDefault();
      dropZone.classList.add("drop-zone-over");
    });

    dropZone.addEventListener("dragleave", () => {
      dropZone.classList.remove("drop-zone-over");
    });

    dropZone.addEventListener("drop", (e) => {
      e.preventDefault();
      dropZone.classList.remove("drop-zone-over");
      if (isTransitioning) return;
      const val = e.dataTransfer.getData("text/plain");
      if (val) {
        dropZone.innerHTML = `<span class="dropped-chip">${val}</span>`;
        submitAnswer(val, dropZone);
      }
    });

    const itemsRow = document.createElement("div");
    itemsRow.className = "drag-items-row";

    q.options.forEach((opt) => {
      const chip = document.createElement("div");
      chip.className = "drag-chip";
      chip.draggable = true;
      chip.textContent = opt;
      chip.setAttribute("role", "button");
      chip.setAttribute("tabindex", "0");
      chip.title = "Arrastra hacia la caja o haz doble clic";

      chip.addEventListener("dragstart", (e) => {
        chip.classList.add("dragging");
        e.dataTransfer.setData("text/plain", String(opt));
      });

      chip.addEventListener("dragend", () => {
        chip.classList.remove("dragging");
      });

      // Soporte táctil / clic directo para dispositivos móviles o tabletas
      chip.addEventListener("click", () => {
        if (isTransitioning) return;
        dropZone.innerHTML = `<span class="dropped-chip">${opt}</span>`;
        submitAnswer(opt, dropZone);
      });

      itemsRow.appendChild(chip);
    });

    const helper = document.createElement("p");
    helper.className = "drag-helper-text";
    helper.textContent = "💡 Arrastra una ficha hacia el recuadro (o tócala si estás en pantalla táctil).";

    wrap.appendChild(dropZone);
    wrap.appendChild(itemsRow);
    wrap.appendChild(helper);
    container.appendChild(wrap);
  }

  // =========================================================================
  // EVALUACIÓN DE RESPUESTA, XP, CORAZONES Y PISTAS
  // =========================================================================
  function isCorrectAnswer(userVal, expectedVal) {
    const u = String(userVal).trim().replace(",", ".");
    const e = String(expectedVal).trim().replace(",", ".");
    if (u === e) return true;
    if (!u.includes("/") && !e.includes("/")) {
      const nu = parseFloat(u);
      const ne = parseFloat(e);
      if (!Number.isNaN(nu) && !Number.isNaN(ne)) {
        return Math.abs(nu - ne) < 0.001;
      }
    }
    return false;
  }

  function submitAnswer(userVal, targetEl) {
    const UI = window.MateQuest.UI;
    const Storage = window.MateQuest.Storage;
    const q = session.questions[session.currentIndex];
    const card = document.getElementById("question-card");

    const ok = isCorrectAnswer(userVal, q.answer);
    isTransitioning = true;

    if (ok) {
      session.correctCount++;
      session.streak++;
      if (q.topic === "multiplicacion") {
        session.multStreak++;
      }

      // XP: +10 por acierto, +5 bonus por racha de 3
      let gained = 10;
      let streakMsg = "";
      if (session.streak > 0 && session.streak % 3 === 0) {
        gained += 5;
        streakMsg = " ¡Racha de 3 (+5 XP bonus)!";
      }
      session.partialXp += gained;

      // Actualizar misiones diarias en vivo
      const state = Storage.load();
      if (state) {
        const doneMissions = Storage.updateDailyMissions(state, {
          correctDelta: 1,
          currentStreak: session.streak,
          multStreak: session.multStreak
        });
        Storage.save(state);
        doneMissions.forEach((m) => {
          UI.showToast(`🎯 Misión diaria completada: "${m.title}" (+${m.rewardCoins} monedas)`, "success");
        });
      }

      UI.Sound.correct();
      UI.launchConfetti("small");
      UI.showFloatingReward(streakMsg ? `🔥 ¡COMBO! +${gained} XP` : `+${gained} XP ⭐`, Boolean(streakMsg));
      if (targetEl) targetEl.classList.add("answer-correct");
      const heroName = (state && state.perfil && state.perfil.nombre) || "Flacuchis";
      renderMascot("excited", `¡Genial, ${heroName}! +${gained} XP.${streakMsg}`);
      renderHUD();

      setTimeout(() => {
        advanceOrFinish();
      }, 900);
    } else {
      session.wrongCount++;
      session.hearts--;
      session.streak = 0;
      if (q.topic === "multiplicacion") {
        session.multStreak = 0;
      }

      UI.Sound.wrong();
      if (targetEl) targetEl.classList.add("answer-wrong");
      if (card) {
        card.classList.remove("anim-shake");
        void card.offsetWidth;
        card.classList.add("anim-shake");
      }

      // Mostrar pista automáticamente al fallar para fomentar el aprendizaje
      const hintBox = document.getElementById("question-hint-box");
      if (hintBox) {
        hintBox.hidden = false;
        hintBox.innerHTML = `<strong>💡 Pista de Drako:</strong> ${q.hint} <span class="correct-reveal">(Respuesta: ${q.answer})</span>`;
      }

      renderMascot("sad", "¡Casi! Revisa la pista de Drako y sigue adelante.");
      renderHUD();

      setTimeout(() => {
        if (session.hearts <= 0) {
          handleOutOfHearts();
        } else {
          advanceOrFinish();
        }
      }, 1650);
    }
  }

  function handleUseHint() {
    const Storage = window.MateQuest.Storage;
    const UI = window.MateQuest.UI;
    if (!session || session.hintUsedOnCurrent || isTransitioning) return;

    const res = Storage.spendCoins(HINT_COST);
    if (!res.ok) {
      UI.showToast("No tienes suficientes monedas (necesitas 5 monedas).", "warning");
      return;
    }

    session.hintsUsed++;
    session.hintUsedOnCurrent = true;
    const q = session.questions[session.currentIndex];
    const hintBox = document.getElementById("question-hint-box");
    if (hintBox) {
      hintBox.hidden = false;
      hintBox.innerHTML = `<strong>💡 Pista (-${HINT_COST} monedas):</strong> ${q.hint}`;
    }

    UI.Sound.hint();
    renderMascot("happy", "¡Aquí tienes una pista! Recuerda que usar pistas reduce las estrellas máximas.");
    renderHUD();
  }

  function handleOutOfHearts() {
    stopTimer();
    session.finished = true;
    const Storage = window.MateQuest.Storage;
    const UI = window.MateQuest.UI;

    // Guardar XP parcial y estadísticas sin perder estrellas previas
    const result = Storage.recordSublevelResult({
      levelId: session.level.id,
      sublevelId: session.sublevel.id,
      totalQuestions: session.questions.length,
      correctCount: session.correctCount,
      starsEarned: 0,
      partialXp: session.partialXp,
      hintsUsed: session.hintsUsed
    });

    UI.Sound.defeat();
    showResultModal(result, true);
  }

  function advanceOrFinish() {
    session.currentIndex++;
    if (session.currentIndex >= session.questions.length) {
      finishSublevel();
    } else {
      renderCurrentQuestion();
    }
  }

  function finishSublevel() {
    stopTimer();
    session.finished = true;
    const Storage = window.MateQuest.Storage;
    const UI = window.MateQuest.UI;

    const total = session.questions.length;
    const passed = session.correctCount === total;
    const starsEarned = passed ? computePotentialStars() : 0;

    const result = Storage.recordSublevelResult({
      levelId: session.level.id,
      sublevelId: session.sublevel.id,
      totalQuestions: total,
      correctCount: session.correctCount,
      starsEarned,
      partialXp: session.partialXp,
      hintsUsed: session.hintsUsed
    });

    const progFill = document.getElementById("hud-progress-fill");
    if (progFill) progFill.style.width = "100%";

    if (passed) {
      UI.Sound.victory();
      UI.launchConfetti("big");
    } else {
      UI.Sound.defeat();
    }

    showResultModal(result, false);
  }

  function showResultModal(result, lostAllHearts) {
    const UI = window.MateQuest.UI;
    const modal = document.getElementById("result-modal");
    const titleEl = document.getElementById("modal-title");
    const subtitleEl = document.getElementById("modal-subtitle");
    const starsBox = document.getElementById("modal-stars");
    const statsEl = document.getElementById("modal-stats");
    const rewardsEl = document.getElementById("modal-rewards");
    const btnNext = document.getElementById("btn-modal-next");

    const total = session.questions.length;

    if (result.passed) {
      titleEl.textContent = "¡Subnivel Aprobado al 100%! 🎉";
      subtitleEl.textContent =
        result.earnedStars === 3
          ? "¡Increíble! Sin pistas y en tiempo bonus: 3 estrellas perfectas."
          : result.earnedStars === 2
            ? "¡Muy bien! Lograste el 100%. Intenta sin pistas y más rápido para 3 estrellas."
            : "¡Aprobado con 100%! Reintenta usando menos pistas para ganar más estrellas.";
    } else if (lostAllHearts) {
      titleEl.textContent = "¡Te quedaste sin corazones! 💔";
      subtitleEl.textContent = "Este subnivel se reinicia, pero no pierdes las estrellas que ya ganaste ni tu XP parcial.";
    } else {
      titleEl.textContent = `Casi lo logras (${session.correctCount}/${total})`;
      subtitleEl.textContent = `Para aprobar y ganar estrellas necesitas el 100% (${total}/${total}). ¡Conservas tu XP parcial, inténtalo de nuevo!`;
    }

    // Estrellas animadas una a una
    starsBox.innerHTML = "";
    for (let i = 1; i <= 3; i++) {
      const span = document.createElement("span");
      span.className = "modal-star-slot";
      const earned = result.passed && i <= result.earnedStars;
      span.innerHTML = UI.getStarSVG(earned, 54);
      if (earned) {
        span.classList.add("anim-star-pop");
        span.style.animationDelay = `${i * 0.18}s`;
        setTimeout(() => UI.Sound.star(i - 1), i * 180);
      }
      starsBox.appendChild(span);
    }

    statsEl.innerHTML = `
      <div class="stat-pill"><span>Puntaje</span><strong>${session.correctCount}/${total}</strong></div>
      <div class="stat-pill"><span>Tiempo</span><strong>${formatTime(session.elapsedSeconds)}</strong></div>
      <div class="stat-pill"><span>Pistas</span><strong>${session.hintsUsed}</strong></div>
      <div class="stat-pill"><span>XP ganada</span><strong>+${result.xpGained} XP</strong></div>
    `;

    const bonuses = [];
    if (result.coinsGained > 0) {
      bonuses.push(`<div class="reward-item">🪙 +${result.coinsGained} monedas ganadas</div>`);
    }
    if (result.perfectStreakBonus) {
      bonuses.push(`<div class="reward-item reward-gold">🔥 ¡Racha de 3 subniveles perfectos! (+20 monedas bonus)</div>`);
    }
    if (result.levelPerfectBonus && result.newBadge) {
      bonuses.push(`<div class="reward-item reward-purple">🏅 ¡NIVEL PERFECTO 12/12! Insignia: "${result.newBadge}" (+50 monedas y +50 XP)</div>`);
    }
    if (result.completedMissions && result.completedMissions.length > 0) {
      result.completedMissions.forEach((m) => {
        bonuses.push(`<div class="reward-item reward-green">🎯 Misión diaria: ${m.title} (+${m.rewardCoins} monedas)</div>`);
      });
    }
    rewardsEl.innerHTML = bonuses.join("");

    // REGLA CRÍTICA: "Siguiente subnivel" SOLO se activa si se aprobó con 100%
    const hasNext = !(session.level.id === 15 && session.sublevel.id === 4);
    if (btnNext) {
      btnNext.hidden = !hasNext;
      btnNext.disabled = !result.passed;
      btnNext.title = result.passed
        ? "Avanzar al siguiente subnivel"
        : "Debes aprobar este subnivel con 100% para desbloquear el siguiente";
    }

    modal.hidden = false;
  }

  function hideResultModal() {
    const modal = document.getElementById("result-modal");
    if (modal) modal.hidden = true;
  }

  function goToNextSublevel() {
    let nextLevel = session.level.id;
    let nextSub = session.sublevel.id + 1;
    if (nextSub > 4) {
      nextLevel++;
      nextSub = 1;
    }
    if (nextLevel > 15) {
      window.location.href = "./map.html";
      return;
    }
    window.location.href = `./game.html?level=${nextLevel}&sublevel=${nextSub}`;
  }

  return {
    init
  };
})();
