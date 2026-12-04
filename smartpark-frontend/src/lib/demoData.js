// One-click demo data (FR-1.3): 9 users (3 per persona), vehicles, 60 slots over 3 levels, pricing rules.
// Everything is created through the normal REST API and anything that already exists is skipped.
import { userApi, vehicleApi } from '../api/userApi';
import { slotApi } from '../api/slotApi';
import { pricingApi } from '../api/pricingApi';

const USERS = [
  ['Karan Mehta', 'karan@smartpark.demo', 'DRIVER', '9876500001'],
  ['Anita Rao', 'anita@smartpark.demo', 'DRIVER', '9876500002'],
  ['Rohan Verma', 'rohan@smartpark.demo', 'DRIVER', '9876500003'],
  ['Sunita Patil', 'sunita@smartpark.demo', 'OPERATOR', '9876500004'],
  ['Imran Khan', 'imran@smartpark.demo', 'OPERATOR', '9876500005'],
  ['Deepa Nair', 'deepa@smartpark.demo', 'OPERATOR', '9876500006'],
  ['Vikram Shah', 'vikram@smartpark.demo', 'MANAGER', '9876500007'],
  ['Meera Iyer', 'meera@smartpark.demo', 'MANAGER', '9876500008'],
  ['Arjun Das', 'arjun@smartpark.demo', 'MANAGER', '9876500009'],
].map(([fullName, email, userType, mobile]) => ({ fullName, email, userType, mobile }));

const VEHICLES = [
  ['MH12 AB 1234', 'CAR', 'karan@smartpark.demo'],
  ['MH01 EF 9012', 'EV', 'karan@smartpark.demo'],
  ['MH14 CD 5678', 'SUV', 'anita@smartpark.demo'],
  ['MH04 GH 3456', 'BIKE', 'rohan@smartpark.demo'],
  ['MH20 JK 7788', 'CAR', 'rohan@smartpark.demo'],
];

const RATE = { STANDARD: 30, EV: 40, DISABLED: 20, BIKE: 15 };
function buildSlots() {
  const out = [];
  for (let level = 1; level <= 3; level += 1) {
    const zones = [['A', 8], ['B', 8], ['C', 4]];
    for (const [zone, n] of zones) {
      for (let i = 1; i <= n; i += 1) {
        const code = `L${level}-${zone}${String(i).padStart(2, '0')}`;
        let slotType = 'STANDARD';
        if (zone === 'B' && i >= 7) slotType = 'EV';
        else if (zone === 'A' && i === 1) slotType = 'DISABLED';
        else if (zone === 'C' && i >= 3) slotType = 'BIKE';
        out.push({ code, level, zone, slotType, status: 'AVAILABLE', baseRatePerHour: RATE[slotType] });
      }
    }
  }
  return out;
}

const RULES = [
  { name: 'Occupancy low (<40%)', ruleType: 'OCCUPANCY', threshold: 0, multiplier: 0.8 },
  { name: 'Occupancy normal (40-70%)', ruleType: 'OCCUPANCY', threshold: 40, multiplier: 1.0 },
  { name: 'Occupancy high (70-90%)', ruleType: 'OCCUPANCY', threshold: 70, multiplier: 1.5 },
  { name: 'Occupancy critical (>90%)', ruleType: 'OCCUPANCY', threshold: 90, multiplier: 2.0 },
  { name: 'Peak hours morning', ruleType: 'TIME_OF_DAY', startHour: 8, endHour: 11, multiplier: 1.2 },
  { name: 'Peak hours evening', ruleType: 'TIME_OF_DAY', startHour: 17, endHour: 21, multiplier: 1.2 },
  { name: 'Weekend', ruleType: 'WEEKEND', multiplier: 1.1 },
  // Neutral multiplier; only carries the overstay multiplier because PricingRuleType has no OVERSTAY value.
  { name: 'Overstay penalty', ruleType: 'TIME_OF_DAY', multiplier: 1.0, overstayMultiplier: 1.5 },
].map((r) => ({ active: true, ...r }));

async function inChunks(items, size, fn) {
  for (let i = 0; i < items.length; i += size) {
    // eslint-disable-next-line no-await-in-loop
    await Promise.all(items.slice(i, i + size).map(fn));
  }
}

export async function loadDemoData(onProgress = () => {}) {
  const result = { created: 0, skipped: 0, failed: 0 };
  const tally = (ok) => {
    if (ok === true) result.created += 1;
    else if (ok === false) result.failed += 1;
    else result.skipped += 1;
  };

  onProgress('Creating users');
  let users = await userApi.list();
  for (const u of USERS) {
    if (users.some((x) => x.email === u.email)) tally(null);
    else {
      try {
        await userApi.create(u);
        tally(true);
      } catch {
        tally(false);
      }
    }
  }
  users = await userApi.list();

  onProgress('Registering vehicles');
  const vehicles = await vehicleApi.list();
  for (const [plateNumber, vehicleType, email] of VEHICLES) {
    const owner = users.find((u) => u.email === email);
    if (!owner || vehicles.some((v) => v.plateNumber === plateNumber)) tally(null);
    else {
      try {
        await vehicleApi.create({ plateNumber, vehicleType, ownerId: owner.id });
        tally(true);
      } catch {
        tally(false);
      }
    }
  }

  onProgress('Creating 60 parking slots');
  const existing = await slotApi.list();
  const codes = new Set(existing.map((s) => s.code));
  await inChunks(buildSlots(), 6, async (s) => {
    if (codes.has(s.code)) return tally(null);
    try {
      await slotApi.create(s);
      return tally(true);
    } catch {
      return tally(false);
    }
  });

  onProgress('Adding pricing rules');
  const rules = await pricingApi.rules();
  for (const r of RULES) {
    if (rules.some((x) => x.name === r.name)) tally(null);
    else {
      try {
        await pricingApi.create(r);
        tally(true);
      } catch {
        tally(false);
      }
    }
  }
  return result;
}
