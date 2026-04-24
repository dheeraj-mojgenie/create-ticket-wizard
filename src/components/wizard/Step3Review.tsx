import { Calendar, Clock, MapPin, Tag, Users, Layers, Package, Globe, PlusCircle } from 'lucide-react';
import { TicketDraft } from '../../types/ticket';

type Props = {
  data: TicketDraft;
};

const ReviewSection = ({
  title,
  icon: Icon,
  children,
  count
}: {
  title: string;
  icon: any;
  children: React.ReactNode;
  count?: number;
}) => (
  <div className="space-y-4">
    <div className="flex items-center justify-between px-1">
      <div className="flex items-center gap-2">
        <Icon size={18} className="text-blue-600" />
        <h3 className="text-sm font-bold text-gray-900 uppercase tracking-widest">{title}</h3>
      </div>
      {count !== undefined && (
        <span className="bg-blue-50 text-blue-600 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase">
          {count} items
        </span>
      )}
    </div>
    <div className="space-y-3">{children}</div>
  </div>
);

export default function Step3Review({ data }: Props) {
  const totalTicketSlabs = data.pricingSlabs.length;
  const totalAddOns = data.addOns.length;

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-xl font-bold text-gray-900">Review & Confirm</h2>
        <p className="text-sm text-gray-500 mt-1">Double-check everything before publishing your ticket.</p>
      </div>

      {/* Basic Info */}
      <div className="bg-gray-50 rounded-2xl border border-gray-100 p-6 space-y-4">
        <div className="grid grid-cols-2 gap-y-4 gap-x-6">
          <div className="flex items-center gap-3">
            <Tag size={16} className="text-gray-400" />
            <div>
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-tight">Title</p>
              <p className="text-sm font-semibold text-gray-800 truncate max-w-[140px]">{data.title || '—'}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Layers size={16} className="text-gray-400" />
            <div>
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-tight">Category</p>
              <p className="text-sm font-semibold text-gray-800">{data.category || '—'}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Calendar size={16} className="text-gray-400" />
            <div>
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-tight">Date</p>
              <p className="text-sm font-semibold text-gray-800">{data.event_date || '—'}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Clock size={16} className="text-gray-400" />
            <div>
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-tight">Time</p>
              <p className="text-sm font-semibold text-gray-800">{data.event_time || '—'}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <MapPin size={16} className="text-gray-400" />
            <div>
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-tight">Venue</p>
              <p className="text-sm font-semibold text-gray-800 truncate max-w-[140px]">{data.venue || '—'}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Users size={16} className="text-gray-400" />
            <div>
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-tight">Total Capacity</p>
              <p className="text-sm font-semibold text-gray-800">{data.total_capacity || '—'}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Ticket Pricing Slabs */}
      <ReviewSection title="Ticket Pricing" icon={Tag} count={totalTicketSlabs}>
        {data.pricingSlabs.length > 0 ? (
          data.pricingSlabs.map((slab) => (
            <div key={slab.id} className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-blue-600">{slab.name || 'Unnamed Slab'}</span>
                <span className="text-sm font-bold text-gray-900">{slab.currency} {slab.price.toFixed(2)}</span>
              </div>
              <div className="flex items-center gap-4 text-[10px] text-gray-500 font-medium whitespace-nowrap">
                <div className="flex items-center gap-1">
                  <Users size={10} />
                  <span>{slab.capacity || 'Unlimited'} seats</span>
                </div>
                {slab.sale_start && (
                  <div className="flex items-center gap-1">
                    <Calendar size={10} />
                    <span>Starts {new Date(slab.sale_start).toLocaleDateString()}</span>
                  </div>
                )}
              </div>
            </div>
          ))
        ) : (
          <p className="text-xs text-gray-400 italic px-1">No ticket pricing slabs defined.</p>
        )}
      </ReviewSection>

      {/* Add-ons with their own Slabs */}
      <ReviewSection title="Add-ons & Options" icon={Package} count={totalAddOns}>
        {data.addOns.length > 0 ? (
          data.addOns.map((ao) => (
            <div key={ao.id} className="bg-white rounded-xl border border-gray-100 overflow-hidden shadow-sm">
              <div className="bg-gray-50/80 px-4 py-2.5 border-b border-gray-100 flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold text-gray-700 uppercase tracking-tight">{ao.name || 'Unnamed Add-on'}</h4>
                  <p className="text-[10px] text-gray-400 font-medium">{ao.type}</p>
                </div>
                <Globe size={14} className="text-gray-300" />
              </div>
              <div className="p-3 space-y-2">
                {ao.slabs.map((slab) => (
                  <div key={slab.id} className="flex items-center justify-between text-xs bg-gray-50/50 rounded-lg px-3 py-1.5 border border-gray-100/50">
                    <div className="flex items-center gap-2">
                      <PlusCircle size={10} className="text-blue-400" />
                      <span className="font-semibold text-gray-600">{slab.name || 'Option'}</span>
                    </div>
                    <span className="font-bold text-gray-800">{slab.currency} {slab.price.toFixed(2)}</span>
                  </div>
                ))}
                {ao.slabs.length === 0 && (
                  <p className="text-[10px] text-gray-400 italic text-center py-1">No pricing options defined.</p>
                )}
              </div>
            </div>
          ))
        ) : (
          <p className="text-xs text-gray-400 italic px-1">No add-ons defined.</p>
        )}
      </ReviewSection>
    </div>
  );
}
