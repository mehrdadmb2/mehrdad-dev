import fs from 'node:fs';
import assert from 'node:assert/strict';

const config = {
  start: '2025-08-23',
  dischargeDate: '2027-01-27',
  reductionDays: 114,
  today: '2026-12-23'
};
const holidays = JSON.parse(fs.readFileSync(new URL('../data/iran-holidays.json', import.meta.url), 'utf8'));
assert.deepEqual([...holidays.coverage].sort(), [1404, 1405]);
assert.equal(new Set(holidays.items.map(x => x.date)).size, holidays.items.length, 'holiday dates must be unique');
assert.ok(holidays.sourceUrls['1405OfficialCalendar'], 'official 1405 calendar source must be recorded');

const DAY = 86_400_000;
const toStamp = iso => {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  assert.ok(match, `invalid ISO date: ${iso}`);
  const [, year, month, day] = match.map(Number);
  return Date.UTC(year, month - 1, day, 12);
};
const toISO = stamp => new Date(stamp).toISOString().slice(0, 10);
const addDays = (iso, days) => toISO(toStamp(iso) + days * DAY);
const diffDays = (from, to) => Math.round((toStamp(to) - toStamp(from)) / DAY);
const jalaliFormatter = new Intl.DateTimeFormat('en-US-u-ca-persian-nu-latn', {
  year: 'numeric', month: '2-digit', day: '2-digit', timeZone: 'Asia/Tehran'
});
const jalaliParts = iso => {
  const parts = jalaliFormatter.formatToParts(new Date(toStamp(iso)));
  const get = type => parts.find(part => part.type === type).value;
  return { year: Number(get('year')), month: Number(get('month')), day: Number(get('day')) };
};
const jalaliKey = iso => {
  const p = jalaliParts(iso);
  return `${p.year}-${String(p.month).padStart(2, '0')}-${String(p.day).padStart(2, '0')}`;
};
const holidayMap = new Map(holidays.items.map(item => [item.date, item]));

function findJalaliMonthStartISO(year, month) {
  const approximate = Date.UTC(year + 621, 2, 20 + (month - 1) * 30, 12);
  for (let offset = -12; offset <= 12; offset += 1) {
    const candidate = toISO(approximate + offset * DAY);
    const p = jalaliParts(candidate);
    if (p.year === year && p.month === month && p.day === 1) return candidate;
  }
  throw new Error(`Jalali month start not found: ${year}/${month}`);
}
function jalaliMonthLength(year, month) {
  const start = findJalaliMonthStartISO(year, month);
  const next = month === 12
    ? findJalaliMonthStartISO(year + 1, 1)
    : findJalaliMonthStartISO(year, month + 1);
  return diffDays(start, next);
}

function countDays(from, to) {
  if (from > to) return { calendar: 0, fridays: 0, officialHolidays: 0, overlap: 0, offDays: 0, dutyDays: 0 };
  let calendar = 0, fridays = 0, officialHolidays = 0, overlap = 0, dutyDays = 0;
  for (let stamp = toStamp(from), end = toStamp(to); stamp <= end; stamp += DAY) {
    const iso = toISO(stamp);
    const isFriday = new Date(stamp).getUTCDay() === 5;
    const isHoliday = holidayMap.has(jalaliKey(iso));
    calendar++;
    if (isFriday) fridays++;
    if (isHoliday) officialHolidays++;
    if (isFriday && isHoliday) overlap++;
    if (!isFriday && !isHoliday) dutyDays++;
  }
  return {
    calendar, fridays, officialHolidays, overlap,
    offDays: fridays + officialHolidays - overlap,
    dutyDays
  };
}

// The date entered by the user is authoritative; pre-deduction date is derived.
const originalEnd = addDays(config.dischargeDate, config.reductionDays);
const end = addDays(originalEnd, -config.reductionDays);
assert.equal(originalEnd, '2027-05-21');
assert.equal(jalaliKey(originalEnd), '1406-02-31');
assert.equal(diffDays(config.dischargeDate, originalEnd), 114);
assert.equal(end, config.dischargeDate);
assert.equal(jalaliKey(end), '1405-11-07');
assert.equal(new Date(toStamp(end)).getUTCDay(), 3, 'discharge date must be Wednesday');

// Jalali month-length rules: six 31-day months, five 30-day months, and
// Esfand based on the actual Persian-calendar year length.
for (let month = 1; month <= 6; month++) assert.equal(jalaliMonthLength(1405, month), 31, `1405/${month} must have 31 days`);
for (let month = 7; month <= 11; month++) assert.equal(jalaliMonthLength(1405, month), 30, `1405/${month} must have 30 days`);
assert.equal(jalaliMonthLength(1405, 12), 29, 'Esfand 1405 must have 29 days');
assert.equal(jalaliMonthLength(1404, 12), 29, 'Esfand 1404 must have 29 days');
assert.equal(jalaliMonthLength(1403, 12), 30, 'Esfand 1403 must have 30 days');

// The date fixture is Tehran 1405/10/02 (2026-12-23).
assert.equal(jalaliKey(config.today), '1405-10-02');
const total = countDays(config.start, end);
const elapsed = countDays(config.start, config.today);
const remaining = countDays(addDays(config.today, 1), end);
assert.equal(total.calendar, 523);
assert.equal(total.fridays, 74);
assert.equal(total.officialHolidays, 31);
assert.equal(total.overlap, 4);
assert.equal(total.offDays, 101);
assert.equal(total.dutyDays, 422);
assert.equal(remaining.calendar, 35);
assert.equal(remaining.fridays, 5);
assert.equal(remaining.officialHolidays - remaining.overlap, 2);
assert.equal(remaining.dutyDays, 28);
assert.equal(total.calendar - elapsed.calendar, remaining.calendar);

// Source-level invariants: the UI and calculation must use the final date, not a stale base date.
const source = fs.readFileSync(new URL('../script.js', import.meta.url), 'utf8');
const markup = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
assert.match(source, /dischargeDate:\s*'2027-01-27'/);
assert.match(source, /reductionDays:\s*114/);
assert.match(source, /const originalEndISO = addIsoDays\(endISO, SERVICE_CONFIG\.reductionDays\)/);
assert.match(source, /const root = \$\('#service-tracker'\);\s*if \(!root\) return;/);
assert.match(source, /initServiceMonthCalendar/);
assert.match(source, /findJalaliMonthStartISO/);
assert.match(source, /monthData\.coveredDays/);
assert.match(source, /new MutationObserver/);
assert.match(markup, /id="service-month-grid"/);
assert.match(markup, /id="service-calendar-selected"/);
assert.doesNotMatch(source + markup, /1405\/11\/09|2027-01-29|2027-05-23/);

console.log('Service tracker test passed:', {
  dischargeJalali: jalaliKey(end),
  dischargeGregorian: end,
  preDeductionJalali: jalaliKey(originalEnd),
  totalCalendarDays: total.calendar,
  totalDutyDays: total.dutyDays,
  remainingCalendarDays: remaining.calendar,
  remainingDutyDays: remaining.dutyDays,
  remainingFridays: remaining.fridays,
  remainingOfficialHolidays: remaining.officialHolidays - remaining.overlap
});
