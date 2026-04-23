import { useState } from 'react';
import { ChevronDown, ChevronUp, Plus, Trash2 } from 'lucide-react';
import { PricingSlabDraft, AddOnDraft, CURRENCIES } from '../../types/ticket';
import AddOnRow from './AddOnRow';
import { nanoid } from '../../lib/nanoid';

type Props = {
  slab: PricingSlabDraft;
  index: number;
  onChange: (patch: Partial<PricingSlabDraft>) => void;
  onRemove: () => void;
};

const inp = `px-3 py-2.5 rounded-lg border border-gray-200 text-sm outline-none transition-all focus:border-blue-400 focus:ring-2 focus:ring-blue-50 w-full`;

export default function PricingSlabCard({ slab, index, onChange, onRemove }: Props) {
  const [expanded, setExpanded] = useState(true);

  function addAddOn() {
    const newAddOn: AddOnDraft = {
      id: nanoid(),
      name: '',
      description: '',
      price: 0,
      max_quantity: 1,
      is_required: false,
    };
    onChange({ addOns: [...slab.addOns, newAddOn] });
  }

  function updateAddOn(id: string, patch: Partial<AddOnDraft>) {
    onChange({
      addOns: slab.addOns.map(a => (a.id === id ? { ...a, ...patch } : a)),
    });
  }

  function removeAddOn(id: string) {
    onChange({ addOns: slab.addOns.filter(a => a.id !== id) });
  }

  const tierColors = [
    'from-blue-500 to-blue-600',
    'from-amber-500 to-amber-600',
    'from-emerald-500 to-emerald-600',
    'from-rose-500 to-rose-600',
    'from-sky-500 to-sky-600',
  ];
  const color = tierColors[index % tierColors.length];

  return (
    <div className="rounded-2xl border border-gray-200 overflow-hidden shadow-sm">
      {/* Header */}
      <div className={`bg-gradient-to-r ${color} p-4 flex items-center gap-3`}>
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <span className="text-white/70 text-xs font-medium uppercase tracking-wider">Tier {index + 1}</span>
            {slab.name && <span className="text-white font-semibold text-sm">— {slab.name}</span>}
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
        <div className="bg-gray-50/60 p-5 space-y-5">
          {/* Slab fields */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
            <div className="sm:col-span-4">
              <label className="text-xs font-medium text-gray-600 mb-1 block">Tier Name *</label>
              <input
                type="text"
                placeholder="e.g. Early Bird"
                value={slab.name}
                onChange={e => onChange({ name: e.target.value })}
                className={inp}
              />
            </div>
            <div className="sm:col-span-4">
              <label className="text-xs font-medium text-gray-600 mb-1 block">Description</label>
              <input
                type="text"
                placeholder="What's included?"
                value={slab.description}
                onChange={e => onChange({ description: e.target.value })}
                className={inp}
              />
            </div>
            <div className="sm:col-span-2">
              <label className="text-xs font-medium text-gray-600 mb-1 block">Price *</label>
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
            <div className="sm:col-span-2">
              <label className="text-xs font-medium text-gray-600 mb-1 block">Currency</label>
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
            <div className="sm:col-span-4">
              <label className="text-xs font-medium text-gray-600 mb-1 block">Capacity (seats)</label>
              <input
                type="number"
                min={0}
                placeholder="100"
                value={slab.capacity || ''}
                onChange={e => onChange({ capacity: parseInt(e.target.value) || 0 })}
                className={inp}
              />
            </div>
            <div className="sm:col-span-4">
              <label className="text-xs font-medium text-gray-600 mb-1 block">Sale Opens</label>
              <input
                type="datetime-local"
                value={slab.sale_start}
                onChange={e => onChange({ sale_start: e.target.value })}
                className={inp}
              />
            </div>
            <div className="sm:col-span-4">
              <label className="text-xs font-medium text-gray-600 mb-1 block">Sale Closes</label>
              <input
                type="datetime-local"
                value={slab.sale_end}
                onChange={e => onChange({ sale_end: e.target.value })}
                className={inp}
              />
            </div>
          </div>

          {/* Add-ons section */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <div>
                <h4 className="text-sm font-semibold text-gray-800">Add-ons for this tier</h4>
                <p className="text-xs text-gray-500">
                  {slab.addOns.length === 0
                    ? 'No add-ons yet — add optional extras buyers can select.'
                    : `${slab.addOns.length} add-on${slab.addOns.length > 1 ? 's' : ''} configured`}
                </p>
              </div>
              <button
                onClick={addAddOn}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors"
              >
                <Plus size={13} />
                Add Add-on
              </button>
            </div>
            <div className="space-y-2">
              {slab.addOns.map(addOn => (
                <AddOnRow
                  key={addOn.id}
                  addOn={addOn}
                  onChange={patch => updateAddOn(addOn.id, patch)}
                  onRemove={() => removeAddOn(addOn.id)}
                />
              ))}
              {slab.addOns.length === 0 && (
                <div className="border-2 border-dashed border-gray-200 rounded-xl p-4 text-center text-xs text-gray-400">
                  Click "Add Add-on" to attach extras like meals, parking, merchandise to this tier.
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
