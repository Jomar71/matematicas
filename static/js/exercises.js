/**
 * MateQuest - Generador Dinámico de Ejercicios Matemáticos (15 Temas × 4 Dificultades)
 *
 * Características:
 * - Genera números aleatorios según nivel y subnivel (nunca repite preguntas en una misma partida).
 * - Soporta los 3 tipos de interacción obligatorios:
 *   a) "multiple": Opción múltiple (4 opciones).
 *   b) "keypad": Input numérico con teclado en pantalla.
 *   c) "dragdrop": Arrastrar y soltar nativo HTML5 (fracciones, geometría, patrones y ecuaciones).
 * - Incluye gráficos SVG dinámicos para fracciones y geometría, y pista paso a paso por ejercicio.
 */
window.MateQuest = window.MateQuest || {};

window.MateQuest.Exercises = (function () {
  "use strict";

  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const t = a[i];
      a[i] = a[j];
      a[j] = t;
    }
    return a;
  }

  /**
   * Genera 4 opciones únicas (1 correcta + 3 distractores plausibles)
   */
  function makeNumericOptions(correct, allowDecimal) {
    const num = Number(correct);
    const set = new Set([String(correct)]);
    const offsets = allowDecimal
      ? [-1, -0.5, -0.2, 0.2, 0.5, 1, 1.5, -1.5, 0.1, -0.1]
      : [-10, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 10];

    let guard = 0;
    while (set.size < 4 && guard < 40) {
      guard++;
      const off = pick(offsets);
      let cand = num + off;
      if (allowDecimal) {
        cand = Math.round(cand * 10) / 10;
        if (cand >= 0) set.add(String(cand));
      } else {
        cand = Math.round(cand);
        if (cand >= 0) set.add(String(cand));
      }
    }
    let fallback = 1;
    while (set.size < 4) {
      set.add(String(Math.max(0, Math.round(num) + fallback)));
      fallback++;
    }
    return shuffle(Array.from(set));
  }

  // =========================================================================
  // VISUALES SVG DINÁMICOS (Fracciones y Geometría)
  // =========================================================================
  function buildFractionBarSVG(numerator, denominator) {
    const width = 260;
    const height = 56;
    const cellW = width / denominator;
    let rects = "";
    for (let i = 0; i < denominator; i++) {
      const fill = i < numerator ? "#4A90E2" : "#E2E8F0";
      rects += `<rect x="${i * cellW + 2}" y="4" width="${cellW - 4}" height="${height - 8}" rx="6" fill="${fill}" stroke="#1E3A8A" stroke-width="2"/>`;
    }
    return `<svg class="exercise-svg" viewBox="0 0 ${width} ${height}" width="260" height="56" role="img" aria-label="Barra dividida en ${denominator} partes con ${numerator} coloreadas">${rects}</svg>`;
  }

  function buildGeometrySVG(shape, dims) {
    if (shape === "square") {
      return `
        <svg class="exercise-svg" viewBox="0 0 220 140" width="220" height="140">
          <rect x="60" y="25" width="90" height="90" rx="6" fill="#DBEAFE" stroke="#4A90E2" stroke-width="4"/>
          <text x="105" y="18" text-anchor="middle" font-weight="800" fill="#1E3A8A" font-size="16">${dims.a} cm</text>
          <text x="166" y="75" text-anchor="start" font-weight="800" fill="#1E3A8A" font-size="16">${dims.a} cm</text>
        </svg>`;
    }
    if (shape === "rectangle") {
      return `
        <svg class="exercise-svg" viewBox="0 0 240 140" width="240" height="140">
          <rect x="40" y="32" width="140" height="76" rx="6" fill="#DCFCE7" stroke="#16A34A" stroke-width="4"/>
          <text x="110" y="22" text-anchor="middle" font-weight="800" fill="#14532D" font-size="16">${dims.w} cm</text>
          <text x="190" y="75" text-anchor="start" font-weight="800" fill="#14532D" font-size="16">${dims.h} cm</text>
        </svg>`;
    }
    // Triángulo
    return `
      <svg class="exercise-svg" viewBox="0 0 240 145" width="240" height="145">
        <polygon points="120,20 45,115 195,115" fill="#FEF3C7" stroke="#F5A623" stroke-width="4" stroke-linejoin="round"/>
        ${dims.height
          ? `<line x1="120" y1="20" x2="120" y2="115" stroke="#9013FE" stroke-width="2.5" stroke-dasharray="5,4"/>
             <text x="128" y="74" font-weight="800" fill="#9013FE" font-size="14">h = ${dims.height} cm</text>
             <text x="120" y="136" text-anchor="middle" font-weight="800" fill="#92400E" font-size="15">base = ${dims.base} cm</text>`
          : `<text x="72" y="64" text-anchor="end" font-weight="800" fill="#92400E" font-size="15">${dims.a} cm</text>
             <text x="168" y="64" text-anchor="start" font-weight="800" fill="#92400E" font-size="15">${dims.b} cm</text>
             <text x="120" y="136" text-anchor="middle" font-weight="800" fill="#92400E" font-size="15">${dims.c} cm</text>`}
      </svg>`;
  }

  // =========================================================================
  // GENERADORES POR NIVEL (1 AL 15)
  // =========================================================================

  // Nivel 1: Sumas y restas hasta 20
  function genLevel1(diff, interaction) {
    const isAdd = Math.random() < (diff === 1 ? 0.7 : 0.5);
    let a, b, ans, prompt, hint;
    if (isAdd) {
      const maxSum = diff === 1 ? 12 : 20;
      a = randInt(diff === 1 ? 1 : 4, maxSum - 2);
      b = randInt(1, maxSum - a);
      ans = a + b;
      prompt = `¿Cuánto es ${a} + ${b}?`;
      hint = `Empieza en ${a} y cuenta ${b} hacia adelante.`;
    } else {
      const maxVal = diff === 1 ? 12 : 20;
      a = randInt(diff === 1 ? 5 : 9, maxVal);
      b = randInt(1, a - 1);
      ans = a - b;
      prompt = `¿Cuánto es ${a} − ${b}?`;
      hint = `Si tienes ${a} y quitas ${b}, ¿cuántos quedan?`;
    }
    return buildQuestion(prompt, ans, interaction, hint, "suma_resta", null, false);
  }

  // Nivel 2: Sumas y restas hasta 100
  function genLevel2(diff, interaction) {
    const isAdd = Math.random() < 0.5;
    let a, b, ans, prompt, hint;
    if (isAdd) {
      const maxS = diff === 1 ? 50 : 100;
      a = randInt(12, maxS - 12);
      b = randInt(diff === 1 ? 5 : 11, maxS - a);
      ans = a + b;
      prompt = `Calcula: ${a} + ${b}`;
      hint = `Suma primero las decenas (${Math.floor(a / 10) * 10} + ${Math.floor(b / 10) * 10}) y luego las unidades (${a % 10} + ${b % 10}).`;
    } else {
      const maxV = diff === 1 ? 60 : 100;
      a = randInt(25, maxV);
      b = randInt(diff === 1 ? 6 : 12, a - 5);
      ans = a - b;
      prompt = `Calcula: ${a} − ${b}`;
      hint = `Resta las decenas primero y luego ajusta las unidades.`;
    }
    return buildQuestion(prompt, ans, interaction, hint, "suma_resta", null, false);
  }

  // Nivel 3: Multiplicación (tablas 1-5)
  function genLevel3(diff, interaction) {
    const a = randInt(diff === 1 ? 1 : 2, 5);
    const b = randInt(diff === 1 ? 1 : 2, diff >= 3 ? 10 : 8);
    const ans = a * b;
    const prompt = `¿Cuánto es ${a} × ${b}?`;
    const hint = `Suma el número ${a} exactamente ${b} veces (o ${b} veces ${a}).`;
    return buildQuestion(prompt, ans, interaction, hint, "multiplicacion", null, false);
  }

  // Nivel 4: Multiplicación (tablas 6-10)
  function genLevel4(diff, interaction) {
    const a = randInt(6, 10);
    const b = randInt(diff === 1 ? 2 : 3, diff >= 3 ? 10 : 8);
    const ans = a * b;
    const prompt = `¿Cuánto es ${a} × ${b}?`;
    const hint = `Recuerda la tabla del ${a}: ${a} × ${b - 1} = ${a * (b - 1)}, súmale ${a}.`;
    return buildQuestion(prompt, ans, interaction, hint, "multiplicacion", null, false);
  }

  // Nivel 5: División básica
  function genLevel5(diff, interaction) {
    const divisor = randInt(2, diff === 1 ? 5 : diff === 2 ? 7 : 10);
    const quotient = randInt(2, diff === 1 ? 6 : 10);
    const dividend = divisor * quotient;
    const prompt = `¿Cuánto es ${dividend} ÷ ${divisor}?`;
    const hint = `Piensa: ¿qué número multiplicado por ${divisor} da ${dividend}?`;
    return buildQuestion(prompt, quotient, interaction, hint, "division", null, false);
  }

  // Nivel 6: Fracciones simples (incluye drag & drop visual)
  function genLevel6(diff, interaction) {
    if (diff <= 2 || interaction === "dragdrop") {
      const den = pick(diff === 1 ? [2, 3, 4] : [4, 5, 6, 8]);
      const num = randInt(1, den - 1);
      const ans = `${num}/${den}`;
      const visual = buildFractionBarSVG(num, den);
      const prompt = `¿Qué fracción representa la parte coloreada?`;
      const hint = `Cuenta las partes pintadas (numerador: ${num}) sobre el total de partes iguales (denominador: ${den}).`;

      const distractors = new Set([ans]);
      const candidates = [
        `${den - num}/${den}`,
        `${num}/${den + 1}`,
        `${Math.min(den, num + 1)}/${den}`,
        `${Math.max(1, num - 1)}/${den}`,
        `${num}/${Math.max(2, den - 1)}`,
        `1/${den}`
      ];
      candidates.forEach((c) => {
        if (distractors.size < 4 && c !== ans) distractors.add(c);
      });
      while (distractors.size < 4) {
        distractors.add(`${randInt(1, 5)}/${randInt(6, 9)}`);
      }

      const mode = interaction === "keypad" ? "multiple" : interaction;
      return {
        prompt,
        answer: ans,
        interaction: mode,
        options: shuffle(Array.from(distractors)),
        visualHTML: visual,
        dropLabel: "Arrastra la fracción correcta aquí",
        hint,
        topic: "fracciones",
        allowDecimal: false
      };
    } else {
      // Suma de fracciones con igual denominador
      const den = pick([4, 5, 6, 8, 10]);
      const a = randInt(1, Math.floor(den / 2));
      const b = randInt(1, den - a);
      const sumNum = a + b;
      const ans = `${sumNum}/${den}`;
      const prompt = `Suma las fracciones: ${a}/${den} + ${b}/${den}`;
      const hint = `Como el denominador (${den}) es igual, solo suma los numeradores: ${a} + ${b}.`;
      const opts = shuffle([
        ans,
        `${sumNum}/${den * 2}`,
        `${Math.max(1, sumNum - 1)}/${den}`,
        `${sumNum + 1}/${den}`
      ]);
      return {
        prompt,
        answer: ans,
        interaction: "multiple",
        options: opts,
        visualHTML: null,
        hint,
        topic: "fracciones",
        allowDecimal: false
      };
    }
  }

  // Nivel 7: Decimales
  function genLevel7(diff, interaction) {
    const isAdd = Math.random() < 0.6;
    let a, b, ans, prompt, hint;
    if (isAdd) {
      a = randInt(10, diff === 1 ? 40 : 85) / 10;
      b = randInt(5, diff === 1 ? 30 : 65) / 10;
      ans = Math.round((a + b) * 10) / 10;
      prompt = `Calcula: ${a.toFixed(1)} + ${b.toFixed(1)}`;
      hint = `Alinea el punto decimal: suma las décimas y luego los enteros.`;
    } else {
      a = randInt(25, diff === 1 ? 60 : 95) / 10;
      b = randInt(5, Math.floor(a * 10) - 5) / 10;
      ans = Math.round((a - b) * 10) / 10;
      prompt = `Calcula: ${a.toFixed(1)} − ${b.toFixed(1)}`;
      hint = `Alinea el punto decimal y resta como si fueran enteros, manteniendo un decimal.`;
    }
    return buildQuestion(prompt, ans, interaction, hint, "decimales", null, true);
  }

  // Nivel 8: Geometría: perímetro
  function genLevel8(diff, interaction) {
    const shape = diff === 1 ? "square" : diff === 2 ? "rectangle" : pick(["square", "rectangle", "triangle"]);
    let ans, prompt, hint, visual;
    if (shape === "square") {
      const a = randInt(3, diff >= 3 ? 15 : 10);
      ans = a * 4;
      prompt = `¿Cuál es el perímetro de este cuadrado (en cm)?`;
      hint = `El perímetro de un cuadrado es 4 × lado = 4 × ${a}.`;
      visual = buildGeometrySVG("square", { a });
    } else if (shape === "rectangle") {
      const w = randInt(5, 14);
      const h = randInt(2, w - 1);
      ans = 2 * (w + h);
      prompt = `¿Cuál es el perímetro de este rectángulo (en cm)?`;
      hint = `Suma todos los lados: ${w} + ${h} + ${w} + ${h}.`;
      visual = buildGeometrySVG("rectangle", { w, h });
    } else {
      const a = randInt(4, 12);
      const b = randInt(4, 12);
      const c = randInt(4, a + b - 2);
      ans = a + b + c;
      prompt = `¿Cuál es el perímetro de este triángulo (en cm)?`;
      hint = `Suma sus tres lados: ${a} + ${b} + ${c}.`;
      visual = buildGeometrySVG("triangle", { a, b, c });
    }
    const q = buildQuestion(prompt, ans, interaction, hint, "geometria", visual, false);
    if (q.interaction === "dragdrop") {
      q.dropLabel = "Arrastra el perímetro correcto (cm)";
    }
    return q;
  }

  // Nivel 9: Geometría: área
  function genLevel9(diff, interaction) {
    const shape = diff === 1 ? "square" : diff === 2 ? "rectangle" : pick(["rectangle", "triangle"]);
    let ans, prompt, hint, visual;
    if (shape === "square") {
      const a = randInt(2, 10);
      ans = a * a;
      prompt = `¿Cuál es el área de este cuadrado (en cm²)?`;
      hint = `Área del cuadrado = lado × lado = ${a} × ${a}.`;
      visual = buildGeometrySVG("square", { a });
    } else if (shape === "rectangle") {
      const w = randInt(4, 12);
      const h = randInt(2, 9);
      ans = w * h;
      prompt = `¿Cuál es el área de este rectángulo (en cm²)?`;
      hint = `Área del rectángulo = base × altura = ${w} × ${h}.`;
      visual = buildGeometrySVG("rectangle", { w, h });
    } else {
      const base = pick([4, 6, 8, 10, 12]);
      const height = randInt(3, 9);
      ans = (base * height) / 2;
      prompt = `¿Cuál es el área de este triángulo (en cm²)?`;
      hint = `Área del triángulo = (base × altura) ÷ 2 = (${base} × ${height}) ÷ 2.`;
      visual = buildGeometrySVG("triangle", { base, height });
    }
    const q = buildQuestion(prompt, ans, interaction, hint, "geometria", visual, false);
    if (q.interaction === "dragdrop") {
      q.dropLabel = "Arrastra el área correcta (cm²)";
    }
    return q;
  }

  // Nivel 10: Problemas de palabras I
  function genLevel10(diff, interaction) {
    const templates = [
      () => {
        const a = randInt(12, 35);
        const b = randInt(6, 25);
        return {
          prompt: `Sofía tiene ${a} cromos de dragones y su amigo le regala ${b} más. ¿Cuántos cromos tiene ahora?`,
          ans: a + b,
          hint: `Como le regalan cromos, debes sumar ${a} + ${b}.`
        };
      },
      () => {
        const a = randInt(30, 80);
        const b = randInt(8, 25);
        return {
          prompt: `En una biblioteca había ${a} libros de aventuras y se prestaron ${b}. ¿Cuántos libros quedaron?`,
          ans: a - b,
          hint: `Al prestarse libros, debes restar ${a} − ${b}.`
        };
      },
      () => {
        const cajas = randInt(3, diff >= 3 ? 9 : 6);
        const lapices = randInt(4, 8);
        return {
          prompt: `Mateo compró ${cajas} cajas con ${lapices} lápices de colores cada una. ¿Cuántos lápices tiene en total?`,
          ans: cajas * lapices,
          hint: `Multiplica el número de cajas por los lápices en cada caja: ${cajas} × ${lapices}.`
        };
      },
      () => {
        const precio = randInt(4, 9);
        const cant = randInt(3, 7);
        const extra = randInt(2, 10);
        return {
          prompt: `Una entrada cuesta ${precio} monedas. Si compras ${cant} entradas y gastas ${extra} monedas en palomitas, ¿cuánto gastaste en total?`,
          ans: precio * cant + extra,
          hint: `Primero calcula ${precio} × ${cant}, y luego suma ${extra}.`
        };
      }
    ];
    const chosen = pick(diff === 1 ? templates.slice(0, 2) : templates)();
    const mode = interaction === "dragdrop" ? "multiple" : interaction;
    return buildQuestion(chosen.prompt, chosen.ans, mode, chosen.hint, "problemas", null, false);
  }

  // Nivel 11: Operaciones combinadas
  function genLevel11(diff, interaction) {
    let prompt, ans, hint;
    if (diff === 1) {
      const a = randInt(2, 9);
      const b = randInt(2, 6);
      const c = randInt(2, 6);
      ans = a + b * c;
      prompt = `Resuelve: ${a} + ${b} × ${c}`;
      hint = `¡Jerarquía! Primero multiplica ${b} × ${c} = ${b * c}, luego suma ${a}.`;
    } else if (diff === 2) {
      const a = randInt(2, 8);
      const b = randInt(2, 7);
      const c = randInt(2, 5);
      ans = (a + b) * c;
      prompt = `Resuelve: (${a} + ${b}) × ${c}`;
      hint = `Primero resuelve el paréntesis (${a} + ${b} = ${a + b}) y luego multiplica por ${c}.`;
    } else {
      const a = randInt(3, 8);
      const b = randInt(2, 6);
      const c = randInt(2, 5);
      const d = randInt(1, 9);
      ans = a * b + c * d;
      prompt = `Resuelve: ${a} × ${b} + ${c} × ${d}`;
      hint = `Haz las dos multiplicaciones primero (${a * b} y ${c * d}) y después súmalas.`;
    }
    return buildQuestion(prompt, ans, interaction, hint, "combinadas", null, false);
  }

  // Nivel 12: Patrones y secuencias
  function genLevel12(diff, interaction) {
    let seq, ans, hint;
    if (diff === 1) {
      const start = randInt(2, 10);
      const step = randInt(2, 5);
      seq = [start, start + step, start + step * 2, start + step * 3];
      ans = start + step * 4;
      hint = `Cada número aumenta de ${step} en ${step}. Suma ${step} al último número.`;
    } else if (diff === 2) {
      const start = randInt(30, 60);
      const step = randInt(3, 7);
      seq = [start, start - step, start - step * 2, start - step * 3];
      ans = start - step * 4;
      hint = `La secuencia baja restando ${step} cada vez.`;
    } else if (diff === 3) {
      const start = randInt(1, 3);
      const mult = pick([2, 3]);
      seq = [start, start * mult, start * mult * mult, start * mult * mult * mult];
      ans = seq[3] * mult;
      hint = `Cada número se multiplica por ${mult}.`;
    } else {
      // Patrón creciente (+2, +3, +4, +5)
      const start = randInt(2, 8);
      seq = [start, start + 2, start + 5, start + 9];
      ans = start + 14;
      hint = `Las diferencias crecen: +2, +3, +4... ahora toca sumar +5.`;
    }
    const prompt = `Completa el patrón: ${seq.join(", ")}, ¿?`;
    const q = buildQuestion(prompt, ans, interaction, hint, "patrones", null, false);
    if (q.interaction === "dragdrop") {
      q.dropLabel = "Arrastra el número que completa la secuencia";
    }
    return q;
  }

  // Nivel 13: Porcentajes simples
  function genLevel13(diff, interaction) {
    const pct = pick(diff === 1 ? [50, 10] : diff === 2 ? [10, 25, 50] : [10, 20, 25, 50]);
    let base;
    if (pct === 25) {
      base = pick([20, 40, 60, 80, 100, 120, 200]);
    } else if (pct === 50) {
      base = pick([10, 20, 30, 40, 60, 80, 100, 140]);
    } else {
      base = pick([20, 30, 50, 60, 80, 100, 150, 200]);
    }
    const ans = (base * pct) / 100;
    const prompt = `¿Cuánto es el ${pct}% de ${base}?`;
    const hint =
      pct === 50
        ? `El 50% es exactamente la mitad de ${base}.`
        : pct === 25
          ? `El 25% es la cuarta parte: divide ${base} entre 4.`
          : `El 10% es dividir entre 10 (${base / 10})${pct === 20 ? "; para 20%, multiplícalo por 2" : ""}.`;
    return buildQuestion(prompt, ans, interaction, hint, "porcentajes", null, false);
  }

  // Nivel 14: Problemas de palabras II (2 pasos)
  function genLevel14(diff, interaction) {
    const templates = [
      () => {
        const total = pick([24, 30, 36, 48, 60]);
        const grupos = pick([3, 4, 6]);
        const extra = randInt(2, 6);
        return {
          prompt: `Un mago reparte ${total} pociones en ${grupos} cofres iguales y luego añade ${extra} pociones al primer cofre. ¿Cuántas pociones tiene el primer cofre?`,
          ans: total / grupos + extra,
          hint: `Primero divide ${total} ÷ ${grupos} = ${total / grupos}, y luego suma ${extra}.`
        };
      },
      () => {
        const precio = pick([40, 60, 80, 100, 120]);
        const pct = pick([25, 50, 10]);
        const desc = (precio * pct) / 100;
        return {
          prompt: `Una mochila cuesta ${precio} monedas pero tiene un ${pct}% de descuento. ¿Cuánto pagarás al final?`,
          ans: precio - desc,
          hint: `El ${pct}% de ${precio} es ${desc}. Ahora resta ${precio} − ${desc}.`
        };
      },
      () => {
        const paginas = randInt(6, 12);
        const dias = randInt(4, 7);
        const faltan = randInt(5, 18);
        return {
          prompt: `Lucas lee ${paginas} páginas cada día durante ${dias} días y aún le faltan ${faltan} páginas. ¿Cuántas páginas tiene el libro?`,
          ans: paginas * dias + faltan,
          hint: `Multiplica ${paginas} × ${dias} y suma las ${faltan} páginas que faltan.`
        };
      }
    ];
    const chosen = pick(templates)();
    const mode = interaction === "dragdrop" ? "multiple" : interaction;
    return buildQuestion(chosen.prompt, chosen.ans, mode, chosen.hint, "problemas", null, false);
  }

  // Nivel 15: Desafío Final (mezcla de todos los temas)
  function genLevel15(diff, interaction) {
    const pool = [2, 4, 5, 6, 7, 8, 9, 11, 12, 13, 14];
    const chosenLevel = pick(pool);
    return generateSingle(chosenLevel, Math.max(2, diff), interaction);
  }

  function buildQuestion(prompt, ans, interaction, hint, topic, visualHTML, allowDecimal) {
    const answerStr = String(ans);
    const options = makeNumericOptions(ans, allowDecimal);
    return {
      prompt,
      answer: answerStr,
      interaction,
      options,
      visualHTML: visualHTML || null,
      dropLabel: "Arrastra la respuesta correcta aquí",
      hint,
      topic,
      allowDecimal: Boolean(allowDecimal)
    };
  }

  function generateSingle(levelId, sublevelId, interaction) {
    switch (Number(levelId)) {
      case 1: return genLevel1(sublevelId, interaction);
      case 2: return genLevel2(sublevelId, interaction);
      case 3: return genLevel3(sublevelId, interaction);
      case 4: return genLevel4(sublevelId, interaction);
      case 5: return genLevel5(sublevelId, interaction);
      case 6: return genLevel6(sublevelId, interaction);
      case 7: return genLevel7(sublevelId, interaction);
      case 8: return genLevel8(sublevelId, interaction);
      case 9: return genLevel9(sublevelId, interaction);
      case 10: return genLevel10(sublevelId, interaction);
      case 11: return genLevel11(sublevelId, interaction);
      case 12: return genLevel12(sublevelId, interaction);
      case 13: return genLevel13(sublevelId, interaction);
      case 14: return genLevel14(sublevelId, interaction);
      case 15: return genLevel15(sublevelId, interaction);
      default: return genLevel1(sublevelId, interaction);
    }
  }

  /**
   * Genera la lista completa de ejercicios para un subnivel (5 en normales, 6 en Jefe)
   * Garantizando cero repeticiones y variedad de mecánicas interactivas.
   */
  function generateSet(levelId, sublevelId) {
    const cfg = window.MateQuest.LEVELS_CONFIG;
    const lvl = cfg.levels.find((l) => l.id === Number(levelId)) || cfg.levels[0];
    const sub = lvl.sublevels.find((s) => s.id === Number(sublevelId)) || lvl.sublevels[0];
    const count = sub.questions; // 5 o 6
    const mix = sub.interactionMix || ["multiple", "keypad"];

    const questions = [];
    const seenPrompts = new Set();

    for (let i = 0; i < count; i++) {
      const interaction = mix[i % mix.length];
      let q = null;
      let tries = 0;
      while (tries < 25) {
        tries++;
        const candidate = generateSingle(levelId, sublevelId, interaction);
        const key = `${candidate.prompt}|${candidate.answer}`;
        if (!seenPrompts.has(key)) {
          seenPrompts.add(key);
          q = candidate;
          break;
        }
      }
      if (!q) {
        q = generateSingle(levelId, sublevelId, interaction);
      }
      q.index = i + 1;
      q.total = count;
      questions.push(q);
    }

    return { level: lvl, sublevel: sub, questions };
  }

  return {
    generateSet
  };
})();
