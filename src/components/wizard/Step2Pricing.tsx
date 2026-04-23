import { Plus, Layers } from 'lucide-react';
import { TicketDraft, PricingSlabDraft } from '../../types/ticket';
import PricingSlabCard from './PricingSlabCard';
import { nanoid } from '../../lib/nanoid';

type Props = {
  data: TicketDraft;
  onChange: (patch: Partial<TicketDraft>) => void;
  errors: { slabs?: string };
};

function newSlab(index: number): PricingSlabDraft {
  return {
    id: nanoid(),
    name: '',
    description: '',
    price: 0,
    currency: 'USD',
    capacity: 0,
    sale_start: '',
    sale_end: '',
    addOns: [],
  };
}

export default function Step2Pricing({ data, onChange, errors }: Props) {
  function addSlab() {
    onChange({ pricingSlabs: [...data.pricingSlabs, newSlab(data.pricingSlabs.length)] });
  }

  function updateSlab(id: string, patch: Partial<PricingSlabDraft>) {
    onChange({
      pricingSlabs: data.pricingSlabs.map(s => (s.id === id ? { ...s, ...patch } : s)),
    });
  }

  function removeSlab(id: string) {
    onChange({ pricingSlabs: data.pricingSlabs.filter(s => s.id !== id) });
  }

  const totalCapacity = data.pricingSlabs.reduce((sum, s) => sum + (s.capacity || 0), 0);
  const overCapacity = data.total_capacity > 0 && totalCapacity > data.total_capacity;

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Pricing Tiers & Add-ons</h2>
          <p className="text-sm text-gray-500 mt-1">
            Create pricing slabs for your ticket. Attach optional add-ons directly to each tier.
          </p>
        </div>
        <button
          onClick={addSlab}
          className="flex-shrink-0 flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-sm transition-colors"
        >
          <Plus size={16} />
          Add Tier
        </button>
      </div>

      {/* Capacity summary */}
      {data.total_capacity > 0 && data.pricingSlabs.length > 0 && (
        <div
          className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm ${
            overCapacity ? 'bg-red-50 text-red-700 border border-red-200' : 'bg-blue-50 text-blue-700 border border-blue-100'
          }`}
        >
          <Layers size={16} className="flex-shrink-0" />
          <span>
            Tier capacity total: <strong>{totalCapacity}</strong> / <strong>{data.total_capacity}</strong> seats
            {overCapacity && ' — exceeds event capacity!'}
          </span>
        </div>
      )}

      {errors.slabs && (
        <p className="text-sm text-red-500">{errors.slabs}</p>
      )}

      <div className="space-y-4">
        {data.pricingSlabs.map((slab, i) => (
          <PricingSlabCard
            key={slab.id}
            slab={slab}
            index={i}
            onChange={patch => updateSlab(slab.id, patch)}
            onRemove={() => removeSlab(slab.id)}
          />
        ))}

        {data.pricingSlabs.length === 0 && (
          <button
            onClick={addSlab}
            className="w-full border-2 border-dashed border-gray-200 hover:border-blue-300 hover:bg-blue-50/50 rounded-2xl p-8 flex flex-col items-center gap-3 text-gray-400 hover:text-blue-500 transition-all group"
          >
            <div className="w-12 h-12 rounded-2xl bg-gray-100 group-hover:bg-blue-100 flex items-center justify-center transition-colors">
              <Plus size={22} />
            </div>
            <div className="text-center">
              <p className="font-semibold text-sm">Add your first pricing tier</p>
              <p className="text-xs mt-1">e.g. Early Bird, General, VIP</p>
            </div>
          </button>
        )}
      </div>

      {/* Helper tip */}
      {data.pricingSlabs.length > 0 && (
        <div className="bg-amber-50 border border-amber-100 rounded-xl p-4 text-xs text-amber-700">
          <strong>Tip:</strong> Add-ons are scoped per tier — expand any tier above to attach extras (meals, parking,
          merchandise) that buyers of that tier can select.
        </div>
      )}
    </div>
  );
}
