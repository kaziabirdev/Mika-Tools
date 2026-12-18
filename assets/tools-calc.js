/*
 * Mika Tools — Calculators module (assets/tools-calc.js)
 *
 * Registers 9 tools in category "Calculators" with the core Mika registry
 * and exposes the underlying math as pure functions on Mika.pure.
 * No dependencies. Pure functions never touch the DOM.
 *
 * Date handling: ISO dates (YYYY-MM-DD) are parsed and compared in UTC so
 * results never shift with the viewer's timezone.
 */
(function () {
  'use strict';

  var Mika = null;
  if (typeof window !== 'undefined' && window.Mika) {
    Mika = window.Mika;
  } else if (typeof globalThis !== 'undefined') {
    Mika = globalThis.Mika || (globalThis.Mika = { pure: {}, register: function () {} });
  }
  if (!Mika.pure) Mika.pure = {};
  var pure = Mika.pure;

  /* ------------------------------------------------------------------ */
  /* Validation helpers                                                  */
  /* ------------------------------------------------------------------ */

  function fail(message) {
    throw new Error(message);
  }

  function toNumber(value, name) {
    if (value === null || value === undefined || typeof value === 'boolean' ||
        (typeof value === 'string' && value.trim() === '')) {
      fail(name + ' must be a valid number.');
    }
    var n = Number(value);
    if (!isFinite(n)) fail(name + ' must be a valid number.');
    return n;
  }

  function requirePositive(n, name) {
    if (n <= 0) fail(name + ' must be greater than zero.');
    return n;
  }

  function requireNonNegative(n, name) {
    if (n < 0) fail(name + ' cannot be negative.');
    return n;
  }

  /* ------------------------------------------------------------------ */
  /* UTC-safe ISO date helpers                                           */
  /* ------------------------------------------------------------------ */

  var DAY_MS = 86400000;
  var WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

  function pad2(n) { return (n < 10 ? '0' : '') + n; }

  function daysInMonth(year, month) {
    // month is 1-12; day 0 of the following month index = last day of `month`.
    return new Date(Date.UTC(year, month, 0)).getUTCDate();
  }

  function parseISODate(value, name) {
    name = name || 'Date';
    if (value instanceof Date) {
      if (isNaN(value.getTime())) fail(name + ' is not a valid date.');
      value = value.getUTCFullYear() + '-' + pad2(value.getUTCMonth() + 1) + '-' + pad2(value.getUTCDate());
    }
    if (typeof value !== 'string') fail(name + ' must be a date in YYYY-MM-DD format.');
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
    if (!m) fail(name + ' must be a date in YYYY-MM-DD format.');
    var year = Number(m[1]), month = Number(m[2]), day = Number(m[3]);
    if (month < 1 || month > 12 || day < 1 || day > daysInMonth(year, month)) {
      fail(name + ' is not a real calendar date.');
    }
    return { year: year, month: month, day: day, time: Date.UTC(year, month - 1, day) };
  }

  function formatISODate(time) {
    var d = new Date(time);
    return d.getUTCFullYear() + '-' + pad2(d.getUTCMonth() + 1) + '-' + pad2(d.getUTCDate());
  }

  function todayLocalISO() {
    var d = new Date();
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  }

  function dayOfWeek(isoDate) {
    var p = parseISODate(isoDate, 'Date');
    return WEEKDAYS[new Date(p.time).getUTCDay()];
  }

  /* ------------------------------------------------------------------ */
  /* Pure: age                                                           */
  /* ------------------------------------------------------------------ */

  /**
   * Exact age from date of birth.
   * ageFromDob('2000-01-15', '2026-12-18')
   *   -> { years, months, days, totalDays, totalWeeks, weekRemainderDays,
   *        totalMonths, dayOfWeek, dayOfWeekIndex, nextBirthday,
   *        daysUntilNextBirthday, turningAge, isBirthdayToday, dob, today }
   * Feb 29 birthdays are observed on Feb 28 in non-leap years for the
   * next-birthday countdown.
   */
  function ageFromDob(dobISO, todayISO) {
    var dob = parseISODate(dobISO, 'Date of birth');
    var today = parseISODate(
      todayISO === undefined || todayISO === null || todayISO === '' ? todayLocalISO() : todayISO,
      'Today\'s date'
    );
    if (dob.time > today.time) fail('Date of birth cannot be in the future.');

    var years = today.year - dob.year;
    var months = today.month - dob.month;
    var days = today.day - dob.day;
    if (days < 0) {
      // Borrow the length of the month before today's month.
      var prevMonth = today.month === 1 ? 12 : today.month - 1;
      var prevYear = today.month === 1 ? today.year - 1 : today.year;
      days += daysInMonth(prevYear, prevMonth);
      months -= 1;
    }
    if (months < 0) {
      years -= 1;
      months += 12;
    }

    var totalDays = Math.round((today.time - dob.time) / DAY_MS);
    var dobWeekdayIndex = new Date(dob.time).getUTCDay();

    function birthdayIn(year) {
      var day = Math.min(dob.day, daysInMonth(year, dob.month));
      return { year: year, time: Date.UTC(year, dob.month - 1, day) };
    }
    var next = birthdayIn(today.year);
    if (next.time < today.time) next = birthdayIn(today.year + 1);
    var daysUntil = Math.round((next.time - today.time) / DAY_MS);

    return {
      years: years,
      months: months,
      days: days,
      totalDays: totalDays,
      totalWeeks: Math.floor(totalDays / 7),
      weekRemainderDays: totalDays % 7,
      totalMonths: years * 12 + months,
      dayOfWeek: WEEKDAYS[dobWeekdayIndex],
      dayOfWeekIndex: dobWeekdayIndex,
      nextBirthday: formatISODate(next.time),
      daysUntilNextBirthday: daysUntil,
      turningAge: next.year - dob.year,
      isBirthdayToday: daysUntil === 0,
      dob: formatISODate(dob.time),
      today: formatISODate(today.time)
    };
  }

  /* ------------------------------------------------------------------ */
  /* Pure: percentage                                                    */
  /* ------------------------------------------------------------------ */

  /**
   * percentage(mode, a, b) -> number
   * Modes (aliases in brackets):
   *   'percentOf'     [of]        a% of b                 -> a/100 * b
   *   'whatPercent'   [isWhat]    a is what % of b        -> a/b * 100
   *   'percentChange' [change]    % change from a to b    -> (b-a)/|a| * 100
   *   'increaseBy'    [increase]  a increased by b%       -> a * (1 + b/100)
   *   'decreaseBy'    [decrease]  a decreased by b%       -> a * (1 - b/100)
   */
  function percentage(mode, a, b) {
    var key = String(mode === undefined || mode === null ? '' : mode)
      .toLowerCase().replace(/[^a-z]/g, '');
    var aliases = {
      percentof: 'percentOf', of: 'percentOf', xpercentofy: 'percentOf',
      whatpercent: 'whatPercent', iswhatpercent: 'whatPercent', iswhat: 'whatPercent',
      percentchange: 'percentChange', change: 'percentChange',
      increaseby: 'increaseBy', increase: 'increaseBy',
      decreaseby: 'decreaseBy', decrease: 'decreaseBy'
    };
    var normalized = aliases[key];
    if (!normalized) {
      fail('Unknown percentage mode "' + mode + '". Use percentOf, whatPercent, ' +
           'percentChange, increaseBy or decreaseBy.');
    }
    var x = toNumber(a, 'First number (A)');
    var y = toNumber(b, 'Second number (B)');
    switch (normalized) {
      case 'percentOf':
        return (x / 100) * y;
      case 'whatPercent':
        if (y === 0) fail('Second number (B) cannot be zero when asking "A is what % of B".');
        return (x / y) * 100;
      case 'percentChange':
        if (x === 0) fail('Starting value (A) cannot be zero for percentage change.');
        return ((y - x) / Math.abs(x)) * 100;
      case 'increaseBy':
        return x * (1 + y / 100);
      case 'decreaseBy':
        return x * (1 - y / 100);
    }
  }

  /* ------------------------------------------------------------------ */
  /* Pure: BMI                                                           */
  /* ------------------------------------------------------------------ */

  /**
   * bmi(weightKg, heightM)
   *   -> { bmi, category, healthyMinKg, healthyMaxKg, healthyRangeKg: [min, max],
   *        weightKg, heightM }
   * WHO adult categories; healthy range uses BMI 18.5-24.9.
   */
  function bmi(weightKg, heightM) {
    var w = requirePositive(toNumber(weightKg, 'Weight'), 'Weight');
    var h = requirePositive(toNumber(heightM, 'Height'), 'Height');
    var value = w / (h * h);
    var category;
    if (value < 18.5) category = 'Underweight';
    else if (value < 25) category = 'Healthy weight';
    else if (value < 30) category = 'Overweight';
    else category = 'Obesity';
    var minKg = 18.5 * h * h;
    var maxKg = 24.9 * h * h;
    return {
      bmi: value,
      category: category,
      healthyMinKg: minKg,
      healthyMaxKg: maxKg,
      healthyRangeKg: [minKg, maxKg],
      weightKg: w,
      heightM: h
    };
  }

  /* ------------------------------------------------------------------ */
  /* Pure: loan EMI + amortization                                       */
  /* ------------------------------------------------------------------ */

  /**
   * emi(principal, annualRatePct, months)
   *   -> { emi, totalInterest, totalPayment, principal, annualRatePct,
   *        months, monthlyRate }
   * Standard reducing-balance formula; values are unrounded (round for display).
   */
  function emi(principal, annualRatePct, months) {
    var p = requirePositive(toNumber(principal, 'Loan amount (principal)'), 'Loan amount (principal)');
    var rate = requireNonNegative(toNumber(annualRatePct, 'Annual interest rate'), 'Annual interest rate');
    var n = toNumber(months, 'Loan tenure (months)');
    if (!Number.isInteger(n) || n <= 0) fail('Loan tenure must be a whole number of months greater than zero.');
    var r = rate / 12 / 100;
    var monthly;
    if (r === 0) {
      monthly = p / n;
    } else {
      var factor = Math.pow(1 + r, n);
      monthly = (p * r * factor) / (factor - 1);
    }
    var totalPayment = monthly * n;
    return {
      emi: monthly,
      totalInterest: totalPayment - p,
      totalPayment: totalPayment,
      principal: p,
      annualRatePct: rate,
      months: n,
      monthlyRate: r
    };
  }

  /**
   * Yearly amortization breakdown for the same inputs as emi().
   * -> [{ year, months, principalPaid, interestPaid, totalPaid, balance }, ...]
   * The final month is adjusted so the closing balance is exactly zero.
   */
  function amortizationYearly(principal, annualRatePct, months) {
    var loan = emi(principal, annualRatePct, months);
    var balance = loan.principal;
    var rows = [];
    for (var month = 1; month <= loan.months; month++) {
      var interest = balance * loan.monthlyRate;
      var principalPaid = loan.emi - interest;
      var payment = loan.emi;
      if (month === loan.months || principalPaid > balance) {
        principalPaid = balance;
        payment = principalPaid + interest;
      }
      balance -= principalPaid;
      if (balance < 0 && balance > -0.005) balance = 0;
      var yearIndex = Math.floor((month - 1) / 12);
      if (!rows[yearIndex]) {
        rows[yearIndex] = {
          year: yearIndex + 1, months: 0,
          principalPaid: 0, interestPaid: 0, totalPaid: 0, balance: balance
        };
      }
      var row = rows[yearIndex];
      row.months += 1;
      row.principalPaid += principalPaid;
      row.interestPaid += interest;
      row.totalPaid += payment;
      row.balance = balance;
    }
    return rows;
  }

  /* ------------------------------------------------------------------ */
  /* Pure: GST / VAT                                                     */
  /* ------------------------------------------------------------------ */

  /**
   * gstVat(amount, ratePct, mode) -> { net, tax, gross, amount, rate, mode }
   * mode 'add'    [exclusive]: amount is net, tax is added on top.
   * mode 'remove' [inclusive]: amount is gross, tax is extracted from it.
   */
  function gstVat(amount, ratePct, mode) {
    var amt = requireNonNegative(toNumber(amount, 'Amount'), 'Amount');
    var rate = requireNonNegative(toNumber(ratePct, 'Tax rate'), 'Tax rate');
    var key = String(mode === undefined || mode === null ? 'add' : mode)
      .toLowerCase().replace(/[^a-z]/g, '');
    var net, tax, gross, normalized;
    if (key === 'add' || key === 'exclusive' || key === 'net') {
      normalized = 'add';
      net = amt;
      tax = (amt * rate) / 100;
      gross = net + tax;
    } else if (key === 'remove' || key === 'inclusive' || key === 'gross' || key === 'extract') {
      normalized = 'remove';
      gross = amt;
      net = gross / (1 + rate / 100);
      tax = gross - net;
    } else {
      fail('Unknown GST/VAT mode "' + mode + '". Use "add" or "remove".');
    }
    return { net: net, tax: tax, gross: gross, amount: amt, rate: rate, mode: normalized };
  }

  /* ------------------------------------------------------------------ */
  /* Pure: discount                                                      */
  /* ------------------------------------------------------------------ */

  /**
   * discount(price, discountPct, extraDiscountPct?, taxPct?)
   * Discounts apply sequentially (extra % applies to the already-discounted
   * price, so 20% + 10% extra = 28% effective, not 30%). Tax is added last.
   *   -> { originalPrice, afterDiscount, afterExtraDiscount, taxAmount,
   *        finalPrice, totalSaved, effectiveDiscountPct, ... }
   * totalSaved is measured before tax (original - afterExtraDiscount).
   */
  function discount(price, discountPct, extraDiscountPct, taxPct) {
    var p = requireNonNegative(toNumber(price, 'Price'), 'Price');
    var d1 = toNumber(discountPct, 'Discount');
    if (d1 < 0 || d1 > 100) fail('Discount must be between 0% and 100%.');
    var d2 = extraDiscountPct === undefined || extraDiscountPct === null || extraDiscountPct === ''
      ? 0 : toNumber(extraDiscountPct, 'Extra discount');
    if (d2 < 0 || d2 > 100) fail('Extra discount must be between 0% and 100%.');
    var taxRate = taxPct === undefined || taxPct === null || taxPct === ''
      ? 0 : requireNonNegative(toNumber(taxPct, 'Tax rate'), 'Tax rate');

    var afterDiscount = p * (1 - d1 / 100);
    var afterExtra = afterDiscount * (1 - d2 / 100);
    var taxAmount = (afterExtra * taxRate) / 100;
    return {
      originalPrice: p,
      discountPct: d1,
      extraDiscountPct: d2,
      taxPct: taxRate,
      afterDiscount: afterDiscount,
      afterExtraDiscount: afterExtra,
      taxAmount: taxAmount,
      finalPrice: afterExtra + taxAmount,
      totalSaved: p - afterExtra,
      effectiveDiscountPct: p === 0 ? 0 : ((p - afterExtra) / p) * 100
    };
  }

  /* ------------------------------------------------------------------ */
  /* Pure: love score (for fun only)                                     */
  /* ------------------------------------------------------------------ */

  /**
   * loveScore(name1, name2) -> integer 0-100.
   * Deterministic FNV-1a hash of the normalized, order-independent name pair,
   * so the same two names always give the same score. Purely for fun.
   */
  function loveScore(name1, name2) {
    function normalize(name, label) {
      if (typeof name !== 'string' || name.trim() === '') fail('Please enter ' + label + '.');
      return name.trim().toLowerCase().replace(/\s+/g, ' ');
    }
    var a = normalize(name1, 'the first name');
    var b = normalize(name2, 'the second name');
    var pair = [a, b].sort();
    var str = pair[0] + '|' + pair[1];
    var hash = 2166136261; // FNV offset basis
    for (var i = 0; i < str.length; i++) {
      hash ^= str.charCodeAt(i);
      hash = Math.imul(hash, 16777619); // FNV prime
    }
    // Avalanche mix so similar names do not cluster on nearby scores.
    hash ^= hash >>> 16;
    hash = Math.imul(hash, 2246822519);
    hash ^= hash >>> 13;
    hash = Math.imul(hash, 3266489917);
    hash ^= hash >>> 16;
    return (hash >>> 0) % 101;
  }

  /* ------------------------------------------------------------------ */
  /* Pure: days between / add days                                       */
  /* ------------------------------------------------------------------ */

  /**
   * daysBetween(startISO, endISO, inclusive?) -> signed number of days.
   * Exclusive (default): same day = 0. Inclusive counts both endpoints
   * (same day = 1); for reversed ranges the sign flips accordingly.
   */
  function daysBetween(startISO, endISO, inclusive) {
    var start = parseISODate(startISO, 'Start date');
    var end = parseISODate(endISO, 'End date');
    var diff = Math.round((end.time - start.time) / DAY_MS);
    if (inclusive) diff += diff >= 0 ? 1 : -1;
    return diff;
  }

  /** addDays(isoDate, days) -> ISO date string; days may be negative. */
  function addDays(isoDate, days) {
    var start = parseISODate(isoDate, 'Start date');
    var n = toNumber(days, 'Number of days');
    if (!Number.isInteger(n)) fail('Number of days must be a whole number.');
    return formatISODate(start.time + n * DAY_MS);
  }

  /* ------------------------------------------------------------------ */
  /* Pure: time durations                                                */
  /* ------------------------------------------------------------------ */

  var TIME_UNITS = {
    s: 1, sec: 1, secs: 1, second: 1, seconds: 1,
    m: 60, min: 60, mins: 60, minute: 60, minutes: 60,
    h: 3600, hr: 3600, hrs: 3600, hour: 3600, hours: 3600,
    d: 86400, day: 86400, days: 86400,
    w: 604800, week: 604800, weeks: 604800
  };

  /**
   * Parse a duration into seconds. Accepts:
   *   number                    -> seconds
   *   { days, hours, minutes, seconds }
   *   "1:30:15" / "1:30"        -> h:mm:ss / h:mm (parts may exceed 59)
   *   "1h 30m 15s" / "2 days"   -> unit notation
   *   "90"                      -> 90 seconds
   * A leading "-" makes the duration negative.
   */
  function parseDuration(value, name) {
    name = name || 'Duration';
    if (typeof value === 'number') {
      if (!isFinite(value)) fail(name + ' must be a valid duration.');
      return value;
    }
    if (value && typeof value === 'object') {
      var total = 0;
      var fields = [['days', 86400], ['hours', 3600], ['minutes', 60], ['seconds', 1]];
      for (var i = 0; i < fields.length; i++) {
        var v = value[fields[i][0]];
        if (v !== undefined && v !== null && v !== '') {
          total += toNumber(v, name + ' (' + fields[i][0] + ')') * fields[i][1];
        }
      }
      return total;
    }
    if (typeof value !== 'string' || value.trim() === '') {
      fail(name + ' must be a duration like 1:30:00 or 1h 30m.');
    }
    var str = value.trim().toLowerCase();
    var sign = 1;
    if (str.charAt(0) === '-') { sign = -1; str = str.slice(1).trim(); }
    else if (str.charAt(0) === '+') { str = str.slice(1).trim(); }

    if (str.indexOf(':') !== -1) {
      var parts = str.split(':');
      if (parts.length > 3) fail(name + ' must be in h:mm:ss format, e.g. 1:30:00.');
      var seconds = 0;
      var multipliers = parts.length === 3 ? [3600, 60, 1] : [3600, 60];
      for (var j = 0; j < parts.length; j++) {
        var part = parts[j].trim();
        if (!/^\d+(\.\d+)?$/.test(part)) {
          fail(name + ' must be in h:mm:ss format, e.g. 1:30:00.');
        }
        seconds += Number(part) * multipliers[j];
      }
      return sign * seconds;
    }

    if (/[a-z]/.test(str)) {
      var rest = str;
      var sum = 0;
      var matched = false;
      var re = /(\d+(?:\.\d+)?)\s*([a-z]+)/g;
      var match;
      while ((match = re.exec(str)) !== null) {
        if (!(match[2] in TIME_UNITS)) {
          fail(name + ' has an unknown unit "' + match[2] + '". Use d, h, m or s.');
        }
        sum += Number(match[1]) * TIME_UNITS[match[2]];
        matched = true;
        rest = rest.replace(match[0], ' ');
      }
      if (!matched || rest.replace(/[\s,]/g, '') !== '') {
        fail(name + ' must be a duration like 1:30:00 or 1h 30m 15s.');
      }
      return sign * sum;
    }

    if (!/^\d+(\.\d+)?$/.test(str)) {
      fail(name + ' must be a duration like 1:30:00 or 1h 30m 15s.');
    }
    return sign * Number(str);
  }

  /** formatDuration(totalSeconds) -> "H:MM:SS" (hours may exceed 24). */
  function formatDuration(totalSeconds) {
    var n = toNumber(totalSeconds, 'Duration (seconds)');
    var sign = n < 0 ? '-' : '';
    var abs = Math.round(Math.abs(n));
    var h = Math.floor(abs / 3600);
    var m = Math.floor((abs % 3600) / 60);
    var s = abs % 60;
    return sign + h + ':' + pad2(m) + ':' + pad2(s);
  }

  function durationObject(totalSeconds) {
    var abs = Math.abs(totalSeconds);
    return {
      totalSeconds: totalSeconds,
      totalMinutes: totalSeconds / 60,
      totalHours: totalSeconds / 3600,
      formatted: formatDuration(totalSeconds),
      sign: totalSeconds < 0 ? -1 : 1,
      days: Math.floor(abs / 86400),
      hours: Math.floor((abs % 86400) / 3600),
      minutes: Math.floor((abs % 3600) / 60),
      seconds: Math.round(abs % 60)
    };
  }

  /** timeAdd(a, b) -> duration object for a + b. Inputs: see parseDuration. */
  function timeAdd(a, b) {
    return durationObject(parseDuration(a, 'First duration') + parseDuration(b, 'Second duration'));
  }

  /** timeSubtract(a, b) -> duration object for a - b (may be negative). */
  function timeSubtract(a, b) {
    return durationObject(parseDuration(a, 'First duration') - parseDuration(b, 'Second duration'));
  }

  /**
   * timeDiff(start, end, options?) -> duration object for end - start.
   * options: true or { crossMidnight: true } adds 24h when end is earlier
   * than start (e.g. 23:00 -> 01:00 = 2:00:00).
   */
  function timeDiff(start, end, options) {
    var diff = parseDuration(end, 'End time') - parseDuration(start, 'Start time');
    var crossMidnight = options === true || !!(options && options.crossMidnight);
    if (crossMidnight && diff < 0) diff += 86400;
    return durationObject(diff);
  }

  /** convertTime(value, fromUnit, toUnit) -> number in the target unit. */
  function convertTime(value, fromUnit, toUnit) {
    var n = toNumber(value, 'Value');
    var from = TIME_UNITS[String(fromUnit || '').toLowerCase()];
    var to = TIME_UNITS[String(toUnit || '').toLowerCase()];
    if (!from) fail('Unknown time unit "' + fromUnit + '". Use seconds, minutes, hours or days.');
    if (!to) fail('Unknown time unit "' + toUnit + '". Use seconds, minutes, hours or days.');
    return (n * from) / to;
  }

  /* ------------------------------------------------------------------ */
  /* Export pure functions                                               */
  /* ------------------------------------------------------------------ */

  pure.ageFromDob = ageFromDob;
  pure.percentage = percentage;
  pure.bmi = bmi;
  pure.emi = emi;
  pure.amortizationYearly = amortizationYearly;
  pure.amortization = amortizationYearly;
  pure.gstVat = gstVat;
  pure.discount = discount;
  pure.loveScore = loveScore;
  pure.daysBetween = daysBetween;
  pure.addDays = addDays;
  pure.dayOfWeek = dayOfWeek;
  pure.parseDuration = parseDuration;
  pure.formatDuration = formatDuration;
  pure.timeAdd = timeAdd;
  pure.timeSubtract = timeSubtract;
  pure.timeDiff = timeDiff;
  pure.convertTime = convertTime;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = pure;
  }

  /* ------------------------------------------------------------------ */
  /* UI helpers (only used inside render; nothing touches DOM at load)   */
  /* ------------------------------------------------------------------ */

  var CURRENCIES = [
    ['$', '$ Dollar'],
    ['\u09F3', '\u09F3 Taka'],
    ['\u20AC', '\u20AC Euro'],
    ['\u00A3', '\u00A3 Pound'],
    ['\u20B9', '\u20B9 Rupee']
  ];

  function cls(name) {
    return { 'class': name };
  }

  function fmtGrouped(n, maxDecimals) {
    return Number(n).toLocaleString('en-US', {
      minimumFractionDigits: 0,
      maximumFractionDigits: maxDecimals === undefined ? 4 : maxDecimals
    });
  }

  function fmtSmart(n) {
    if (!isFinite(n)) return String(n);
    return fmtGrouped(n, Math.abs(n) >= 1000 ? 2 : 4);
  }

  function fmtMoney(symbol, n) {
    var sign = n < 0 ? '-' : '';
    return sign + symbol + Math.abs(n).toLocaleString('en-US', {
      minimumFractionDigits: 2, maximumFractionDigits: 2
    });
  }

  function statGrid(H, pairs) {
    var grid = H.el('div', cls('stat-grid'));
    pairs.forEach(function (pair) {
      var stat;
      if (typeof H.stat === 'function') {
        stat = H.stat(pair[0], pair[1]);
      } else {
        stat = H.el('div', cls('stat'));
        stat.appendChild(H.el('span', cls('stat-label'), pair[0]));
        stat.appendChild(H.el('strong', cls('stat-value'), pair[1]));
      }
      stat.title = pair[1];
      grid.appendChild(stat);
    });
    return grid;
  }

  function makeTable(H, headers, rows) {
    var table = H.el('table', {});
    table.style.width = '100%';
    table.style.borderCollapse = 'collapse';
    table.style.fontSize = '0.92em';
    var thead = H.el('thead', {});
    var headRow = H.el('tr', {});
    headers.forEach(function (header, i) {
      var th = H.el('th', {}, header);
      th.style.textAlign = i === 0 ? 'left' : 'right';
      th.style.padding = '6px 8px';
      th.style.borderBottom = '1px solid rgba(127,127,127,0.35)';
      headRow.appendChild(th);
    });
    thead.appendChild(headRow);
    table.appendChild(thead);
    var tbody = H.el('tbody', {});
    rows.forEach(function (row) {
      var tr = H.el('tr', {});
      row.forEach(function (cell, i) {
        var td = H.el('td', {}, cell);
        td.style.textAlign = i === 0 ? 'left' : 'right';
        td.style.padding = '6px 8px';
        td.style.borderBottom = '1px solid rgba(127,127,127,0.18)';
        tr.appendChild(td);
      });
      tbody.appendChild(tr);
    });
    table.appendChild(tbody);
    var wrap = H.el('div', {});
    wrap.style.overflowX = 'auto';
    wrap.style.maxHeight = '340px';
    wrap.style.overflowY = 'auto';
    wrap.style.marginTop = '10px';
    wrap.appendChild(table);
    return wrap;
  }

  /*
   * Common tool scaffolding: note, controls, toolbar (Calculate + Copy),
   * status line and result box, appended to root in that order.
   */
  function scaffold(H, root, note) {
    if (note) root.appendChild(H.el('p', cls('tool-note'), note));
    var controls = H.el('div', cls('controls'));
    var toolbar = H.el('div', cls('toolbar'));
    var status = H.status();
    var result = H.el('div', cls('result-box'));
    result.style.display = 'none';
    root.appendChild(controls);
    root.appendChild(toolbar);
    root.appendChild(status.el);
    root.appendChild(result);

    var copyText = '';
    var copyBtn = H.button('Copy result', function () {
      if (!copyText) {
        status.set('Nothing to copy yet — calculate first.', 'error');
        return;
      }
      try {
        var copied = H.copyText ? H.copyText(copyText) : null;
        if (copied && typeof copied.then === 'function') {
          copied.then(function (ok) {
            status.set(ok === false ? 'Copy failed in this browser.' : 'Result copied.',
              ok === false ? 'error' : 'ok');
          }, function () {
            status.set('Copy failed in this browser.', 'error');
          });
        } else {
          status.set('Result copied.', 'ok');
        }
      } catch (err) {
        status.set('Copy failed in this browser.', 'error');
      }
    }, 'btn btn-ghost');
    toolbar.appendChild(copyBtn);

    return {
      controls: controls,
      toolbar: toolbar,
      status: status,
      result: result,
      addCalc: function (fn, label) {
        var btn = H.button(label || 'Calculate', fn, 'btn btn-primary');
        toolbar.insertBefore(btn, copyBtn);
        return btn;
      },
      show: function (pairs, summary, extra) {
        result.innerHTML = '';
        result.style.display = '';
        if (pairs && pairs.length) result.appendChild(statGrid(H, pairs));
        if (summary) result.appendChild(H.el('p', cls('note'), summary));
        if (extra) result.appendChild(extra);
        var lines = (pairs || []).map(function (p) { return p[0] + ': ' + p[1]; });
        if (summary) lines.push(summary);
        copyText = lines.join('\n');
        status.set('', '');
      },
      setCopyText: function (text) { copyText = text; },
      error: function (err) {
        result.innerHTML = '';
        result.style.display = 'none';
        copyText = '';
        status.set(err && err.message ? err.message : String(err), 'error');
      },
      prompt: function (message) {
        result.innerHTML = '';
        result.style.display = 'none';
        copyText = '';
        status.set(message, '');
      }
    };
  }

  function grid2(H, parent) {
    var grid = H.el('div', cls('grid2'));
    parent.appendChild(grid);
    return grid;
  }

  function addField(H, parent, label, control, hint) {
    var field = H.field(label, control, hint);
    parent.appendChild(field);
    return field;
  }

  function numberInput(H, value, placeholder, min) {
    var opts = { type: 'number', step: 'any', inputmode: 'decimal' };
    if (value !== undefined && value !== null && value !== '') opts.value = String(value);
    if (placeholder) opts.placeholder = placeholder;
    if (min !== undefined) opts.min = String(min);
    return H.input(opts);
  }

  function textInput(H, value, placeholder) {
    var opts = { type: 'text' };
    if (value) opts.value = value;
    if (placeholder) opts.placeholder = placeholder;
    return H.input(opts);
  }

  function dateInput(H, value) {
    var opts = { type: 'date' };
    if (value) opts.value = value;
    return H.input(opts);
  }

  function timeInput(H, value) {
    var opts = { type: 'time', step: '1' };
    if (value) opts.value = value;
    return H.input(opts);
  }

  function currencyField(H, parent) {
    var select = H.select(CURRENCIES, '$');
    addField(H, parent, 'Currency', select);
    return select;
  }

  function readNumber(input, label, options) {
    options = options || {};
    var raw = String(input.value === undefined || input.value === null ? '' : input.value).trim();
    if (raw === '') {
      if (options.optional) return null;
      fail('Please enter ' + label + '.');
    }
    var n = Number(raw);
    if (!isFinite(n)) fail(label.charAt(0).toUpperCase() + label.slice(1) + ' must be a number.');
    if (options.integer && !Number.isInteger(n)) {
      fail(label.charAt(0).toUpperCase() + label.slice(1) + ' must be a whole number.');
    }
    if (options.min !== undefined && n < options.min) {
      fail(label.charAt(0).toUpperCase() + label.slice(1) + ' must be at least ' + options.min + '.');
    }
    if (options.max !== undefined && n > options.max) {
      fail(label.charAt(0).toUpperCase() + label.slice(1) + ' must be at most ' + options.max + '.');
    }
    if (options.positive && n <= 0) {
      fail(label.charAt(0).toUpperCase() + label.slice(1) + ' must be greater than zero.');
    }
    return n;
  }

  function listen(controls, fn) {
    controls.forEach(function (control) {
      if (!control) return;
      var el = control.input || control;
      if (el && el.addEventListener) {
        el.addEventListener('input', fn);
        el.addEventListener('change', fn);
      }
    });
  }

  function prettyDate(iso) {
    var p = parseISODate(iso, 'Date');
    var months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
                  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return p.day + ' ' + months[p.month - 1] + ' ' + p.year;
  }

  /* ------------------------------------------------------------------ */
  /* 1. Age calculator                                                   */
  /* ------------------------------------------------------------------ */

  function renderAge(root, H) {
    var ui = scaffold(H, root,
      'Enter a date of birth to get the exact age in years, months and days, ' +
      'plus total days lived and the next birthday countdown.');
    var grid = grid2(H, ui.controls);
    var dobInput = dateInput(H, '');
    addField(H, grid, 'Date of birth', dobInput);
    var asOfInput = dateInput(H, todayLocalISO());
    addField(H, grid, 'Calculate age as of', asOfInput, 'Defaults to today.');

    function calc(fromButton) {
      try {
        if (!dobInput.value) {
          if (fromButton) fail('Please enter a date of birth.');
          ui.prompt('Enter your date of birth to calculate your age.');
          return;
        }
        if (!asOfInput.value) fail('Please enter the "as of" date.');
        var age = ageFromDob(dobInput.value, asOfInput.value);
        var ageText = age.years + ' years, ' + age.months + ' months, ' + age.days + ' days';
        var pairs = [
          ['Age', ageText],
          ['Total days', fmtGrouped(age.totalDays, 0)],
          ['Total weeks', fmtGrouped(age.totalWeeks, 0) + ' weeks, ' + age.weekRemainderDays + ' days'],
          ['Born on', age.dayOfWeek + ', ' + prettyDate(age.dob)],
          ['Next birthday', prettyDate(age.nextBirthday) + ' (' + dayOfWeek(age.nextBirthday) + ')'],
          ['Birthday countdown', age.isBirthdayToday
            ? 'Today! Turning ' + age.turningAge
            : age.daysUntilNextBirthday + (age.daysUntilNextBirthday === 1 ? ' day' : ' days') +
              ' (turning ' + age.turningAge + ')']
        ];
        var summary = age.isBirthdayToday
          ? 'Happy birthday! You turn ' + age.turningAge + ' today.'
          : 'You are ' + ageText + ' old and will turn ' + age.turningAge +
            ' on ' + prettyDate(age.nextBirthday) + '.';
        ui.show(pairs, summary);
      } catch (err) {
        ui.error(err);
      }
    }

    ui.addCalc(function () { calc(true); });
    listen([dobInput, asOfInput], function () { calc(false); });
    ui.prompt('Enter your date of birth to calculate your age.');
  }

  /* ------------------------------------------------------------------ */
  /* 2. Percentage calculator                                            */
  /* ------------------------------------------------------------------ */

  var PERCENT_MODES = [
    ['percentOf', 'What is A% of B?'],
    ['whatPercent', 'A is what % of B?'],
    ['percentChange', '% change from A to B'],
    ['increaseBy', 'Increase A by B%'],
    ['decreaseBy', 'Decrease A by B%']
  ];

  var PERCENT_HELP = {
    percentOf: 'Example: 15% of 200 = 30.  Formula: A / 100 x B.',
    whatPercent: 'Example: 30 is what % of 200? Answer: 15%.  Formula: A / B x 100.',
    percentChange: 'Example: from 200 to 250 is a +25% change.  Formula: (B - A) / |A| x 100.',
    increaseBy: 'Example: increase 200 by 15% = 230.  Formula: A x (1 + B / 100).',
    decreaseBy: 'Example: decrease 200 by 15% = 170.  Formula: A x (1 - B / 100).'
  };

  function renderPercentage(root, H) {
    var ui = scaffold(H, root, 'Pick a mode, enter two numbers, and the result updates live.');
    var modeSelect = H.select(PERCENT_MODES, 'percentOf');
    addField(H, ui.controls, 'Mode', modeSelect);
    var help = H.el('p', cls('note'), PERCENT_HELP.percentOf);
    ui.controls.appendChild(help);
    var grid = grid2(H, ui.controls);
    var aInput = numberInput(H, 15, 'e.g. 15');
    addField(H, grid, 'First number (A)', aInput);
    var bInput = numberInput(H, 200, 'e.g. 200');
    addField(H, grid, 'Second number (B)', bInput);

    function calc() {
      try {
        var mode = modeSelect.value;
        help.textContent = PERCENT_HELP[mode] || '';
        var a = readNumber(aInput, 'the first number (A)');
        var b = readNumber(bInput, 'the second number (B)');
        var result = percentage(mode, a, b);
        var isPercent = mode === 'whatPercent' || mode === 'percentChange';
        var resultText = fmtSmart(result) + (isPercent ? '%' : '');
        var summary;
        if (mode === 'percentOf') {
          summary = fmtSmart(a) + '% of ' + fmtSmart(b) + ' = ' + resultText + '.';
        } else if (mode === 'whatPercent') {
          summary = fmtSmart(a) + ' is ' + resultText + ' of ' + fmtSmart(b) + '.';
        } else if (mode === 'percentChange') {
          var direction = result > 0 ? 'increase' : result < 0 ? 'decrease' : 'no change';
          summary = 'From ' + fmtSmart(a) + ' to ' + fmtSmart(b) + ' is a ' +
            fmtSmart(Math.abs(result)) + '% ' + direction +
            ' (change of ' + fmtSmart(b - a) + ').';
        } else if (mode === 'increaseBy') {
          summary = fmtSmart(a) + ' increased by ' + fmtSmart(b) + '% = ' + resultText +
            ' (added ' + fmtSmart(result - a) + ').';
        } else {
          summary = fmtSmart(a) + ' decreased by ' + fmtSmart(b) + '% = ' + resultText +
            ' (removed ' + fmtSmart(a - result) + ').' +
            (b > 100 ? ' Note: decreasing by more than 100% goes below zero.' : '');
        }
        ui.show([['Result', resultText]], summary);
      } catch (err) {
        ui.error(err);
      }
    }

    ui.addCalc(calc);
    listen([modeSelect, aInput, bInput], calc);
    calc();
  }

  /* ------------------------------------------------------------------ */
  /* 3. BMI calculator                                                   */
  /* ------------------------------------------------------------------ */

  function renderBmi(root, H) {
    var ui = scaffold(H, root,
      'Body Mass Index from height and weight, with the healthy weight range ' +
      'for your height. For general information only — not medical advice.');
    var unitSelect = H.select([
      ['metric', 'Metric (cm, kg)'],
      ['imperial', 'Imperial (ft/in, lb)']
    ], 'metric');
    addField(H, ui.controls, 'Units', unitSelect);

    var metricGrid = grid2(H, ui.controls);
    var heightCm = numberInput(H, 170, 'e.g. 170', 0);
    addField(H, metricGrid, 'Height (cm)', heightCm);
    var weightKg = numberInput(H, 70, 'e.g. 70', 0);
    addField(H, metricGrid, 'Weight (kg)', weightKg);

    var imperialGrid = grid2(H, ui.controls);
    var heightFt = numberInput(H, 5, 'e.g. 5', 0);
    addField(H, imperialGrid, 'Height (feet)', heightFt);
    var heightIn = numberInput(H, 7, 'e.g. 7', 0);
    addField(H, imperialGrid, 'Height (inches)', heightIn, 'Extra inches beyond the feet.');
    var weightLb = numberInput(H, 154, 'e.g. 154', 0);
    addField(H, imperialGrid, 'Weight (lb)', weightLb);
    imperialGrid.style.display = 'none';

    function calc() {
      try {
        var imperial = unitSelect.value === 'imperial';
        metricGrid.style.display = imperial ? 'none' : '';
        imperialGrid.style.display = imperial ? '' : 'none';

        var heightM, weightKgValue;
        if (imperial) {
          var ft = readNumber(heightFt, 'height in feet', { min: 0 });
          var inch = readNumber(heightIn, 'height in inches', { min: 0 });
          var lb = readNumber(weightLb, 'weight in pounds', { positive: true });
          heightM = ((ft * 12) + inch) * 0.0254;
          weightKgValue = lb * 0.45359237;
          if (heightM <= 0) fail('Height must be greater than zero.');
        } else {
          var cm = readNumber(heightCm, 'height in centimetres', { positive: true });
          weightKgValue = readNumber(weightKg, 'weight in kilograms', { positive: true });
          heightM = cm / 100;
        }
        if (heightM > 3) fail('That height looks too large — please check the units.');
        if (weightKgValue > 1000) fail('That weight looks too large — please check the units.');

        var result = bmi(weightKgValue, heightM);
        var rangeText = imperial
          ? fmtGrouped(result.healthyMinKg / 0.45359237, 1) + ' - ' +
            fmtGrouped(result.healthyMaxKg / 0.45359237, 1) + ' lb'
          : fmtGrouped(result.healthyMinKg, 1) + ' - ' + fmtGrouped(result.healthyMaxKg, 1) + ' kg';
        var pairs = [
          ['BMI', fmtGrouped(result.bmi, 1)],
          ['Category', result.category],
          ['Healthy weight range', rangeText],
          ['Height used', fmtGrouped(heightM * 100, 1) + ' cm'],
          ['Weight used', fmtGrouped(weightKgValue, 1) + ' kg']
        ];
        var summary = 'Your BMI is ' + fmtGrouped(result.bmi, 1) + ' (' + result.category +
          '). For this height, the healthy BMI range (18.5-24.9) corresponds to ' +
          rangeText + '. BMI is a rough screening measure and does not account for ' +
          'muscle, age or body composition — this is not medical advice.';
        ui.show(pairs, summary);
      } catch (err) {
        ui.error(err);
      }
    }

    ui.addCalc(calc);
    listen([unitSelect, heightCm, weightKg, heightFt, heightIn, weightLb], calc);
    calc();
  }

  /* ------------------------------------------------------------------ */
  /* 4. Loan EMI calculator                                              */
  /* ------------------------------------------------------------------ */

  function renderLoan(root, H) {
    var ui = scaffold(H, root,
      'Monthly EMI for a reducing-balance loan, with total interest and a ' +
      'year-by-year amortization breakdown.');
    var grid = grid2(H, ui.controls);
    var currency = currencyField(H, grid);
    var principalInput = numberInput(H, 500000, 'e.g. 500000', 0);
    addField(H, grid, 'Loan amount (principal)', principalInput);
    var rateInput = numberInput(H, 10, 'e.g. 10', 0);
    addField(H, grid, 'Annual interest rate (%)', rateInput);
    var tenureInput = numberInput(H, 5, 'e.g. 5', 0);
    addField(H, grid, 'Tenure', tenureInput);
    var tenureUnit = H.select([['years', 'Years'], ['months', 'Months']], 'years');
    addField(H, grid, 'Tenure unit', tenureUnit);

    function calc() {
      try {
        var symbol = currency.value;
        var principal = readNumber(principalInput, 'the loan amount', { positive: true });
        var rate = readNumber(rateInput, 'the annual interest rate', { min: 0, max: 100 });
        var tenure = readNumber(tenureInput, 'the tenure', { positive: true });
        var months = tenureUnit.value === 'years' ? tenure * 12 : tenure;
        if (!Number.isInteger(months)) {
          fail('Tenure must work out to a whole number of months (e.g. 2.5 years = 30 months).');
        }
        if (months > 600) fail('Tenure is too long — please enter at most 50 years (600 months).');

        var loan = emi(principal, rate, months);
        var years = amortizationYearly(principal, rate, months);
        var pairs = [
          ['Monthly EMI', fmtMoney(symbol, loan.emi)],
          ['Total interest', fmtMoney(symbol, loan.totalInterest)],
          ['Total payment', fmtMoney(symbol, loan.totalPayment)],
          ['Principal', fmtMoney(symbol, loan.principal)],
          ['Payments', months + ' monthly payments'],
          ['Interest share', fmtGrouped((loan.totalInterest / loan.totalPayment) * 100, 1) + '% of total']
        ];
        var summary = 'Borrowing ' + fmtMoney(symbol, principal) + ' at ' + fmtSmart(rate) +
          '% per year for ' + months + ' months costs ' + fmtMoney(symbol, loan.emi) +
          ' per month. Figures are rounded for display and exclude fees, insurance ' +
          'and taxes, so your bank\u2019s exact EMI may differ slightly.';
        var rows = years.map(function (row) {
          return [
            'Year ' + row.year + (row.months < 12 ? ' (' + row.months + ' mo)' : ''),
            fmtMoney(symbol, row.principalPaid),
            fmtMoney(symbol, row.interestPaid),
            fmtMoney(symbol, row.balance)
          ];
        });
        var table = makeTable(H,
          ['Period', 'Principal paid', 'Interest paid', 'Balance left'], rows);
        ui.show(pairs, summary, table);
        var copyLines = pairs.map(function (p) { return p[0] + ': ' + p[1]; });
        copyLines.push(summary);
        copyLines.push('Yearly breakdown (principal / interest / balance):');
        years.forEach(function (row) {
          copyLines.push('Year ' + row.year + ': ' + fmtMoney(symbol, row.principalPaid) +
            ' / ' + fmtMoney(symbol, row.interestPaid) + ' / ' + fmtMoney(symbol, row.balance));
        });
        ui.setCopyText(copyLines.join('\n'));
      } catch (err) {
        ui.error(err);
      }
    }

    ui.addCalc(calc);
    listen([currency, principalInput, rateInput, tenureInput, tenureUnit], calc);
    calc();
  }

  /* ------------------------------------------------------------------ */
  /* 5. GST / VAT calculator                                             */
  /* ------------------------------------------------------------------ */

  function renderGstVat(root, H) {
    var ui = scaffold(H, root,
      'Add tax on top of a net amount, or extract the tax already included ' +
      'in a gross amount. Works for GST, VAT and similar percentage taxes.');
    var grid = grid2(H, ui.controls);
    var currency = currencyField(H, grid);
    var amountInput = numberInput(H, 1000, 'e.g. 1000', 0);
    addField(H, grid, 'Amount', amountInput);
    var rateInput = numberInput(H, 15, 'e.g. 15', 0);
    addField(H, grid, 'Tax rate (%)', rateInput, 'Enter your local tax rate, for example 15 or 20.');
    var modeSelect = H.select([
      ['add', 'Add tax (amount excludes tax)'],
      ['remove', 'Remove tax (amount includes tax)']
    ], 'add');
    addField(H, grid, 'Mode', modeSelect);

    function calc() {
      try {
        var symbol = currency.value;
        var amount = readNumber(amountInput, 'the amount', { min: 0 });
        var rate = readNumber(rateInput, 'the tax rate', { min: 0 });
        var result = gstVat(amount, rate, modeSelect.value);
        var pairs = [
          ['Net amount (before tax)', fmtMoney(symbol, result.net)],
          ['Tax (' + fmtSmart(rate) + '%)', fmtMoney(symbol, result.tax)],
          ['Gross amount (with tax)', fmtMoney(symbol, result.gross)]
        ];
        var summary = result.mode === 'add'
          ? 'Adding ' + fmtSmart(rate) + '% tax to ' + fmtMoney(symbol, result.net) +
            ' gives ' + fmtMoney(symbol, result.gross) + '.'
          : fmtMoney(symbol, result.gross) + ' already includes ' + fmtSmart(rate) +
            '% tax: the net amount is ' + fmtMoney(symbol, result.net) +
            ' and the tax part is ' + fmtMoney(symbol, result.tax) + '.';
        ui.show(pairs, summary);
      } catch (err) {
        ui.error(err);
      }
    }

    ui.addCalc(calc);
    listen([currency, amountInput, rateInput, modeSelect], calc);
    calc();
  }

  /* ------------------------------------------------------------------ */
  /* 6. Discount calculator                                              */
  /* ------------------------------------------------------------------ */

  function renderDiscount(root, H) {
    var ui = scaffold(H, root,
      'Final price after a discount, an optional extra discount on top, and ' +
      'optional tax. Extra discount applies to the already-discounted price.');
    var grid = grid2(H, ui.controls);
    var currency = currencyField(H, grid);
    var priceInput = numberInput(H, 2000, 'e.g. 2000', 0);
    addField(H, grid, 'Original price', priceInput);
    var discountInput = numberInput(H, 20, 'e.g. 20', 0);
    addField(H, grid, 'Discount (%)', discountInput);
    var extraInput = numberInput(H, '', 'optional, e.g. 10', 0);
    addField(H, grid, 'Extra discount (%)', extraInput, 'Optional second discount.');
    var taxInput = numberInput(H, '', 'optional, e.g. 15', 0);
    addField(H, grid, 'Tax after discount (%)', taxInput, 'Optional.');

    function calc() {
      try {
        var symbol = currency.value;
        var price = readNumber(priceInput, 'the original price', { min: 0 });
        var pct = readNumber(discountInput, 'the discount percentage', { min: 0, max: 100 });
        var extra = readNumber(extraInput, 'the extra discount percentage',
          { optional: true, min: 0, max: 100 }) || 0;
        var tax = readNumber(taxInput, 'the tax percentage', { optional: true, min: 0 }) || 0;
        var result = discount(price, pct, extra, tax);
        var pairs = [
          ['Final price', fmtMoney(symbol, result.finalPrice)],
          ['You save', fmtMoney(symbol, result.totalSaved) +
            ' (' + fmtGrouped(result.effectiveDiscountPct, 1) + '%)'],
          ['After discount', fmtMoney(symbol, result.afterDiscount)],
          ['After extra discount', fmtMoney(symbol, result.afterExtraDiscount)],
          ['Tax added', fmtMoney(symbol, result.taxAmount)],
          ['Original price', fmtMoney(symbol, result.originalPrice)]
        ];
        var summary = fmtMoney(symbol, price) + ' with ' + fmtSmart(pct) + '% off' +
          (extra ? ' plus an extra ' + fmtSmart(extra) + '% off' : '') +
          ' comes to ' + fmtMoney(symbol, result.afterExtraDiscount) +
          (tax ? ', and ' + fmtMoney(symbol, result.finalPrice) + ' after ' +
            fmtSmart(tax) + '% tax' : '') +
          '. You save ' + fmtMoney(symbol, result.totalSaved) + ' before tax.';
        ui.show(pairs, summary);
      } catch (err) {
        ui.error(err);
      }
    }

    ui.addCalc(calc);
    listen([currency, priceInput, discountInput, extraInput, taxInput], calc);
    calc();
  }

  /* ------------------------------------------------------------------ */
  /* 7. Love calculator (for fun only)                                   */
  /* ------------------------------------------------------------------ */

  var LOVE_TIERS = [
    [91, 'A match made in the stars',
      'Off the charts! If this were science (it is not), you two would be a textbook couple.'],
    [81, 'Strong spark',
      'A very strong score. Plenty of chemistry here — the rest is up to you two.'],
    [61, 'Sweet potential',
      'A warm, promising match. A little kindness and communication could take this far.'],
    [41, 'Worth exploring',
      'Right in the middle: not fireworks yet, but definitely worth getting to know each other.'],
    [21, 'Slow burn',
      'A modest score. Great relationships have started from less — friendship first!'],
    [0, 'Just friends?',
      'A low score from the name machine. Real life does not care about name hashes, though.']
  ];

  function renderLove(root, H) {
    var ui = scaffold(H, root,
      'For fun only: this score is generated from a hash of the two names. ' +
      'It is not science and says nothing about a real relationship.');
    var grid = grid2(H, ui.controls);
    var name1 = textInput(H, '', 'e.g. Arif');
    addField(H, grid, 'First name', name1);
    var name2 = textInput(H, '', 'e.g. Nusrat');
    addField(H, grid, 'Second name', name2);

    function calc() {
      try {
        var first = String(name1.value || '').trim();
        var second = String(name2.value || '').trim();
        if (!first) fail('Please enter the first name.');
        if (!second) fail('Please enter the second name.');
        var score = loveScore(first, second);
        var tier = LOVE_TIERS[LOVE_TIERS.length - 1];
        for (var i = 0; i < LOVE_TIERS.length; i++) {
          if (score >= LOVE_TIERS[i][0]) { tier = LOVE_TIERS[i]; break; }
        }
        var sameName = first.toLowerCase() === second.toLowerCase();
        var pairs = [
          ['Love score', score + ' / 100'],
          ['Verdict', tier[1]]
        ];
        var summary = first + ' + ' + second + ' = ' + score + '% — ' + tier[2] +
          (sameName ? ' (Same name twice — self-love counts too!)' : '') +
          ' The same two names always give the same score. For fun only.';
        ui.show(pairs, summary);
      } catch (err) {
        ui.error(err);
      }
    }

    ui.addCalc(calc, 'Calculate love score');
    [name1, name2].forEach(function (input) {
      input.addEventListener('keydown', function (event) {
        if (event.key === 'Enter') calc();
      });
    });
    ui.prompt('Enter two names, then press "Calculate love score".');
  }

  /* ------------------------------------------------------------------ */
  /* 8. Days counter                                                     */
  /* ------------------------------------------------------------------ */

  function renderDays(root, H) {
    var ui = scaffold(H, root,
      'Count the days between two dates, or add/subtract days from a date.');
    var modeSelect = H.select([
      ['between', 'Days between two dates'],
      ['add', 'Add / subtract days']
    ], 'between');
    addField(H, ui.controls, 'Mode', modeSelect);

    var startInput = dateInput(H, todayLocalISO());
    addField(H, ui.controls, 'Start date', startInput);

    var betweenGroup = H.el('div', {});
    ui.controls.appendChild(betweenGroup);
    var betweenGrid = grid2(H, betweenGroup);
    var endInput = dateInput(H, addDays(todayLocalISO(), 30));
    addField(H, betweenGrid, 'End date', endInput);
    var inclusiveBox = H.checkbox('Count both start and end dates (inclusive)', false);
    betweenGroup.appendChild(inclusiveBox);

    var addGroup = H.el('div', {});
    addGroup.style.display = 'none';
    ui.controls.appendChild(addGroup);
    var addGrid = grid2(H, addGroup);
    var daysInput = numberInput(H, 30, 'e.g. 30', 0);
    addField(H, addGrid, 'Number of days', daysInput);
    var operationSelect = H.select([
      ['add', 'Add days'],
      ['subtract', 'Subtract days']
    ], 'add');
    addField(H, addGrid, 'Operation', operationSelect);

    function calc() {
      try {
        var mode = modeSelect.value;
        betweenGroup.style.display = mode === 'between' ? '' : 'none';
        addGroup.style.display = mode === 'add' ? '' : 'none';
        if (!startInput.value) fail('Please enter a start date.');

        if (mode === 'between') {
          if (!endInput.value) fail('Please enter an end date.');
          var inclusive = !!(inclusiveBox.input && inclusiveBox.input.checked);
          var diff = daysBetween(startInput.value, endInput.value, inclusive);
          var abs = Math.abs(diff);
          var weeks = Math.floor(abs / 7);
          var remDays = abs % 7;
          var pairs = [
            ['Days', fmtGrouped(abs, 0) + (inclusive ? ' (inclusive)' : '')],
            ['Weeks', weeks + (weeks === 1 ? ' week' : ' weeks') +
              (remDays ? ', ' + remDays + (remDays === 1 ? ' day' : ' days') : '')],
            ['Start', prettyDate(startInput.value) + ' (' + dayOfWeek(startInput.value) + ')'],
            ['End', prettyDate(endInput.value) + ' (' + dayOfWeek(endInput.value) + ')']
          ];
          var summary;
          if (diff === 0) {
            summary = 'Both dates are the same day.';
          } else if (diff > 0) {
            summary = prettyDate(endInput.value) + ' is ' + fmtGrouped(abs, 0) +
              (abs === 1 ? ' day' : ' days') + ' after ' + prettyDate(startInput.value) +
              (inclusive ? ', counting both the start and end dates.' : '.');
          } else {
            summary = prettyDate(endInput.value) + ' is ' + fmtGrouped(abs, 0) +
              (abs === 1 ? ' day' : ' days') + ' before ' + prettyDate(startInput.value) +
              (inclusive ? ', counting both the start and end dates.' : '.');
          }
          ui.show(pairs, summary);
        } else {
          var count = readNumber(daysInput, 'the number of days', { integer: true, min: 0 });
          var signed = operationSelect.value === 'subtract' ? -count : count;
          var resultISO = addDays(startInput.value, signed);
          var pairs2 = [
            ['Result date', prettyDate(resultISO)],
            ['Day of week', dayOfWeek(resultISO)],
            ['Start date', prettyDate(startInput.value) + ' (' + dayOfWeek(startInput.value) + ')'],
            ['Change', (signed >= 0 ? '+' : '') + signed + (Math.abs(signed) === 1 ? ' day' : ' days')]
          ];
          var summary2 = fmtGrouped(count, 0) + (count === 1 ? ' day ' : ' days ') +
            (operationSelect.value === 'subtract' ? 'before ' : 'after ') +
            prettyDate(startInput.value) + ' is ' + prettyDate(resultISO) +
            ' (' + dayOfWeek(resultISO) + ').';
          ui.show(pairs2, summary2);
        }
      } catch (err) {
        ui.error(err);
      }
    }

    ui.addCalc(calc);
    listen([modeSelect, startInput, endInput, inclusiveBox, daysInput, operationSelect], calc);
    calc();
  }

  /* ------------------------------------------------------------------ */
  /* 9. Time calculator                                                  */
  /* ------------------------------------------------------------------ */

  var TIME_UNIT_OPTIONS = [
    ['seconds', 'Seconds'],
    ['minutes', 'Minutes'],
    ['hours', 'Hours'],
    ['days', 'Days']
  ];

  function durationPairs(result) {
    var breakdown = [];
    if (result.days) breakdown.push(result.days + (result.days === 1 ? ' day' : ' days'));
    if (result.hours) breakdown.push(result.hours + (result.hours === 1 ? ' hour' : ' hours'));
    if (result.minutes) breakdown.push(result.minutes + (result.minutes === 1 ? ' minute' : ' minutes'));
    if (result.seconds || breakdown.length === 0) {
      breakdown.push(result.seconds + (result.seconds === 1 ? ' second' : ' seconds'));
    }
    return [
      ['Result (h:mm:ss)', result.formatted],
      ['Breakdown', (result.sign < 0 ? '-' : '') + breakdown.join(', ')],
      ['Total seconds', fmtSmart(result.totalSeconds)],
      ['Total minutes', fmtSmart(result.totalMinutes)],
      ['Total hours', fmtSmart(result.totalHours)]
    ];
  }

  function renderTime(root, H) {
    var ui = scaffold(H, root,
      'Add or subtract durations, find the difference between two times, ' +
      'or convert between seconds, minutes, hours and days.');
    var modeSelect = H.select([
      ['addsub', 'Add / subtract durations'],
      ['diff', 'Difference between times'],
      ['convert', 'Convert units']
    ], 'addsub');
    addField(H, ui.controls, 'Mode', modeSelect);

    var addGroup = H.el('div', {});
    ui.controls.appendChild(addGroup);
    var addGrid = grid2(H, addGroup);
    var durationA = textInput(H, '1:30:00', 'h:mm:ss or 1h 30m');
    addField(H, addGrid, 'First duration', durationA, 'Format h:mm:ss, e.g. 1:30:00.');
    var operationSelect = H.select([
      ['add', 'Add (+)'],
      ['subtract', 'Subtract (-)']
    ], 'add');
    addField(H, addGrid, 'Operation', operationSelect);
    var durationB = textInput(H, '0:45:00', 'h:mm:ss or 45m');
    addField(H, addGrid, 'Second duration', durationB, 'Format h:mm:ss, e.g. 0:45:00.');

    var diffGroup = H.el('div', {});
    diffGroup.style.display = 'none';
    ui.controls.appendChild(diffGroup);
    var diffGrid = grid2(H, diffGroup);
    var startTime = timeInput(H, '09:00');
    addField(H, diffGrid, 'Start time', startTime);
    var endTime = timeInput(H, '17:30');
    addField(H, diffGrid, 'End time', endTime);
    var nextDayBox = H.checkbox('If end time is earlier, treat it as the next day', true);
    diffGroup.appendChild(nextDayBox);

    var convertGroup = H.el('div', {});
    convertGroup.style.display = 'none';
    ui.controls.appendChild(convertGroup);
    var convertGrid = grid2(H, convertGroup);
    var convertValue = numberInput(H, 90, 'e.g. 90');
    addField(H, convertGrid, 'Value', convertValue);
    var fromUnit = H.select(TIME_UNIT_OPTIONS, 'minutes');
    addField(H, convertGrid, 'From', fromUnit);
    var toUnit = H.select(TIME_UNIT_OPTIONS, 'hours');
    addField(H, convertGrid, 'To', toUnit);

    function calc() {
      try {
        var mode = modeSelect.value;
        addGroup.style.display = mode === 'addsub' ? '' : 'none';
        diffGroup.style.display = mode === 'diff' ? '' : 'none';
        convertGroup.style.display = mode === 'convert' ? '' : 'none';

        if (mode === 'addsub') {
          var result = operationSelect.value === 'subtract'
            ? timeSubtract(durationA.value, durationB.value)
            : timeAdd(durationA.value, durationB.value);
          var symbol = operationSelect.value === 'subtract' ? ' - ' : ' + ';
          ui.show(durationPairs(result),
            formatDuration(parseDuration(durationA.value, 'First duration')) + symbol +
            formatDuration(parseDuration(durationB.value, 'Second duration')) +
            ' = ' + result.formatted + '.');
        } else if (mode === 'diff') {
          if (!startTime.value) fail('Please enter a start time.');
          if (!endTime.value) fail('Please enter an end time.');
          var crossMidnight = !!(nextDayBox.input && nextDayBox.input.checked);
          var diff = timeDiff(startTime.value, endTime.value, { crossMidnight: crossMidnight });
          var summary = 'From ' + startTime.value + ' to ' + endTime.value +
            (crossMidnight && parseDuration(endTime.value) < parseDuration(startTime.value)
              ? ' (next day)' : '') +
            ' is ' + diff.formatted + ' (' + fmtSmart(diff.totalMinutes) + ' minutes).';
          ui.show(durationPairs(diff), summary);
        } else {
          var value = readNumber(convertValue, 'the value to convert');
          var converted = convertTime(value, fromUnit.value, toUnit.value);
          var pairs = [
            ['Result', fmtSmart(converted) + ' ' + toUnit.value],
            ['In seconds', fmtSmart(convertTime(value, fromUnit.value, 'seconds'))],
            ['As h:mm:ss', formatDuration(convertTime(value, fromUnit.value, 'seconds'))]
          ];
          ui.show(pairs,
            fmtSmart(value) + ' ' + fromUnit.value + ' = ' + fmtSmart(converted) +
            ' ' + toUnit.value + '.');
        }
      } catch (err) {
        ui.error(err);
      }
    }

    ui.addCalc(calc);
    listen([modeSelect, durationA, operationSelect, durationB,
            startTime, endTime, nextDayBox,
            convertValue, fromUnit, toUnit], calc);
    calc();
  }

  /* ------------------------------------------------------------------ */
  /* Registration                                                        */
  /* ------------------------------------------------------------------ */

  if (typeof Mika.register === 'function') {
    Mika.register('age-calculator', {
      title: 'Age Calculator',
      desc: 'Exact age in years, months and days, total days lived and next birthday countdown.',
      category: 'Calculators',
      render: renderAge
    });
    Mika.register('percentage-calculator', {
      title: 'Percentage Calculator',
      desc: 'Percent of a number, what percent, percentage change, increase and decrease.',
      category: 'Calculators',
      render: renderPercentage
    });
    Mika.register('bmi-calculator', {
      title: 'BMI Calculator',
      desc: 'Body Mass Index, category and healthy weight range in metric or imperial units.',
      category: 'Calculators',
      render: renderBmi
    });
    Mika.register('loan-emi-calculator', {
      title: 'Loan EMI Calculator',
      desc: 'Monthly EMI, total interest and a year-by-year amortization breakdown.',
      category: 'Calculators',
      render: renderLoan
    });
    Mika.register('gst-vat-calculator', {
      title: 'GST / VAT Calculator',
      desc: 'Add tax to a net amount or extract tax from a gross amount.',
      category: 'Calculators',
      render: renderGstVat
    });
    Mika.register('discount-calculator', {
      title: 'Discount Calculator',
      desc: 'Final price after discount, extra discount and tax — and how much you save.',
      category: 'Calculators',
      render: renderDiscount
    });
    Mika.register('love-calculator', {
      title: 'Love Calculator',
      desc: 'A deterministic 0-100 compatibility score from two names. For fun only!',
      category: 'Calculators',
      render: renderLove
    });
    Mika.register('days-counter', {
      title: 'Days Counter',
      desc: 'Days and weeks between two dates, or add/subtract days from a date.',
      category: 'Calculators',
      render: renderDays
    });
    Mika.register('time-calculator', {
      title: 'Time Calculator',
      desc: 'Add/subtract durations, time difference, and seconds-minutes-hours-days conversion.',
      category: 'Calculators',
      render: renderTime
    });
  }
})();
