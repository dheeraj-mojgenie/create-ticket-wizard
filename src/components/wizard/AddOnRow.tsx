import { Plus, Trash2 } from 'lucide-react';
import { AddOnDraft, ADDON_TYPES, PricingSlabDraft, CURRENCIES } from '../../types/ticket';
import { nanoid } from '../../lib/nanoid';

type Props = {
  addOn: AddOnDraft;
  onChange: (patch: Partial<AddOnDraft>) => void;
  onRemove: () => void;
};

const inp = `px-3 py-2 rounded-lg border border-gray-200 text-sm outline-none transition-all focus:border-blue-400 focus:ring-2 focus:ring-blue-50 w-full bg-white`;

function newSlab(): PricingSlabDraft {
  return {
    id: nanoid(),
    name: '',
    description: '',
    price: 0,
    currency: 'USD',
    capacity: 0,
    sale_start: '',
    sale_end: '',
  };
}

export default function AddOnRow({ addOn, onChange, onRemove }: Props) {
  function addSlab() {
    onChange({ slabs: [...addOn.slabs, newSlab()] });
  }

  function updateSlab(id: string, patch: Partial<PricingSlabDraft>) {
    onChange({
      slabs: addOn.slabs.map(s => (s.id === id ? { ...s, ...patch } : s)),
    });
  }

  function removeSlab(id: string) {
    onChange({ slabs: addOn.slabs.filter(s => s.id !== id) });
  }

  return (
    <div className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Type */}
          <div>
            <label className="text-xs text-gray-500 font-bold uppercase tracking-wider mb-1.5 block">Add-on Type *</label>
            <select
              value={addOn.type}
              onChange={e => onChange({ type: e.target.value as AddOnDraft['type'] })}
              className={inp}
            >
              {ADDON_TYPES.map(t => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>

          {/* Name */}
          <div>
            <label className="text-xs text-gray-500 font-bold uppercase tracking-wider mb-1.5 block">Add-on Name *</label>
            <input
              type="text"
              placeholder="e.g. Lunch Package"
              value={addOn.name}
              onChange={e => onChange({ name: e.target.value })}
              className={inp}
            />
          </div>
        </div>

        <button
          onClick={onRemove}
          className="p-2 rounded-lg text-gray-300 hover:text-red-500 hover:bg-red-50 transition-colors"
          title="Remove entire add-on"
        >
          <Trash2 size={18} />
        </button>
      </div>

      {/* Description */}
      <div>
        <label className="text-xs text-gray-500 font-bold uppercase tracking-wider mb-1.5 block">Description</label>
        <textarea
          placeholder="Briefly describe what this add-on category covers..."
          value={addOn.description}
          onChange={e => onChange({ description: e.target.value })}
          className={`${inp} resize-none h-16`}
        />
      </div>

      {/* Internal Slabs Section */}
      <div className="border-t border-gray-100 pt-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h4 className="text-sm font-bold text-gray-800">Pricing Options (Slabs)</h4>
            <p className="text-xs text-gray-500">Define different versions or tiers for this add-on.</p>
          </div>
          <button
            onClick={addSlab}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors border border-blue-100"
          >
            <Plus size={14} />
            Add Option
          </button>
        </div>

        <div className="space-y-3">
          {addOn.slabs.map((slab) => (
            <div key={slab.id} className="bg-gray-50/50 rounded-xl border border-gray-100 p-4 relative group">
              <button
                onClick={() => removeSlab(slab.id)}
                className="absolute top-4 right-4 text-gray-300 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all"
              >
                <Trash2 size={14} />
              </button>

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 pr-6">
                <div className="sm:col-span-4">
                  <label className="text-[10px] font-bold text-gray-400 uppercase mb-1 block">Option Name *</label>
                  <input
                    type="text"
                    placeholder="e.g. Veg / Non-Veg"
                    value={slab.name}
                    onChange={e => updateSlab(slab.id, { name: e.target.value })}
                    className={inp}
                  />
                </div>
                <div className="sm:col-span-3">
                  <label className="text-[10px] font-bold text-gray-400 uppercase mb-1 block">Price *</label>
                  <input
                    type="number"
                    min={0}
                    step={0.01}
                    placeholder="0.00"
                    value={slab.price || ''}
                    onChange={e => updateSlab(slab.id, { price: parseFloat(e.target.value) || 0 })}
                    className={inp}
                  />
                </div>
                <div className="sm:col-span-3">
                  <label className="text-[10px] font-bold text-gray-400 uppercase mb-1 block">Currency</label>
                  <select
                    value={slab.currency}
                    onChange={e => updateSlab(slab.id, { currency: e.target.value })}
                    className={inp}
                  >
                    {CURRENCIES.map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="text-[10px] font-bold text-gray-400 uppercase mb-1 block">Qty</label>
                  <input
                    type="number"
                    min={1}
                    placeholder="1"
                    value={slab.capacity || ''}
                    onChange={e => updateSlab(slab.id, { capacity: parseInt(e.target.value) || 1 })}
                    className={inp}
                  />
                </div>
                <div className="sm:col-span-6">
                  <label className="text-[10px] font-bold text-gray-400 uppercase mb-1 block">Sale Starts</label>
                  <input
                    type="datetime-local"
                    value={slab.sale_start}
                    onChange={e => updateSlab(slab.id, { sale_start: e.target.value })}
                    className={inp}
                  />
                </div>
                <div className="sm:col-span-6">
                  <label className="text-[10px] font-bold text-gray-400 uppercase mb-1 block">Sale Ends</label>
                  <input
                    type="datetime-local"
                    value={slab.sale_end}
                    onChange={e => updateSlab(slab.id, { sale_end: e.target.value })}
                    className={inp}
                  />
                </div>
              </div>
            </div>
          ))}

          {addOn.slabs.length === 0 && (
            <div className="text-center py-6 border border-dashed border-gray-200 rounded-xl bg-gray-50/50">
              <p className="text-xs text-gray-400 italic">No pricing options added yet. Click "Add Option" to define a price.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
