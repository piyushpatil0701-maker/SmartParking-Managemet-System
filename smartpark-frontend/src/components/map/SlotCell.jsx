import { Accessibility, Bike, Zap } from 'lucide-react';
import { shortCode, SLOT_TYPE_LABEL } from '../../lib/format';

const LABEL = { FREE: 'Free', RESERVED: 'Reserved', OCCUPIED: 'Occupied', BLOCKED: 'Blocked' };
const ICON = { EV: Zap, DISABLED: Accessibility, BIKE: Bike };

// Colour and a text label both carry the state (PRD UX principle 1). Free EV slots use the EV blue.
export default function SlotCell({ slot, state, selected, onSelect }) {
  const tone = state === 'FREE' && slot.slotType === 'EV' ? 'ev' : state.toLowerCase();
  const Icon = ICON[slot.slotType];
  return (
    <button
      type="button"
      className={`slot s-${tone}${selected ? ' selected' : ''}`}
      onClick={() => onSelect(slot)}
      aria-pressed={selected}
      aria-label={`${slot.code}, ${LABEL[state]}, ${SLOT_TYPE_LABEL[slot.slotType]}`}
    >
      <span className="slot-code">
        {shortCode(slot.code)}
        {Icon && <Icon size={12} aria-hidden="true" />}
      </span>
      <span className="slot-state">{LABEL[state]}</span>
    </button>
  );
}
