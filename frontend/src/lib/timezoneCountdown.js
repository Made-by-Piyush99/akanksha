function getDatePartsInTimeZone(date, timeZone) {
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });

  const parts = {};
  for (const part of formatter.formatToParts(date)) {
    if (part.type !== 'literal') {
      parts[part.type] = Number(part.value);
    }
  }
  return {
    year: parts.year,
    month: parts.month,
    day: parts.day,
    hour: parts.hour === 24 ? 0 : parts.hour,
    minute: parts.minute,
    second: parts.second,
  };
}

function getZonedMidnightUtcMs(year, month, day, timeZone) {
  const guess = Date.UTC(year, month - 1, day, 0, 0, 0);
  const p1 = getDatePartsInTimeZone(new Date(guess), timeZone);
  const zoned1 = Date.UTC(p1.year, p1.month - 1, p1.day, p1.hour, p1.minute, p1.second);
  const target1 = guess - (zoned1 - guess);

  const p2 = getDatePartsInTimeZone(new Date(target1), timeZone);
  const zoned2 = Date.UTC(p2.year, p2.month - 1, p2.day, p2.hour, p2.minute, p2.second);
  return guess - (zoned2 - target1);
}

export function calculateBirthdayCountdown(birthdayDateStr, timeZone = 'UTC', now = new Date()) {
  if (!birthdayDateStr || !/^\d{4}-\d{2}-\d{2}$/.test(birthdayDateStr)) {
    return {
      status: 'upcoming',
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      daysSince: 0,
    };
  }

  let safeTz = timeZone || 'UTC';
  try {
    Intl.DateTimeFormat(undefined, { timeZone: safeTz });
  } catch {
    safeTz = 'UTC';
  }

  const [year, month, day] = birthdayDateStr.split('-').map(Number);
  const nowParts = getDatePartsInTimeZone(now, safeTz);
  const todayStr = `${nowParts.year}-${String(nowParts.month).padStart(2, '0')}-${String(
    nowParts.day
  ).padStart(2, '0')}`;

  if (todayStr === birthdayDateStr) {
    return {
      status: 'today',
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      daysSince: 0,
    };
  }

  const targetMidnightUtc = getZonedMidnightUtcMs(year, month, day, safeTz);

  if (todayStr > birthdayDateStr) {
    const todayMidnightUtc = getZonedMidnightUtcMs(
      nowParts.year,
      nowParts.month,
      nowParts.day,
      safeTz
    );
    const daysSince = Math.max(
      1,
      Math.round((todayMidnightUtc - targetMidnightUtc) / (24 * 60 * 60 * 1000))
    );
    return {
      status: 'past',
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      daysSince,
    };
  }

  const diffMs = Math.max(0, targetMidnightUtc - now.getTime());
  const totalSeconds = Math.floor(diffMs / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return {
    status: 'upcoming',
    days,
    hours,
    minutes,
    seconds,
    daysSince: 0,
  };
}

export function formatBirthdayDateDisplay(birthdayDateStr) {
  if (!birthdayDateStr || !/^\d{4}-\d{2}-\d{2}$/.test(birthdayDateStr)) {
    return birthdayDateStr || '';
  }
  const [y, m, d] = birthdayDateStr.split('-').map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  return new Intl.DateTimeFormat('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}
