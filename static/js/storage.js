/**
 * MateQuest - Motor de Persistencia en localStorage ("matequest_save_v1")
 *
 * REGLAS DE GAMIFICACIÓN Y GUARDADO:
 * - Todo el progreso se guarda automáticamente en localStorage bajo la clave "matequest_save_v1".
 * - Al recargar la página (F5) o cerrar el navegador, el estudiante recupera su perfil,
 *   último nivel, último subnivel, estrellas, monedas, XP, insignias y misiones diarias.
 * - Reglas estrictas de aprobación:
 *   - Subnivel aprobado SOLO con 100% (5/5 o 6/6 en Jefe).
 *   - Siguiente subnivel se desbloquea al aprobar el anterior con 100%.
 *   - Siguiente nivel se desbloquea al aprobar los 4 subniveles del nivel anterior con 100%.
 *   - Nivel COMPLETADO SOLO cuando estrellasNivel === 12 (12/12 estrellas).
 *   - Las estrellas ya ganadas nunca se pierden (se conserva el récord máximo).
 */
window.MateQuest = window.MateQuest || {};

window.MateQuest.Storage = (function () {
  "use strict";

  const STORAGE_KEY = "matequest_save_v1";

  // Catálogo de misiones diarias aleatorias
  const DAILY_MISSION_TEMPLATES = [
    {
      id: "streak_5",
      title: "Racha Imparable",
      description: "Responde 5 preguntas seguidas sin fallar",
      target: 5,
      rewardCoins: 25,
      metric: "streak"
    },
    {
      id: "correct_10",
      title: "Mente Rápida",
      description: "Responde 10 ejercicios correctamente hoy",
      target: 10,
      rewardCoins: 20,
      metric: "correctTotal"
    },
    {
      id: "mult_10",
      title: "Maestro de Multiplicación",
      description: "Responde 10 multiplicaciones sin fallar",
      target: 10,
      rewardCoins: 35,
      metric: "multStreak"
    },
    {
      id: "perfect_sublevel",
      title: "Perfección Total",
      description: "Consigue 3 estrellas en 1 subnivel",
      target: 1,
      rewardCoins: 30,
      metric: "threeStarSublevels"
    },
    {
      id: "pass_2",
      title: "Aventurero Constante",
      description: "Aprueba 2 subniveles con 100% hoy",
      target: 2,
      rewardCoins: 30,
      metric: "passedSublevels"
    },
    {
      id: "no_hint_win",
      title: "Sin Pistas",
      description: "Aprueba un subnivel completo sin usar pistas",
      target: 1,
      rewardCoins: 25,
      metric: "noHintPasses"
    }
  ];

  function getTodayString() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }

  function getYesterdayString() {
    const d = new Date();
    d.setDate(d.getDate() - 1);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }

  /**
   * Crea la estructura inicial de los 15 niveles x 4 subniveles
   */
  function createEmptyLevels() {
    const niveles = {};
    for (let lvl = 1; lvl <= 15; lvl++) {
      niveles[String(lvl)] = {
        completado: false,
        estrellasNivel: 0,
        recompensaNivelEntregada: false,
        subniveles: {
          "1": { aprobado: false, estrellas: 0, mejorPuntaje: "0/5", intentos: 0 },
          "2": { aprobado: false, estrellas: 0, mejorPuntaje: "0/5", intentos: 0 },
          "3": { aprobado: false, estrellas: 0, mejorPuntaje: "0/5", intentos: 0 },
          "4": { aprobado: false, estrellas: 0, mejorPuntaje: "0/6", intentos: 0 }
        }
      };
    }
    return niveles;
  }

  /**
   * Genera 3 misiones diarias aleatorias para la fecha actual
   */
  function generateDailyMissions(dateStr) {
    const pool = DAILY_MISSION_TEMPLATES.slice();
    // Mezcla determinista por día + ligera aleatoriedad
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = pool[i];
      pool[i] = pool[j];
      pool[j] = tmp;
    }
    const chosen = pool.slice(0, 3).map((tpl) => ({
      id: tpl.id,
      title: tpl.title,
      description: tpl.description,
      target: tpl.target,
      progress: 0,
      rewardCoins: tpl.rewardCoins,
      metric: tpl.metric,
      completed: false,
      claimed: false
    }));
    return {
      fecha: dateStr,
      lista: chosen
    };
  }

  /**
   * Crea un nuevo estado de guardado completo
   */
  function createDefaultSave(perfil) {
    const today = getTodayString();
    return {
      perfil: {
        nombre: (perfil && perfil.nombre) || "Flacuchis",
        color: (perfil && perfil.color) || "#4A90E2",
        icono: (perfil && perfil.icono) || "flacuchis"
      },
      xpTotal: 0,
      monedas: 15, // Monedas iniciales de bienvenida (permite probar pistas)
      estrellasTotales: 0,
      rachaDiaria: 1,
      ultimoDia: today,
      ultimoNivel: 1,
      ultimoSubnivel: 1,
      rachaSubnivelesPerfectos: 0,
      insignias: [],
      misionesDiarias: generateDailyMissions(today),
      niveles: createEmptyLevels()
    };
  }

  /**
   * Asegura que un guardado cargado tenga todos los campos necesarios (migración segura)
   */
  function normalizeSave(data) {
    if (!data || typeof data !== "object") return null;
    const base = createDefaultSave(data.perfil);
    const merged = Object.assign(base, data);
    merged.perfil = Object.assign(base.perfil, data.perfil || {});
    merged.niveles = merged.niveles || createEmptyLevels();

    let totalStars = 0;
    for (let lvl = 1; lvl <= 15; lvl++) {
      const k = String(lvl);
      if (!merged.niveles[k]) {
        merged.niveles[k] = base.niveles[k];
      }
      const lvlObj = merged.niveles[k];
      lvlObj.subniveles = lvlObj.subniveles || base.niveles[k].subniveles;
      let levelStars = 0;
      for (let sub = 1; sub <= 4; sub++) {
        const sk = String(sub);
        const maxQ = sub === 4 ? 6 : 5;
        if (!lvlObj.subniveles[sk]) {
          lvlObj.subniveles[sk] = { aprobado: false, estrellas: 0, mejorPuntaje: `0/${maxQ}`, intentos: 0 };
        }
        levelStars += Number(lvlObj.subniveles[sk].estrellas || 0);
      }
      lvlObj.estrellasNivel = levelStars;
      // Regla estricta: un nivel SOLO se completa con 12/12 estrellas
      lvlObj.completado = levelStars === 12;
      totalStars += levelStars;
    }
    merged.estrellasTotales = totalStars;

    // Actualizar racha diaria y misiones si cambió el día
    const today = getTodayString();
    if (merged.ultimoDia !== today) {
      if (merged.ultimoDia === getYesterdayString()) {
        merged.rachaDiaria = (merged.rachaDiaria || 0) + 1;
      } else if (!merged.ultimoDia) {
        merged.rachaDiaria = 1;
      } else {
        merged.rachaDiaria = 1;
      }
      merged.ultimoDia = today;
    }
    if (!merged.misionesDiarias || merged.misionesDiarias.fecha !== today) {
      merged.misionesDiarias = generateDailyMissions(today);
    }

    if (!Array.isArray(merged.insignias)) merged.insignias = [];
    if (typeof merged.rachaSubnivelesPerfectos !== "number") merged.rachaSubnivelesPerfectos = 0;
    if (!merged.ultimoNivel) merged.ultimoNivel = 1;
    if (!merged.ultimoSubnivel) merged.ultimoSubnivel = 1;

    return merged;
  }

  function load() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      const normalized = normalizeSave(parsed);
      if (normalized) {
        save(normalized);
      }
      return normalized;
    } catch (e) {
      console.error("Error leyendo localStorage:", e);
      return null;
    }
  }

  function save(state) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      return true;
    } catch (e) {
      console.error("Error guardando en localStorage:", e);
      return false;
    }
  }

  function createProfile(nombre, color, icono) {
    const state = createDefaultSave({
      nombre: (nombre || "").trim() || "Flacuchis",
      color: color || "#4A90E2",
      icono: icono || "flacuchis"
    });
    save(state);
    return state;
  }

  /**
   * Garantiza que el avatar "Flacuchis" exista listo para jugar en el primer ingreso
   */
  function ensureDefaultProfile() {
    let state = load();
    if (!state || !state.perfil || !state.perfil.nombre) {
      state = createProfile("Flacuchis", "#4A90E2", "flacuchis");
    }
    return state;
  }

  function updateProfile(nombre, color, icono) {
    const state = load();
    if (!state) return createProfile(nombre, color, icono);
    state.perfil.nombre = nombre.trim() || state.perfil.nombre;
    state.perfil.color = color || state.perfil.color;
    state.perfil.icono = icono || state.perfil.icono;
    save(state);
    return state;
  }

  function resetAll() {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch (e) {
      console.error(e);
    }
  }

  // =========================================================================
  // REGLAS DE DESBLOQUEO (100% ESTRICTAS)
  // =========================================================================

  /**
   * Un nivel N > 1 se desbloquea SOLO cuando los 4 subniveles del nivel N-1
   * han sido aprobados con 100% cada uno.
   */
  function isLevelUnlocked(state, levelId) {
    const id = Number(levelId);
    if (id <= 1) return true;
    const prev = state && state.niveles && state.niveles[String(id - 1)];
    if (!prev || !prev.subniveles) return false;
    return (
      prev.subniveles["1"].aprobado === true &&
      prev.subniveles["2"].aprobado === true &&
      prev.subniveles["3"].aprobado === true &&
      prev.subniveles["4"].aprobado === true
    );
  }

  /**
   * Un subnivel S > 1 se desbloquea SOLO cuando el subnivel S-1 del mismo nivel
   * fue aprobado con 100% (y el nivel está desbloqueado).
   */
  function isSublevelUnlocked(state, levelId, sublevelId) {
    const lvl = Number(levelId);
    const sub = Number(sublevelId);
    if (!isLevelUnlocked(state, lvl)) return false;
    if (sub <= 1) return true;
    const lvlObj = state.niveles[String(lvl)];
    return Boolean(lvlObj && lvlObj.subniveles[String(sub - 1)] && lvlObj.subniveles[String(sub - 1)].aprobado);
  }

  /**
   * Registra la última ubicación jugada para restaurarla al recargar F5
   */
  function setLastLocation(levelId, sublevelId) {
    const state = load();
    if (!state) return;
    state.ultimoNivel = Number(levelId);
    state.ultimoSubnivel = Number(sublevelId);
    save(state);
  }

  /**
   * Gasta monedas (por ejemplo, 5 monedas por una pista)
   */
  function spendCoins(amount) {
    const state = load();
    if (!state || state.monedas < amount) return { ok: false, state };
    state.monedas -= amount;
    save(state);
    return { ok: true, state };
  }

  /**
   * Actualiza progreso de misiones diarias y entrega monedas automáticamente al completarlas
   */
  function updateDailyMissions(state, eventData) {
    if (!state || !state.misionesDiarias) return [];
    const completedNow = [];
    state.misionesDiarias.lista.forEach((m) => {
      if (m.completed) return;
      if (m.metric === "correctTotal" && eventData.correctDelta) {
        m.progress = Math.min(m.target, m.progress + eventData.correctDelta);
      } else if (m.metric === "streak" && typeof eventData.currentStreak === "number") {
        m.progress = Math.min(m.target, Math.max(m.progress, eventData.currentStreak));
      } else if (m.metric === "multStreak" && typeof eventData.multStreak === "number") {
        m.progress = Math.min(m.target, Math.max(m.progress, eventData.multStreak));
      } else if (m.metric === "threeStarSublevels" && eventData.earnedThreeStars) {
        m.progress = Math.min(m.target, m.progress + 1);
      } else if (m.metric === "passedSublevels" && eventData.passedSublevel) {
        m.progress = Math.min(m.target, m.progress + 1);
      } else if (m.metric === "noHintPasses" && eventData.passedWithoutHints) {
        m.progress = Math.min(m.target, m.progress + 1);
      }

      if (m.progress >= m.target && !m.completed) {
        m.completed = true;
        m.claimed = true;
        state.monedas += m.rewardCoins;
        completedNow.push(m);
      }
    });
    return completedNow;
  }

  /**
   * Guarda el resultado de un intento de subnivel aplicando TODAS las reglas estrictas:
   * - Si NO es 100%, no se aprueba ni se ganan estrellas, pero sí se conserva XP parcial.
   * - Las estrellas previas nunca se pierden (se guarda Math.max).
   * - +5 monedas por cada estrella nueva ganada.
   * - +20 monedas bonus por racha de 3 subniveles perfectos (3 estrellas).
   * - +50 monedas bonus + +50 XP + insignia "Matemago del Nivel X" al alcanzar 12/12 estrellas.
   */
  function recordSublevelResult(params) {
    const state = load();
    if (!state) return null;

    const lvlKey = String(params.levelId);
    const subKey = String(params.sublevelId);
    const lvlObj = state.niveles[lvlKey];
    const subObj = lvlObj.subniveles[subKey];

    const totalQ = params.totalQuestions;
    const correctQ = params.correctCount;
    const passed = correctQ === totalQ; // 100% obligatorio
    const earnedStars = passed ? params.starsEarned : 0;

    // Incrementar intentos y actualizar mejor puntaje numérico
    subObj.intentos = (subObj.intentos || 0) + 1;
    const prevBestNum = parseInt((subObj.mejorPuntaje || "0/5").split("/")[0], 10) || 0;
    if (correctQ >= prevBestNum) {
      subObj.mejorPuntaje = `${correctQ}/${totalQ}`;
    }

    // Calcular estrellas nuevas sin perder récords previos
    const prevStars = subObj.estrellas || 0;
    const newStarsDelta = Math.max(0, earnedStars - prevStars);
    if (passed) {
      subObj.aprobado = true;
      subObj.estrellas = Math.max(prevStars, earnedStars);
    }

    // Recalcular estrellas del nivel y globales
    let levelStars = 0;
    for (let s = 1; s <= 4; s++) {
      levelStars += lvlObj.subniveles[String(s)].estrellas || 0;
    }
    lvlObj.estrellasNivel = levelStars;
    lvlObj.completado = levelStars === 12; // 12/12 estricto

    let globalStars = 0;
    for (let l = 1; l <= 15; l++) {
      globalStars += state.niveles[String(l)].estrellasNivel || 0;
    }
    state.estrellasTotales = globalStars;

    // Recompensas de XP y monedas
    let xpGained = params.partialXp || 0;
    let coinsGained = 0;
    let perfectStreakBonus = false;
    let levelPerfectBonus = false;
    let newBadge = null;

    if (passed) {
      xpGained += 20; // +20 XP por aprobar subnivel con 100%
    }

    if (newStarsDelta > 0) {
      coinsGained += newStarsDelta * 5; // +5 monedas por cada estrella nueva ganada
    }

    // Racha de 3 subniveles perfectos (3 estrellas) -> +20 monedas bonus
    if (passed && earnedStars === 3) {
      state.rachaSubnivelesPerfectos = (state.rachaSubnivelesPerfectos || 0) + 1;
      if (state.rachaSubnivelesPerfectos >= 3) {
        coinsGained += 20;
        perfectStreakBonus = true;
        state.rachaSubnivelesPerfectos = 0; // Reinicia ciclo de 3
      }
    } else if (!passed || earnedStars < 3) {
      state.rachaSubnivelesPerfectos = 0;
    }

    // Nivel Perfecto (12/12 estrellas): insignia "Matemago del Nivel X" + 50 monedas + 50 XP
    if (lvlObj.completado && !lvlObj.recompensaNivelEntregada) {
      lvlObj.recompensaNivelEntregada = true;
      coinsGained += 50;
      xpGained += 50;
      levelPerfectBonus = true;
      newBadge = `Matemago del Nivel ${params.levelId}`;
      if (!state.insignias.includes(newBadge)) {
        state.insignias.push(newBadge);
      }
    }

    state.xpTotal += xpGained;
    state.monedas += coinsGained;
    state.ultimoNivel = Number(params.levelId);
    state.ultimoSubnivel = Number(params.sublevelId);

    // Actualizar misiones diarias por fin de subnivel
    const completedMissions = updateDailyMissions(state, {
      passedSublevel: passed,
      earnedThreeStars: passed && earnedStars === 3,
      passedWithoutHints: passed && params.hintsUsed === 0
    });

    save(state);

    return {
      state,
      passed,
      earnedStars,
      newStarsDelta,
      xpGained,
      coinsGained,
      perfectStreakBonus,
      levelPerfectBonus,
      newBadge,
      completedMissions
    };
  }

  /**
   * Calcula el nivel RPG del jugador basado en XP total
   */
  function getPlayerRank(xp) {
    const level = Math.floor(Math.sqrt((xp || 0) / 50)) + 1;
    const titles = [
      "Aprendiz Numérico",
      "Explorador de Sumas",
      "Caballero del Cálculo",
      "Alquimista de Fracciones",
      "Arquitecto Geométrico",
      "Sabio de Patrones",
      "Gran Matemago"
    ];
    const title = titles[Math.min(titles.length - 1, Math.floor((level - 1) / 2))];
    const nextLevelXp = level * level * 50;
    const prevLevelXp = (level - 1) * (level - 1) * 50;
    const progressPct = Math.min(100, Math.round(((xp - prevLevelXp) / Math.max(1, nextLevelXp - prevLevelXp)) * 100));
    return { level, title, nextLevelXp, progressPct };
  }

  return {
    STORAGE_KEY,
    load,
    save,
    createProfile,
    ensureDefaultProfile,
    updateProfile,
    resetAll,
    isLevelUnlocked,
    isSublevelUnlocked,
    setLastLocation,
    spendCoins,
    updateDailyMissions,
    recordSublevelResult,
    getPlayerRank
  };
})();
