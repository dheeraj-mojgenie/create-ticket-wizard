import { Calendar, Clock, MapPin, Tag, Users, Layers, Package } from 'lucide-react';
import { TicketDraft } from '../../types/ticket';

type Props = {
  data: TicketDraft;
};

function Badge({ children, color }: { children: React.ReactNode; color: string }) {
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${color}`}>
      {children}
    </span>
  );
}

function Row({ icon, label, value }: { icon: React.ReactNode; label: string; value: string | number }) {
  return (
    <div className="flex items-start gap-3">
      <div className="mt-0.5 text-gray-400">{icon}</div>
      <div>
        <p className="text-xs text-gray-500">{label}</p>
        <p className="text-sm font-medium text-gray-800">{value || '—'}</p>
      </div>
    </div>
  );
}

const tierColors = [
  'bg-blue-100 text-blue-700',
  'bg-amber-100 text-amber-700',
  'bg-emerald-100 text-emerald-700',
  'bg-rose-100 text-rose-700',
  'bg-sky-100 text-sky-700',
];

export default function Step3Review({ data }: Props) {
  const totalAddOns = data.pricingSlabs.reduce((sum, s) => sum + s.addOns.length, 0);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-gray-900">Review & Confirm</h2>
        <p className="text-sm text-gray-500 mt-1">Double-check everything before publishing your ticket.</p>
      </div>

      {/* Cover image */}
      {data.cover_image_url && (
        <div className="rounded-2xl overflow-hidden h-48 bg-gray-100">
          <img src={data.cover_image_url} alt="Event cover" className="w-full h-full object-cover" />
        </div>
      )}

      {/* Event details */}
      <div className="bg-gray-50 rounded-2xl p-5 space-y-4">
        <h3 className="text-sm font-bold text-gray-700 uppercase tracking-wider">Event Details</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Row icon={<Tag size={15} />} label="Title" value={data.title} />
          <Row icon={<Tag size={15} />} label="Category" value={data.category} />
          <Row icon={<Calendar size={15} />} label="Date" value={data.event_date} />
          <Row icon={<Clock size={15} />} label="Time" value={data.event_time} />
          <Row icon={<MapPin size={15} />} label="Venue" value={data.venue} />
          <Row icon={<Users size={15} />} label="Total Capacity" value={data.total_capacity} />
        </div>
        {data.description && (
          <div>
            <p className="text-xs text-gray-500 mb-1">Description</p>
            <p className="text-sm text-gray-700">{data.description}</p>
          </div>
        )}
      </div>

      {/* Pricing slabs */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-gray-700 uppercase tracking-wider">Pricing Tiers</h3>
          <div className="flex gap-2">
            <Badge color="bg-blue-50 text-blue-600">
              <Layers size={11} className="mr-1" />
              {data.pricingSlabs.length} tier{data.pricingSlabs.length !== 1 ? 's' : ''}
            </Badge>
            {totalAddOns > 0 && (
              <Badge color="bg-emerald-50 text-emerald-600">
                <Package size={11} className="mr-1" />
                {totalAddOns} add-on{totalAddOns !== 1 ? 's' : ''}
              </Badge>
            )}
          </div>
        </div>

        {data.pricingSlabs.length === 0 && (
          <p className="text-sm text-gray-400 italic">No pricing tiers added.</p>
        )}

        {data.pricingSlabs.map((slab, i) => (
          <div key={slab.id} className="border border-gray-200 rounded-2xl overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 bg-gray-50">
              <div className="flex items-center gap-2">
                <Badge color={tierColors[i % tierColors.length]}>Tier {i + 1}</Badge>
                <span className="text-sm font-semibold text-gray-800">{slab.name || 'Unnamed tier'}</span>
              </div>
              <span className="text-sm font-bold text-gray-900">
                {slab.currency} {slab.price.toFixed(2)}
              </span>
            </div>
            <div className="px-4 py-3 grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs text-gray-600">
              {slab.description && (
                <div className="col-span-2 sm:col-span-3">
                  <span className="text-gray-400">Includes: </span>
                  {slab.description}
                </div>
              )}
              <div>
                <span className="text-gray-400">Capacity: </span>
                <span className="font-medium">{slab.capacity || '—'}</span>
              </div>
              {slab.sale_start && (
                <div>
                  <span className="text-gray-400">Opens: </span>
                  <span className="font-medium">{new Date(slab.sale_start).toLocaleDateString()}</span>
                </div>
              )}
              {slab.sale_end && (
                <div>
                  <span className="text-gray-400">Closes: </span>
                  <span className="font-medium">{new Date(slab.sale_end).toLocaleDateString()}</span>
                </div>
              )}
            </div>
            {slab.addOns.length > 0 && (
              <div className="border-t border-gray-100 px-4 py-3">
                <p className="text-xs font-medium text-gray-500 mb-2">Add-ons</p>
                <div className="flex flex-wrap gap-2">
                  {slab.addOns.map(ao => (
                    <div key={ao.id} className="flex items-center gap-1.5 bg-white border border-gray-200 rounded-lg px-2.5 py-1 text-xs">
                      <Package size={11} className="text-gray-400" />
                      <span className="font-medium text-gray-700">{ao.name || 'Unnamed'}</span>
                      <span className="text-gray-400">
                        {ao.price > 0 ? `+$${ao.price.toFixed(2)}` : 'Free'}
                      </span>
                      {ao.is_required && (
                        <span className="text-red-500 font-semibold">Required</span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
