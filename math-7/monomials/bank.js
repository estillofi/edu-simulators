// Банк тренажёра «Одночлены» (алгебра 7, модуль 5.4). 12 заданий в одном порядке у всех —
// чтобы учитель сравнивал задания между учениками. Ловушки — по ошибкам из тетрадей 7А (Т. В.).
// Разбор ответа — свой: одночлен в стандартном виде (одно число впереди, каждая буква один раз).
(function (root) {
  "use strict";
  const SUP = { "⁰": "0", "¹": "1", "²": "2", "³": "3", "⁴": "4", "⁵": "5", "⁶": "6", "⁷": "7", "⁸": "8", "⁹": "9" };
  const LOOK = { "а": "a", "б": "b", "в": "b", "с": "c", "х": "x", "у": "y", "т": "m", "м": "m", "п": "n", "н": "n", "к": "k", "р": "p", "о": "o", "е": "e" };
  const TITLE = { choose: "Одночлен или нет", standard: "Стандартный вид", degree: "Коэффициент и степень", multiply: "Умножение одночленов", power: "Возведение в степень" };

  // Ошибки и их ID (local — нет в таблице методиста; знак — по тетрадям 7А, BOARD п. 425)
  const CODES = {
    sign_as_separator: "Минус — разделитель, а не часть множителя (local)",
    sign_lost_reorder: "При перестановке множителей потерян знак (local)",
    even_power_sign: "Чётная степень отрицательного числа — со знаком «−» (local)",
    coef_added: "Коэффициенты сложены, а не перемножены (local)",
    exp_multiplied: "Показатели перемножены, а не сложены (local)",
    exp_added_in_power: "При возведении в степень показатели сложены (local)",
    coef_not_powered: "В степень возведена только буквенная часть (local)",
    invisible_one: "Забыта невидимая единица (показатель или коэффициент 1) (local)",
    degree_one_letter: "Степень одночлена — показатель одной буквы (local)",
    number_not_monomial: "Число не считается одночленом (local)",
    minus_not_monomial: "Одночлен с минусом не считается одночленом (local)",
    division_is_monomial: "Деление на букву принято за одночлен (local)",
    sum_is_monomial: "Сумма принята за одночлен (local)",
    not_standard: "Ответ верный по значению, но не в стандартном виде (local)",
  };

  function norm(s) {
    let t = String(s).trim().toLowerCase().replace(/^=\s*/, "").replace(/[−–—]/g, "-").replace(/[·⋅•×∙*]/g, "·").replace(/\s+/g, "");
    t = t.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, (m) => "^" + [...m].map((c) => SUP[c]).join(""));
    t = [...t].map((c) => LOOK[c] || c).join("").replace(/,/g, ".");
    return t;
  }
  // → { ok, coef, exps, standard } ; coef — число
  function parseMono(src) {
    const t = norm(src);
    if (!t) return { ok: false };
    let i = /^[+-]/.test(t) ? 1 : 0;
    let coef = t[0] === "-" ? -1 : 1;
    let standard = true, factors = 0;
    const exps = {};
    while (i < t.length) {
      const explicit = t[i] === "·";
      if (explicit && factors === 0) return { ok: false };
      if (explicit) i++;
      const m = t.slice(i).match(/^(\d+(?:\.\d+)?)(?:\^(\d+))?/);
      if (m) {
        coef *= Number(m[1]) ** (m[2] ? Number(m[2]) : 1);
        if (factors > 0 || m[2]) standard = false;
        i += m[0].length;
        factors++;
        continue;
      }
      const l = t.slice(i).match(/^([a-z])(?:\^(\d+))?/);
      if (!l) return { ok: false };
      const [, letter, power] = l;
      const exponent = power === undefined ? 1 : Number(power);
      if (!Number.isSafeInteger(exponent)) return { ok: false };
      if (letter in exps || exponent === 0) standard = false;
      exps[letter] = (exps[letter] || 0) + exponent;
      i += l[0].length;
      factors++;
    }
    if (!factors || !Number.isFinite(coef)) return { ok: false };
    coef = +coef.toFixed(9);
    for (const k in exps) if (!exps[k]) delete exps[k];
    return { ok: true, coef, exps, standard };
  }
  const same = (a, b) => a.ok && b.ok && Math.abs(a.coef - b.coef) < 1e-9 && Object.keys(a.exps).length === Object.keys(b.exps).length && Object.keys(a.exps).every((k) => a.exps[k] === b.exps[k]);
  const parseNum = (s) => { const c = norm(s); return /^[+-]?\d+(\.\d+)?$/.test(c) ? Number(c) : NaN; };

  const M = (s) => s; // запись для показа: a^2 → a², * → ·
  const H = {
    choose: ["Одночлен — это произведение чисел и букв (их степеней). Есть ли в записи «+», «−» между частями или деление на букву?", "Число и одна буква со степенью — тоже одночлены. Минус впереди — часть множителя."],
    standard: ["Сначала перемножь числа, потом собери одинаковые буквы.", "Знак — часть числа: −2 · 3 = −6. Одинаковые буквы: a · a = a², показатели складываем."],
    degree: ["Коэффициент — число впереди, вместе со знаком. Если числа не видно — оно 1 или −1.", "Степень одночлена — сумма показателей всех букв; у буквы без показателя он равен 1."],
    multiply: ["Перемножь коэффициенты (со знаками), потом буквы по отдельности.", "aᵐ · aⁿ = aᵐ⁺ⁿ. Минус на минус — плюс, минус на плюс — минус."],
    power: ["В степень возводится каждый множитель: и число, и каждая буква.", "(aᵐ)ⁿ = aᵐⁿ — показатели перемножаем. Отрицательное число в чётной степени — положительное."],
  };

  const TASKS = [
    { id: "m01", skill: "choose", ask: "Отметь все одночлены.", options: ["3ab", "a + b", "−x²", "5"], correct: ["3ab", "−x²", "5"],
      hint3: "a + b — сумма, это не одночлен. 5 и −x² — одночлены.",
      traps: [{ miss: "5", code: "number_not_monomial" }, { miss: "−x²", code: "minus_not_monomial" }, { extra: "a + b", code: "sum_is_monomial" }] },
    { id: "m02", skill: "choose", ask: "Отметь все одночлены.", options: ["2/x", "−7", "½a²b", "x − y"], correct: ["−7", "½a²b"],
      hint3: "2/x — деление на букву, не одночлен. ½a²b — число ½ умножено на буквы, это одночлен.",
      traps: [{ extra: "2/x", code: "division_is_monomial" }, { extra: "x − y", code: "sum_is_monomial" }, { miss: "−7", code: "number_not_monomial" }] },
    { id: "m03", skill: "standard", ask: "Запиши одночлен в стандартном виде.", expr: "4a · 3b", answer: "12ab",
      hint3: "4 · 3 = 12, буквы a и b разные: 12ab.",
      traps: [{ a: "7ab", code: "coef_added" }] },
    { id: "m04", skill: "standard", ask: "Запиши одночлен в стандартном виде.", expr: "−2a · 3b · a", answer: "-6a^2b",
      hint3: "−2 · 3 = −6; a · a = a². Ответ: −6a²b.",
      traps: [{ a: "6a^2b", code: "sign_lost_reorder" }, { a: "-6ab", code: "invisible_one" }, { a: "-6a2b", code: "invisible_one" }, { a: "1a^2b", code: "coef_added" }] },
    { id: "m05", skill: "standard", ask: "Запиши одночлен в стандартном виде.", expr: "3x² · y · (−2x)", answer: "-6x^3y",
      hint3: "3 · (−2) = −6; x² · x = x³. Ответ: −6x³y.",
      traps: [{ a: "6x^3y", code: "sign_lost_reorder" }, { a: "-6x^2y", code: "invisible_one" }, { a: "x^3y", code: "coef_added" }] },
    { id: "m06", skill: "degree", kind: "pair", ask: "Найди коэффициент и степень одночлена.", expr: "−x³y", coef: -1, degree: 4,
      hint3: "Перед x стоит −1, просто единицу не пишут. Степень: 3 + 1 = 4.",
      trapsCoef: [{ v: 1, code: "sign_as_separator" }, { v: 0, code: "invisible_one" }], trapsDeg: [{ v: 3, code: "degree_one_letter" }] },
    { id: "m07", skill: "degree", kind: "pair", ask: "Найди коэффициент и степень одночлена.", expr: "7a²b³", coef: 7, degree: 5,
      hint3: "Коэффициент 7. Степень: 2 + 3 = 5.",
      trapsCoef: [], trapsDeg: [{ v: 6, code: "exp_multiplied" }, { v: 3, code: "degree_one_letter" }] },
    { id: "m08", skill: "multiply", ask: "Выполни умножение. Ответ — в стандартном виде.", expr: "(−3a²b) · (2ab³)", answer: "-6a^3b^4",
      hint3: "−3 · 2 = −6; a² · a = a³; b · b³ = b⁴.",
      traps: [{ a: "6a^3b^4", code: "sign_lost_reorder" }, { a: "-6a^2b^3", code: "invisible_one" }, { a: "-1a^3b^4", code: "coef_added" }, { a: "-6a^3b^3", code: "invisible_one" }] },
    { id: "m09", skill: "multiply", ask: "Выполни умножение. Ответ — в стандартном виде.", expr: "(5xy) · (−2x²)", answer: "-10x^3y",
      hint3: "5 · (−2) = −10; x · x² = x³.",
      traps: [{ a: "10x^3y", code: "sign_lost_reorder" }, { a: "3x^3y", code: "coef_added" }, { a: "-10x^2y", code: "exp_multiplied" }] },
    { id: "m10", skill: "multiply", ask: "Выполни умножение. Ответ — в стандартном виде.", expr: "(−a³) · (−4ab²)", answer: "4a^4b^2",
      hint3: "Перед a³ стоит −1: (−1) · (−4) = 4; a³ · a = a⁴.",
      traps: [{ a: "-4a^4b^2", code: "sign_as_separator" }, { a: "4a^3b^2", code: "invisible_one" }, { a: "-4a^3b^2", code: "sign_as_separator" }] },
    { id: "m11", skill: "power", ask: "Возведи в степень. Ответ — в стандартном виде.", expr: "(−2a³)²", answer: "4a^6",
      hint3: "(−2)² = 4 — плюс; (a³)² = a⁶.",
      traps: [{ a: "-4a^6", code: "even_power_sign" }, { a: "4a^5", code: "exp_added_in_power" }, { a: "-2a^6", code: "coef_not_powered" }, { a: "2a^6", code: "coef_not_powered" }, { a: "-4a^5", code: "even_power_sign" }] },
    { id: "m12", skill: "power", ask: "Возведи в степень. Ответ — в стандартном виде.", expr: "(−3x²y)³", answer: "-27x^6y^3",
      hint3: "(−3)³ = −27 — нечётная степень, минус остаётся; (x²)³ = x⁶; y³.",
      traps: [{ a: "27x^6y^3", code: "sign_lost_reorder" }, { a: "-9x^6y^3", code: "coef_added" }, { a: "-27x^5y^3", code: "exp_added_in_power" }, { a: "-3x^6y^3", code: "coef_not_powered" }, { a: "-27x^5y^4", code: "exp_added_in_power" }] },
  ];
  const MSG = {
    sign_as_separator: "Посмотри на минус: он — часть числа. −x³y = (−1) · x³y.",
    sign_lost_reorder: "Проверь знак: минус никуда не исчезает, когда множители меняются местами.",
    even_power_sign: "Отрицательное число в чётной степени: (−2)² = (−2) · (−2) = 4.",
    coef_added: "Числа нужно перемножить, а не сложить.",
    exp_multiplied: "При умножении степеней с одинаковым основанием показатели складывают.",
    exp_added_in_power: "При возведении степени в степень показатели перемножают: (a³)² = a⁶.",
    coef_not_powered: "В степень возводится и число тоже.",
    invisible_one: "У буквы без показателя он равен 1 — его тоже учитывают.",
    degree_one_letter: "Степень одночлена — сумма показателей всех букв.",
    number_not_monomial: "Число — тоже одночлен.",
    minus_not_monomial: "Минус впереди — часть множителя, это всё ещё одночлен.",
    division_is_monomial: "Деление на букву — это не одночлен.",
    sum_is_monomial: "Сумма или разность — это не одночлен.",
    not_standard: "Значение верное, но запиши в стандартном виде: одно число впереди, каждая буква один раз.",
  };

  function check(task, raw) {
    if (task.skill === "choose") {
      const sel = new Set(raw);
      if (!sel.size) return { state: "format", msg: "Отметь хотя бы одно выражение." };
      const ok = task.correct.length === sel.size && task.correct.every((x) => sel.has(x));
      if (ok) return { state: "ok" };
      const trap = task.traps.find((t) => t.extra && sel.has(t.extra)) || task.traps.find((t) => t.miss && !sel.has(t.miss));
      if (trap) return { state: "miss", code: trap.code, msg: MSG[trap.code] };
      return { state: "miss", code: null, msg: "Проверь каждое выражение: это произведение чисел и букв?" };
    }
    if (task.kind === "pair") {
      const c = parseNum(raw[0]), d = parseNum(raw[1]);
      if (!Number.isFinite(c) || !Number.isFinite(d)) return { state: "format", msg: "Запиши два числа: коэффициент и степень." };
      if (c === task.coef && d === task.degree) return { state: "ok" };
      if (c !== task.coef) { for (const t of task.trapsCoef) if (c === t.v) return { state: "miss", code: t.code, msg: MSG[t.code], part: "coef" }; return { state: "miss", code: null, msg: "Коэффициент не тот. Это число впереди, вместе со знаком.", part: "coef" }; }
      for (const t of task.trapsDeg) if (d === t.v) return { state: "miss", code: t.code, msg: MSG[t.code], part: "deg" };
      return { state: "miss", code: null, msg: "Степень не та: сложи показатели всех букв.", part: "deg" };
    }
    const p = parseMono(raw);
    if (!p.ok) return { state: "format", msg: "Запиши одночлен как в тетради: −6a²b или -6a^2b. Буквы — латинские или русские а, х, у." };
    const right = parseMono(task.answer);
    if (same(p, right)) return p.standard ? { state: "ok" } : { state: "miss", code: "not_standard", msg: MSG.not_standard };
    for (const t of task.traps) if (same(p, parseMono(t.a))) return { state: "miss", code: t.code, msg: MSG[t.code] };
    return { state: "miss", code: null, msg: "Пока не так. Раздели работу: сначала знак и число, потом каждая буква." };
  }
  const api = { TASKS, TITLE, CODES, H, check, parseMono, same, norm };
  if (typeof module !== "undefined") module.exports = api; else root.MonoBank = api;
})(typeof window !== "undefined" ? window : globalThis);
