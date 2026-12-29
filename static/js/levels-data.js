/**
 * MateQuest - Configuración de Niveles (Embebida para compatibilidad 100% file:// y GitHub Pages)
 * Sincronizada con levels.json para evitar bloqueos de CORS al abrir index.html localmente.
 */
window.MateQuest = window.MateQuest || {};

window.MateQuest.LEVELS_CONFIG = {
  version: "1.0.0",
  totalLevels: 15,
  sublevelsPerLevel: 4,
  maxStarsTotal: 180,
  levels: [
    {
      id: 1,
      title: "Sumas y restas (hasta 20)",
      shortTitle: "Sumas hasta 20",
      theme: "selva",
      themeName: "Selva Numérica",
      icon: "🌴",
      badgeName: "Matemago del Nivel 1",
      description: "Domina las sumas y restas básicas hasta el número 20.",
      sublevels: [
        { id: 1, name: "Fácil", type: "normal", questions: 5, bonusTime: 75, interactionMix: ["multiple", "keypad"] },
        { id: 2, name: "Medio", type: "normal", questions: 5, bonusTime: 75, interactionMix: ["keypad", "multiple"] },
        { id: 3, name: "Difícil", type: "normal", questions: 5, bonusTime: 85, interactionMix: ["multiple", "keypad", "dragdrop"] },
        { id: 4, name: "Jefe", type: "boss", questions: 6, bonusTime: 105, interactionMix: ["multiple", "keypad", "dragdrop"] }
      ]
    },
    {
      id: 2,
      title: "Sumas y restas (hasta 100)",
      shortTitle: "Sumas hasta 100",
      theme: "oceano",
      themeName: "Océano Coralino",
      icon: "🐠",
      badgeName: "Matemago del Nivel 2",
      description: "Calcula con decenas y unidades hasta el 100 sin errores.",
      sublevels: [
        { id: 1, name: "Fácil", type: "normal", questions: 5, bonusTime: 85, interactionMix: ["multiple", "keypad"] },
        { id: 2, name: "Medio", type: "normal", questions: 5, bonusTime: 90, interactionMix: ["keypad", "multiple"] },
        { id: 3, name: "Difícil", type: "normal", questions: 5, bonusTime: 95, interactionMix: ["multiple", "keypad", "dragdrop"] },
        { id: 4, name: "Jefe", type: "boss", questions: 6, bonusTime: 115, interactionMix: ["multiple", "keypad", "dragdrop"] }
      ]
    },
    {
      id: 3,
      title: "Multiplicación (tablas 1-5)",
      shortTitle: "Tablas 1-5",
      theme: "castillo",
      themeName: "Castillo del Factor",
      icon: "🏰",
      badgeName: "Matemago del Nivel 3",
      description: "Conquista las primeras tablas de multiplicar del 1 al 5.",
      sublevels: [
        { id: 1, name: "Fácil", type: "normal", questions: 5, bonusTime: 75, interactionMix: ["multiple", "keypad"] },
        { id: 2, name: "Medio", type: "normal", questions: 5, bonusTime: 80, interactionMix: ["keypad", "multiple"] },
        { id: 3, name: "Difícil", type: "normal", questions: 5, bonusTime: 85, interactionMix: ["multiple", "keypad", "dragdrop"] },
        { id: 4, name: "Jefe", type: "boss", questions: 6, bonusTime: 105, interactionMix: ["multiple", "keypad", "dragdrop"] }
      ]
    },
    {
      id: 4,
      title: "Multiplicación (tablas 6-10)",
      shortTitle: "Tablas 6-10",
      theme: "volcan",
      themeName: "Volcán Ardiente",
      icon: "🌋",
      badgeName: "Matemago del Nivel 4",
      description: "Enfrenta las tablas más retadoras del 6 al 10.",
      sublevels: [
        { id: 1, name: "Fácil", type: "normal", questions: 5, bonusTime: 80, interactionMix: ["multiple", "keypad"] },
        { id: 2, name: "Medio", type: "normal", questions: 5, bonusTime: 85, interactionMix: ["keypad", "multiple"] },
        { id: 3, name: "Difícil", type: "normal", questions: 5, bonusTime: 90, interactionMix: ["multiple", "keypad", "dragdrop"] },
        { id: 4, name: "Jefe", type: "boss", questions: 6, bonusTime: 115, interactionMix: ["multiple", "keypad", "dragdrop"] }
      ]
    },
    {
      id: 5,
      title: "División básica",
      shortTitle: "División básica",
      theme: "desierto",
      themeName: "Desierto Dorado",
      icon: "🏜️",
      badgeName: "Matemago del Nivel 5",
      description: "Reparte en partes iguales con divisiones exactas.",
      sublevels: [
        { id: 1, name: "Fácil", type: "normal", questions: 5, bonusTime: 85, interactionMix: ["multiple", "keypad"] },
        { id: 2, name: "Medio", type: "normal", questions: 5, bonusTime: 90, interactionMix: ["keypad", "multiple"] },
        { id: 3, name: "Difícil", type: "normal", questions: 5, bonusTime: 95, interactionMix: ["multiple", "keypad", "dragdrop"] },
        { id: 4, name: "Jefe", type: "boss", questions: 6, bonusTime: 120, interactionMix: ["multiple", "keypad", "dragdrop"] }
      ]
    },
    {
      id: 6,
      title: "Fracciones simples",
      shortTitle: "Fracciones",
      theme: "bosque",
      themeName: "Bosque Encantado",
      icon: "🍄",
      badgeName: "Matemago del Nivel 6",
      description: "Identifica, suma y empareja fracciones simples con drag & drop.",
      sublevels: [
        { id: 1, name: "Fácil", type: "normal", questions: 5, bonusTime: 95, interactionMix: ["dragdrop", "multiple"] },
        { id: 2, name: "Medio", type: "normal", questions: 5, bonusTime: 100, interactionMix: ["dragdrop", "multiple"] },
        { id: 3, name: "Difícil", type: "normal", questions: 5, bonusTime: 105, interactionMix: ["dragdrop", "multiple", "keypad"] },
        { id: 4, name: "Jefe", type: "boss", questions: 6, bonusTime: 130, interactionMix: ["dragdrop", "multiple", "keypad"] }
      ]
    },
    {
      id: 7,
      title: "Decimales",
      shortTitle: "Decimales",
      theme: "glaciar",
      themeName: "Glaciar Cristalino",
      icon: "❄️",
      badgeName: "Matemago del Nivel 7",
      description: "Suma, resta y compara números decimales con precisión.",
      sublevels: [
        { id: 1, name: "Fácil", type: "normal", questions: 5, bonusTime: 90, interactionMix: ["multiple", "keypad"] },
        { id: 2, name: "Medio", type: "normal", questions: 5, bonusTime: 95, interactionMix: ["keypad", "multiple"] },
        { id: 3, name: "Difícil", type: "normal", questions: 5, bonusTime: 105, interactionMix: ["multiple", "keypad", "dragdrop"] },
        { id: 4, name: "Jefe", type: "boss", questions: 6, bonusTime: 125, interactionMix: ["multiple", "keypad", "dragdrop"] }
      ]
    },
    {
      id: 8,
      title: "Geometría: perímetro",
      shortTitle: "Perímetro",
      theme: "pirata",
      themeName: "Isla Pirata",
      icon: "🏴‍☠️",
      badgeName: "Matemago del Nivel 8",
      description: "Mide el contorno de cuadrados, rectángulos y triángulos.",
      sublevels: [
        { id: 1, name: "Fácil", type: "normal", questions: 5, bonusTime: 95, interactionMix: ["dragdrop", "keypad", "multiple"] },
        { id: 2, name: "Medio", type: "normal", questions: 5, bonusTime: 100, interactionMix: ["dragdrop", "keypad", "multiple"] },
        { id: 3, name: "Difícil", type: "normal", questions: 5, bonusTime: 105, interactionMix: ["dragdrop", "keypad", "multiple"] },
        { id: 4, name: "Jefe", type: "boss", questions: 6, bonusTime: 130, interactionMix: ["dragdrop", "keypad", "multiple"] }
      ]
    },
    {
      id: 9,
      title: "Geometría: área",
      shortTitle: "Área",
      theme: "templo",
      themeName: "Templo Geométrico",
      icon: "🏛️",
      badgeName: "Matemago del Nivel 9",
      description: "Calcula la superficie de figuras planas con exactitud.",
      sublevels: [
        { id: 1, name: "Fácil", type: "normal", questions: 5, bonusTime: 95, interactionMix: ["dragdrop", "keypad", "multiple"] },
        { id: 2, name: "Medio", type: "normal", questions: 5, bonusTime: 100, interactionMix: ["dragdrop", "keypad", "multiple"] },
        { id: 3, name: "Difícil", type: "normal", questions: 5, bonusTime: 110, interactionMix: ["dragdrop", "keypad", "multiple"] },
        { id: 4, name: "Jefe", type: "boss", questions: 6, bonusTime: 135, interactionMix: ["dragdrop", "keypad", "multiple"] }
      ]
    },
    {
      id: 10,
      title: "Problemas de palabras I",
      shortTitle: "Problemas I",
      theme: "jardin",
      themeName: "Jardín Mágico",
      icon: "🌻",
      badgeName: "Matemago del Nivel 10",
      description: "Resuelve historias cotidianas usando sumas, restas y multiplicaciones.",
      sublevels: [
        { id: 1, name: "Fácil", type: "normal", questions: 5, bonusTime: 105, interactionMix: ["multiple", "keypad"] },
        { id: 2, name: "Medio", type: "normal", questions: 5, bonusTime: 115, interactionMix: ["keypad", "multiple"] },
        { id: 3, name: "Difícil", type: "normal", questions: 5, bonusTime: 120, interactionMix: ["multiple", "keypad"] },
        { id: 4, name: "Jefe", type: "boss", questions: 6, bonusTime: 145, interactionMix: ["multiple", "keypad"] }
      ]
    },
    {
      id: 11,
      title: "Operaciones combinadas",
      shortTitle: "Combinadas",
      theme: "laboratorio",
      themeName: "Laboratorio Químico",
      icon: "🧪",
      badgeName: "Matemago del Nivel 11",
      description: "Respeta la jerarquía de operaciones y paréntesis.",
      sublevels: [
        { id: 1, name: "Fácil", type: "normal", questions: 5, bonusTime: 95, interactionMix: ["multiple", "keypad"] },
        { id: 2, name: "Medio", type: "normal", questions: 5, bonusTime: 105, interactionMix: ["keypad", "dragdrop", "multiple"] },
        { id: 3, name: "Difícil", type: "normal", questions: 5, bonusTime: 115, interactionMix: ["keypad", "dragdrop", "multiple"] },
        { id: 4, name: "Jefe", type: "boss", questions: 6, bonusTime: 140, interactionMix: ["keypad", "dragdrop", "multiple"] }
      ]
    },
    {
      id: 12,
      title: "Patrones y secuencias",
      shortTitle: "Patrones",
      theme: "cristal",
      themeName: "Montaña de Cristal",
      icon: "💎",
      badgeName: "Matemago del Nivel 12",
      description: "Descubre la regla oculta y completa cada secuencia.",
      sublevels: [
        { id: 1, name: "Fácil", type: "normal", questions: 5, bonusTime: 90, interactionMix: ["dragdrop", "keypad", "multiple"] },
        { id: 2, name: "Medio", type: "normal", questions: 5, bonusTime: 95, interactionMix: ["dragdrop", "keypad", "multiple"] },
        { id: 3, name: "Difícil", type: "normal", questions: 5, bonusTime: 105, interactionMix: ["dragdrop", "keypad", "multiple"] },
        { id: 4, name: "Jefe", type: "boss", questions: 6, bonusTime: 130, interactionMix: ["dragdrop", "keypad", "multiple"] }
      ]
    },
    {
      id: 13,
      title: "Porcentajes simples",
      shortTitle: "Porcentajes",
      theme: "ciudad",
      themeName: "Ciudad Futurista",
      icon: "🚀",
      badgeName: "Matemago del Nivel 13",
      description: "Calcula 10%, 25%, 50% y descuentos en situaciones reales.",
      sublevels: [
        { id: 1, name: "Fácil", type: "normal", questions: 5, bonusTime: 95, interactionMix: ["multiple", "keypad"] },
        { id: 2, name: "Medio", type: "normal", questions: 5, bonusTime: 100, interactionMix: ["keypad", "multiple", "dragdrop"] },
        { id: 3, name: "Difícil", type: "normal", questions: 5, bonusTime: 110, interactionMix: ["keypad", "multiple", "dragdrop"] },
        { id: 4, name: "Jefe", type: "boss", questions: 6, bonusTime: 135, interactionMix: ["keypad", "multiple", "dragdrop"] }
      ]
    },
    {
      id: 14,
      title: "Problemas de palabras II",
      shortTitle: "Problemas II",
      theme: "espacio",
      themeName: "Estación Espacial",
      icon: "🪐",
      badgeName: "Matemago del Nivel 14",
      description: "Desafíos de dos pasos con divisiones, fracciones y porcentajes.",
      sublevels: [
        { id: 1, name: "Fácil", type: "normal", questions: 5, bonusTime: 115, interactionMix: ["multiple", "keypad"] },
        { id: 2, name: "Medio", type: "normal", questions: 5, bonusTime: 120, interactionMix: ["keypad", "multiple"] },
        { id: 3, name: "Difícil", type: "normal", questions: 5, bonusTime: 130, interactionMix: ["multiple", "keypad"] },
        { id: 4, name: "Jefe", type: "boss", questions: 6, bonusTime: 155, interactionMix: ["multiple", "keypad"] }
      ]
    },
    {
      id: 15,
      title: "Desafío Final (mezcla)",
      shortTitle: "Desafío Final",
      theme: "galaxia",
      themeName: "Galaxia Matemágica",
      icon: "🌌",
      badgeName: "Matemago del Nivel 15",
      description: "La prueba definitiva: todos los temas combinados para ser Gran Matemago.",
      sublevels: [
        { id: 1, name: "Fácil", type: "normal", questions: 5, bonusTime: 110, interactionMix: ["multiple", "keypad", "dragdrop"] },
        { id: 2, name: "Medio", type: "normal", questions: 5, bonusTime: 115, interactionMix: ["keypad", "dragdrop", "multiple"] },
        { id: 3, name: "Difícil", type: "normal", questions: 5, bonusTime: 125, interactionMix: ["dragdrop", "keypad", "multiple"] },
        { id: 4, name: "Jefe", type: "boss", questions: 6, bonusTime: 150, interactionMix: ["multiple", "keypad", "dragdrop"] }
      ]
    }
  ]
};
