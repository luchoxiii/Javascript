/**
 * js/mathGenerator.js
 * Motor de generación automática de ejercicios matemáticos con dificultad progresiva,
 * pistas inteligentes y 4 opciones únicas por ejercicio.
 */
window.MathPharaoh = window.MathPharaoh || {};

(function (MP) {
  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function shuffle(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function buildOptions(correct, spread = 8, allowNegative = false) {
    const set = new Set([correct]);
    const offsets = [-spread, -Math.max(2, Math.floor(spread / 2)), -3, -2, -1, 1, 2, 3, Math.max(2, Math.floor(spread / 2)), spread, 10, -10];
    let guard = 0;

    while (set.size < 4 && guard < 100) {
      guard++;
      let candidate;
      if (guard < 25) {
        const delta = offsets[randInt(0, offsets.length - 1)];
        candidate = correct + delta;
      } else {
        candidate = correct + randInt(-spread * 2, spread * 2);
      }
      if (!allowNegative && candidate < 0) continue;
      if (candidate !== correct) {
        set.add(candidate);
      }
    }

    let fallback = 1;
    while (set.size < 4) {
      const cand = correct + fallback++;
      if (!set.has(cand)) set.add(cand);
    }

    return shuffle(Array.from(set));
  }

  class MathGenerator {
    generate(worldId, levelNum, forcedType = null) {
      const difficulty = (worldId - 1) * 3 + levelNum; // 1 .. 15
      const type = forcedType || this.pickTypeForWorld(worldId, levelNum);

      switch (type) {
        case 'addition':
          return this.genAddition(difficulty);
        case 'subtraction':
          return this.genSubtraction(difficulty);
        case 'multiplication':
          return this.genMultiplication(difficulty);
        case 'division':
          return this.genDivision(difficulty);
        case 'combined':
          return this.genCombined(difficulty);
        case 'logic':
          return this.genLogic(difficulty);
        default:
          return this.genAddition(difficulty);
      }
    }

    pickTypeForWorld(worldId, levelNum) {
      switch (worldId) {
        case 1: // Desierto de las Matemáticas
          return levelNum === 1 ? 'addition' : (Math.random() < 0.55 ? 'addition' : 'subtraction');
        case 2: // Templo de las Sumas
          return levelNum === 3 && Math.random() < 0.35 ? 'logic' : (Math.random() < 0.65 ? 'addition' : 'subtraction');
        case 3: // Pirámide de las Multiplicaciones
          return levelNum === 3 && Math.random() < 0.3 ? 'combined' : 'multiplication';
        case 4: // Catacumbas de las Divisiones
          return levelNum === 3 && Math.random() < 0.3 ? 'combined' : 'division';
        case 5: // Cámara Secreta del Faraón
        default: {
          const pool = ['combined', 'logic', 'multiplication', 'division'];
          return pool[randInt(0, pool.length - 1)];
        }
      }
    }

    genAddition(difficulty) {
      let a, b;
      if (difficulty <= 2) {
        a = randInt(3, 15);
        b = randInt(2, 12);
      } else if (difficulty <= 5) {
        a = randInt(12, 48);
        b = randInt(9, 39);
      } else {
        a = randInt(25, 95);
        b = randInt(18, 85);
      }
      const answer = a + b;
      const tensA = Math.floor(a / 10) * 10;
      const tensB = Math.floor(b / 10) * 10;
      const hint = a >= 10 && b >= 10
        ? `Descompón en decenas y unidades: (${tensA} + ${tensB}) + (${a - tensA} + ${b - tensB}).`
        : `Cuenta desde ${Math.max(a, b)} sumando ${Math.min(a, b)} unidades.`;

      return {
        type: 'addition',
        typeLabel: 'Suma',
        question: `${a} + ${b} = ?`,
        answer,
        options: buildOptions(answer, Math.max(5, Math.floor(answer * 0.2))),
        hint,
        points: 100 + difficulty * 10
      };
    }

    genSubtraction(difficulty) {
      let a, b;
      if (difficulty <= 3) {
        a = randInt(10, 25);
        b = randInt(3, a - 1);
      } else if (difficulty <= 6) {
        a = randInt(28, 75);
        b = randInt(11, a - 5);
      } else {
        a = randInt(45, 130);
        b = randInt(17, a - 10);
      }
      const answer = a - b;
      const hint = `Piensa cuánto le falta a ${b} para llegar a ${a}, o resta primero las decenas.`;

      return {
        type: 'subtraction',
        typeLabel: 'Resta',
        question: `${a} − ${b} = ?`,
        answer,
        options: buildOptions(answer, Math.max(5, Math.floor(a * 0.18))),
        hint,
        points: 110 + difficulty * 10
      };
    }

    genMultiplication(difficulty) {
      let a, b;
      if (difficulty <= 7) {
        a = randInt(2, 7);
        b = randInt(2, 9);
      } else if (difficulty <= 9) {
        a = randInt(4, 11);
        b = randInt(3, 12);
      } else {
        a = randInt(6, 14);
        b = randInt(4, 12);
      }
      const answer = a * b;
      const hint = `Multiplicar ${a} × ${b} es sumar ${a} un total de ${b} veces (o ${a} × ${b - 1} + ${a}).`;

      return {
        type: 'multiplication',
        typeLabel: 'Multiplicación',
        question: `${a} × ${b} = ?`,
        answer,
        options: buildOptions(answer, Math.max(6, a * 2)),
        hint,
        points: 130 + difficulty * 12
      };
    }

    genDivision(difficulty) {
      // Garantizamos siempre resultados ENTEROS exactos
      let divisor, quotient;
      if (difficulty <= 10) {
        divisor = randInt(2, 6);
        quotient = randInt(2, 9);
      } else if (difficulty <= 12) {
        divisor = randInt(3, 9);
        quotient = randInt(3, 12);
      } else {
        divisor = randInt(4, 12);
        quotient = randInt(4, 14);
      }
      const dividend = divisor * quotient;
      const hint = `Busca qué número multiplicado por ${divisor} da exactamente ${dividend}.`;

      return {
        type: 'division',
        typeLabel: 'División Exacta',
        question: `${dividend} ÷ ${divisor} = ?`,
        answer: quotient,
        options: buildOptions(quotient, Math.max(4, Math.ceil(quotient * 0.4))),
        hint,
        points: 140 + difficulty * 12
      };
    }

    genCombined(difficulty) {
      const variant = randInt(1, 3);
      let question, answer, hint;

      if (variant === 1) {
        const a = randInt(2, 8);
        const b = randInt(2, 9);
        const c = randInt(3, 15);
        answer = a * b + c;
        question = `(${a} × ${b}) + ${c} = ?`;
        hint = `Resuelve primero la multiplicación: ${a} × ${b} = ${a * b}, y luego suma ${c}.`;
      } else if (variant === 2) {
        const a = randInt(3, 9);
        const b = randInt(3, 9);
        const c = randInt(2, a * b - 2);
        answer = a * b - c;
        question = `(${a} × ${b}) − ${c} = ?`;
        hint = `Primero calcula ${a} × ${b} = ${a * b}, luego resta ${c}.`;
      } else {
        const divisor = randInt(2, 6);
        const quotient = randInt(3, 10);
        const total = divisor * quotient;
        const part1 = randInt(2, total - 2);
        const part2 = total - part1;
        answer = quotient;
        question = `(${part1} + ${part2}) ÷ ${divisor} = ?`;
        hint = `Primero suma el paréntesis: ${part1} + ${part2} = ${total}, luego divide entre ${divisor}.`;
      }

      return {
        type: 'combined',
        typeLabel: 'Operación Combinada',
        question,
        answer,
        options: buildOptions(answer, 8),
        hint,
        points: 160 + difficulty * 14
      };
    }

    genLogic(difficulty) {
      const mode = randInt(1, 3);
      let question, answer, hint;

      if (mode === 1) {
        // Secuencia aritmética
        const start = randInt(2, 12);
        const step = randInt(2, difficulty >= 12 ? 9 : 6);
        const seq = [start, start + step, start + step * 2, start + step * 3];
        answer = start + step * 4;
        question = `Sigue la serie: ${seq.join(', ')}, ?`;
        hint = `Observa cuánto aumenta de un número al siguiente: cada paso suma ${step}.`;
      } else if (mode === 2) {
        // Número faltante (ecuación simple)
        const x = randInt(4, 18);
        const add = randInt(5, 22);
        const total = x + add;
        answer = x;
        question = `Encuentra el valor: ? + ${add} = ${total}`;
        hint = `Para hallar la incógnita, resta ${add} al resultado (${total} − ${add}).`;
      } else {
        // Doble / Triple lógico
        const base = randInt(4, 15);
        const mult = randInt(2, 3);
        const extra = randInt(2, 10);
        answer = base * mult + extra;
        const word = mult === 2 ? 'el doble' : 'el triple';
        question = `¿Cuál es ${word} de ${base}, más ${extra}?`;
        hint = `Calcula primero ${base} × ${mult} = ${base * mult}, y luego súmale ${extra}.`;
      }

      return {
        type: 'logic',
        typeLabel: 'Desafío de Lógica',
        question,
        answer,
        options: buildOptions(answer, 7),
        hint,
        points: 170 + difficulty * 14
      };
    }
  }

  MP.MathGenerator = MathGenerator;
})(window.MathPharaoh);
