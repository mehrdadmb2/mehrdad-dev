import fs from 'node:fs';
import assert from 'node:assert/strict';

const config = {
  start: '2025-08-23',
  originalEnd: '2027-05-23',
  deductionDays: 114,
  today: '2026-12-14'
};
const holidays = JSON.parse(fs.readFileSync(new URL('../data/iran-holidays.json', import.meta.url), 'utf8'));
assert.deepEqual([...holidays.coverage].sort(), [1404, 1405]);
assert.equal(new Set(holidays.items.map(x => x.date)).size, holidays.items.length, 'holiday dates must be unique');

const DAY = 86_400_000;
const toStamp = iso => {
  const [year, month, day] = iso.split('-').map(Number);
  return Date.UTC(year, month - 1, day, 12);
};
const toISO = stamp => new Date(stamp).toISOString().slice(0, 10);
const addDays = (iso, days) => toISO(toStamp(iso) + days * DAY);
const diffDays = (from, to) => Math.round((toStamp(to) - toStamp(from)) / DAY);
const jalaliFormatter = new Intl.DateTimeFormat('en-US-u-ca-persian-nu-latn', {
  year: 'numeric', month: '2-digit', day: '2-digit', timeZone: 'Asia/Tehran'
});
const jalaliKey = iso => {
  const parts = jalaliFormatter.formatToParts(new Date(toStamp(iso)));
  const get = type => parts.find(part => part.type === type).value;
  return `${get('year')}-${get('month').padStart(2, '0')}-${get('day').padStart(2, '0')}`;
};
const holidayMap = new Map(holidays.items.map(item => [item.date, item]));
function countDays(from, to) {
  if (from > to) return { calendar: 0, fridays: 0, officialHolidays: 0, overlap: 0, offDays: 0, dutyDays: 0 };
  let calendar = 0, fridays = 0, officialHolidays = 0, overlap = 0, dutyDays = 0;
  for (let stamp = toStamp(from), end = toStamp(to); stamp <= end; stamp += DAY) {
    const date = new Date(stamp);
    const isFriday = date.getUTCDay() === 5;
    const isHoliday = holidayMap.has(jalaliKey(toISO(stamp)));
    calendar++;
    if (isFriday) fridays++;
    if (isHoliday) officialHolidays++;
    if (isFriday && isHoliday) overlap++;
    if (!isFriday && !isHoliday) dutyDays++;
  }
  return { calendar, fridays, officialHolidays, overlap, offDays: fridays + officialHolidays - overlap, dutyDays };
}

const end = addDays(config.originalEnd, -config.deductionDays);
assert.equal(diffDays(end, config.originalEnd), config.deductionDays, 'deduction must be exactly 114 days');
assert.equal(end, '2027-01-29');
assert.equal(jalaliKey(end), '1405-11-09');
assert.equal(jalaliKey(config.today), '1405-09-23');

const total = countDays(config.start, end);
const elapsed = countDays(config.start, config.today);
const remaining = countDays(addDays(config.today, 1), end);
assert.equal(total.calendar, 525);
assert.equal(total.dutyDays, 423);
assert.equal(elapsed.dutyDays, 387);
assert.equal(remaining.calendar, 46);
assert.equal(remaining.fridays, 7);
assert.equal(remaining.officialHolidays - remaining.overlap, 3);
assert.equal(remaining.dutyDays, 36);
assert.equal(total.offDays, 102);

// Verify the source no longer gates service initialization on the absent legacy ID.
const source = fs.readFileSync(new URL('../script.js', import.meta.url), 'utf8');
assert.match(source, /start:\s*'2025-08-23'/, 'service start date must match the verified input');
assert.match(source, /originalEnd:\s*'2027-05-23'/, 'original end date must match the verified input');
assert.match(source, /reductionDays:\s*114/, 'deduction must remain exactly 114 days');
assert.match(source, /const root = \$\('#service-tracker'\);\s*if \(!root\) return;/);
assert.doesNotMatch(source, /if\s*\(!fill\s*\|\|\s*!marker\s*\|\|\s*!percent\s*\|\|\s*!remainingDaysEl\)/);
console.log('Service tracker test passed:', { end, totalDutyDays: total.dutyDays, remainingDutyDays: remaining.dutyDays, remainingFridays: remaining.fridays, remainingOfficialHolidays: remaining.officialHolidays - remaining.overlap });
