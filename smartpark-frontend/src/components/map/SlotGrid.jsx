import { useMemo } from 'react';
import SlotCell from './SlotCell';

export default function SlotGrid({ slots, liveById, selectedId, onSelect }) {
  const levels = useMemo(() => {
    const byLevel = new Map();
    for (const s of slots) {
      if (!byLevel.has(s.level)) byLevel.set(s.level, new Map());
      const zones = byLevel.get(s.level);
      const z = s.zone || '–';
      if (!zones.has(z)) zones.set(z, []);
      zones.get(z).push(s);
    }
    return [...byLevel.entries()]
      .sort((a, b) => a[0] - b[0])
      .map(([level, zones]) => ({
        level,
        zones: [...zones.entries()]
          .sort((a, b) => String(a[0]).localeCompare(String(b[0])))
          .map(([zone, list]) => ({ zone, list: list.sort((a, b) => a.code.localeCompare(b.code)) })),
      }));
  }, [slots]);

  return (
    <div className="lot">
      {levels.map(({ level, zones }) => (
        <section key={level} className="level" aria-label={`Level ${level}`}>
          <h3 className="level-title">Level {level}</h3>
          {zones.map(({ zone, list }) => (
            <div className="zone" key={zone}>
              <div className="zone-name">Zone {zone}</div>
              <div className="slot-row">
                {list.map((s) => (
                  <SlotCell key={s.id} slot={s} state={liveById.get(s.id) || 'FREE'} selected={selectedId === s.id} onSelect={onSelect} />
                ))}
              </div>
            </div>
          ))}
        </section>
      ))}
    </div>
  );
}
