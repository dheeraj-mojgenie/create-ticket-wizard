import { useState } from 'react';
import { ChevronDown, ChevronUp, Trash2 } from 'lucide-react';
import { PricingSlabDraft, CURRENCIES } from '../../types/ticket';

type Props = {
  slab: PricingSlabDraft;
  index: number;
  onChange: (patch: Partial<PricingSlabDraft>) => void;
  onRemove: () => void;
};

const inp = `px-3 py-2.5 rounded-lg border border-gray-200 text-sm outline-none transition-all focus:border-blue-400 focus:ring-2 focus:ring-blue-50 w-full`;

export default function PricingSlabCard({
  slab,
  index,
  onChange,
  onRemove
}: Props) {
  const [expanded, setExpanded] = useState(true);

  const slabColors = [
    'from-blue-500 to-blue-600',
    'from-amber-500 to-amber-600',
    'from-emerald-500 to-emerald-600',
    'from-rose-500 to-rose-600',
    'from-sky-500 to-sky-600',
  ];
  const color = slabColors[index % slabColors.length];

  return (
    <div className="rounded-2xl border border-gray-200 overflow-hidden shadow-sm bg-white">
      {/* Header */}
      <div className={`bg-gradient-to-r ${color} p-4 flex items-center gap-3`}>
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <span className="text-white/70 text-[10px] font-bold uppercase tracking-widest">Pricing Slab {index + 1}</span>
            {slab.name && <span className="text-white font-bold text-sm tracking-tight">— {slab.name}</span>}
          </div>
          {slab.price > 0 && (
            <p className="text-white text-xl font-bold mt-0.5">
              {slab.currency} {slab.price.toFixed(2)}
            </p>
          )}
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={() => setExpanded(v => !v)}
            className="p-2 rounded-lg bg-white/20 hover:bg-white/30 text-white transition-colors"
          >
            {expanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </button>
          <button
            onClick={onRemove}
            className="p-2 rounded-lg bg-white/20 hover:bg-red-500 text-white transition-colors"
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>

      {expanded && (
        <div className="p-5 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
            <div className="sm:col-span-6">
              <label className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1.5 block">Slab Name *</label>
              <input
                type="text"
                placeholder="e.g. VIP Access, Early Bird"
                value={slab.name}
                onChange={e => onChange({ name: e.target.value })}
                className={inp}
              />
            </div>
            <div className="sm:col-span-6">
              <label className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1.5 block">Description</label>
              <input
                type="text"
                placeholder="Briefly explain what's included..."
                value={slab.description}
                onChange={e => onChange({ description: e.target.value })}
                className={inp}
              />
            </div>
            <div className="sm:col-span-3">
              <label className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1.5 block">Price *</label>
              <input
                type="number"
                min={0}
                step={0.01}
                placeholder="0.00"
                value={slab.price || ''}
                onChange={e => onChange({ price: parseFloat(e.target.value) || 0 })}
                className={inp}
              />
            </div>
            <div className="sm:col-span-3">
              <label className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1.5 block">Currency</label>
              <select
                value={slab.currency}
                onChange={e => onChange({ currency: e.target.value })}
                className={`${inp} bg-white`}
              >
                {CURRENCIES.map(c => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-3">
              <label className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1.5 block">Capacity</label>
              <input
                type="number"
                min={0}
                placeholder="Unlimited"
                value={slab.capacity || ''}
                onChange={e => onChange({ capacity: parseInt(e.target.value) || 0 })}
                className={inp}
              />
            </div>
            <div className="sm:col-span-6">
              <label className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1.5 block">Sales Start</label>
              <input
                type="datetime-local"
                value={slab.sale_start}
                onChange={e => onChange({ sale_start: e.target.value })}
                className={inp}
              />
            </div>
            <div className="sm:col-span-6">
              <label className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1.5 block">Sales End</label>
              <input
                type="datetime-local"
                value={slab.sale_end}
                onChange={e => onChange({ sale_end: e.target.value })}
                className={inp}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
