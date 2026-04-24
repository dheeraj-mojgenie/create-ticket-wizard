import { Plus, Package } from 'lucide-react';
import { TicketDraft, AddOnDraft, ADDON_TYPES } from '../../types/ticket';
import AddOnRow from './AddOnRow';
import { nanoid } from '../../lib/nanoid';

type Props = {
    data: TicketDraft;
    onChange: (patch: Partial<TicketDraft>) => void;
    errors: { addOns?: string };
};

export default function Step3AddOns({ data, onChange, errors }: Props) {
    function addAddOn() {
        const newAddOn: AddOnDraft = {
            id: nanoid(),
            type: ADDON_TYPES[0],
            name: '',
            description: '',
            slabs: [], // Start with no pricing options
        };
        onChange({ addOns: [...data.addOns, newAddOn] });
    }

    function updateAddOn(id: string, patch: Partial<AddOnDraft>) {
        onChange({
            addOns: data.addOns.map(a => (a.id === id ? { ...a, ...patch } : a)),
        });
    }

    function removeAddOn(id: string) {
        onChange({ addOns: data.addOns.filter(a => a.id !== id) });
    }

    return (
        <div className="space-y-8">
            <div className="flex items-start justify-between gap-4">
                <div>
                    <h2 className="text-xl font-bold text-gray-900">Add-ons & Extras</h2>
                    <p className="text-sm text-gray-500 mt-1">
                        Define additional items attendees can purchase (e.g. Food, Transport, Workshops).
                        Each add-on can have its own pricing slabs.
                    </p>
                </div>
                <button
                    onClick={addAddOn}
                    className="flex-shrink-0 flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-sm transition-colors"
                >
                    <Plus size={16} />
                    Add Add-on
                </button>
            </div>

            {errors.addOns && (
                <p className="text-sm text-red-500">{errors.addOns}</p>
            )}

            <div className="space-y-6">
                {data.addOns.map(ao => (
                    <AddOnRow
                        key={ao.id}
                        addOn={ao}
                        onChange={patch => updateAddOn(ao.id, patch)}
                        onRemove={() => removeAddOn(ao.id)}
                    />
                ))}

                {data.addOns.length === 0 && (
                    <div className="border-2 border-dashed border-gray-200 rounded-2xl p-10 text-center bg-gray-50/50">
                        <div className="w-12 h-12 rounded-2xl bg-white flex items-center justify-center mx-auto mb-3 shadow-sm">
                            <Package size={22} className="text-gray-300" />
                        </div>
                        <p className="text-sm font-semibold text-gray-500 uppercase tracking-widest">No Add-ons Yet</p>
                        <p className="text-xs text-gray-400 mt-2 max-w-xs mx-auto">
                            Click the button above to add your first add-on category with its own tiered pricing.
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
}
