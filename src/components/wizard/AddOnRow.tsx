import { Trash2, GripVertical } from 'lucide-react';
import { AddOnDraft } from '../../types/ticket';

type Props = {
  addOn: AddOnDraft;
  onChange: (patch: Partial<AddOnDraft>) => void;
  onRemove: () => void;
};

const inp = `px-3 py-2 rounded-lg border border-gray-200 text-sm outline-none transition-all focus:border-blue-400 focus:ring-2 focus:ring-blue-50 w-full`;

export default function AddOnRow({ addOn, onChange, onRemove }: Props) {
  return (
    <div className="bg-white border border-gray-100 rounded-xl p-4 shadow-sm group">
      <div className="flex items-start gap-3">
        <div className="mt-1 text-gray-300 cursor-grab">
          <GripVertical size={16} />
        </div>
        <div className="flex-1 grid grid-cols-1 sm:grid-cols-12 gap-3">
          <div className="sm:col-span-4">
            <label className="text-xs text-gray-500 font-medium mb-1 block">Add-on Name *</label>
            <input
              type="text"
              placeholder="e.g. Lunch Voucher"
              value={addOn.name}
              onChange={e => onChange({ name: e.target.value })}
              className={inp}
            />
          </div>
          <div className="sm:col-span-4">
            <label className="text-xs text-gray-500 font-medium mb-1 block">Description</label>
            <input
              type="text"
              placeholder="Short description..."
              value={addOn.description}
              onChange={e => onChange({ description: e.target.value })}
              className={inp}
            />
          </div>
          <div className="sm:col-span-2">
            <label className="text-xs text-gray-500 font-medium mb-1 block">Price ($)</label>
            <input
              type="number"
              min={0}
              step={0.01}
              placeholder="0.00"
              value={addOn.price || ''}
              onChange={e => onChange({ price: parseFloat(e.target.value) || 0 })}
              className={inp}
            />
          </div>
          <div className="sm:col-span-2">
            <label className="text-xs text-gray-500 font-medium mb-1 block">Max Qty</label>
            <input
              type="number"
              min={1}
              placeholder="1"
              value={addOn.max_quantity || ''}
              onChange={e => onChange({ max_quantity: parseInt(e.target.value) || 1 })}
              className={inp}
            />
          </div>
          <div className="sm:col-span-12 flex items-center gap-2">
            <input
              type="checkbox"
              id={`req-${addOn.id}`}
              checked={addOn.is_required}
              onChange={e => onChange({ is_required: e.target.checked })}
              className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
            />
            <label htmlFor={`req-${addOn.id}`} className="text-xs text-gray-600">
              Required — attendee must select this add-on
            </label>
          </div>
        </div>
        <button
          onClick={onRemove}
          className="mt-1 p-1.5 rounded-lg text-gray-300 hover:text-red-400 hover:bg-red-50 transition-colors"
        >
          <Trash2 size={15} />
        </button>
      </div>
    </div>
  );
}
