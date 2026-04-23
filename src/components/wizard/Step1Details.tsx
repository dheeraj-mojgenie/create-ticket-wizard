import { Calendar, Clock, MapPin, Tag, Users, Image } from 'lucide-react';
import { TicketDraft, CATEGORIES } from '../../types/ticket';

type Props = {
  data: TicketDraft;
  onChange: (patch: Partial<TicketDraft>) => void;
  errors: Partial<Record<keyof TicketDraft, string>>;
};

function Field({
  label,
  error,
  children,
  required,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
  required?: boolean;
}) {
  return (
    <div className="space-y-1">
      <label className="block text-sm font-medium text-gray-700">
        {label}
        {required && <span className="text-red-500 ml-0.5">*</span>}
      </label>
      {children}
      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  );
}

const inputCls = (err?: string) =>
  `w-full px-3 py-2.5 rounded-lg border text-sm outline-none transition-all ${
    err
      ? 'border-red-300 focus:border-red-400 focus:ring-2 focus:ring-red-100'
      : 'border-gray-200 focus:border-blue-400 focus:ring-2 focus:ring-blue-50'
  }`;

export default function Step1Details({ data, onChange, errors }: Props) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-gray-900">Event Details</h2>
        <p className="text-sm text-gray-500 mt-1">Set up the core information about your event ticket.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="md:col-span-2">
          <Field label="Event Title" error={errors.title} required>
            <input
              type="text"
              placeholder="e.g. Annual Tech Conference 2026"
              value={data.title}
              onChange={e => onChange({ title: e.target.value })}
              className={inputCls(errors.title)}
            />
          </Field>
        </div>

        <div className="md:col-span-2">
          <Field label="Description" error={errors.description}>
            <textarea
              rows={3}
              placeholder="Tell attendees what to expect..."
              value={data.description}
              onChange={e => onChange({ description: e.target.value })}
              className={`${inputCls()} resize-none`}
            />
          </Field>
        </div>

        <Field label="Category" error={errors.category} required>
          <div className="relative">
            <Tag size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
            <select
              value={data.category}
              onChange={e => onChange({ category: e.target.value })}
              className={`${inputCls(errors.category)} pl-9 appearance-none bg-white`}
            >
              {CATEGORIES.map(c => (
                <option key={c} value={c} className="capitalize">
                  {c.charAt(0).toUpperCase() + c.slice(1)}
                </option>
              ))}
            </select>
          </div>
        </Field>

        <Field label="Total Capacity" error={errors.total_capacity} required>
          <div className="relative">
            <Users size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
            <input
              type="number"
              min={1}
              placeholder="500"
              value={data.total_capacity || ''}
              onChange={e => onChange({ total_capacity: parseInt(e.target.value) || 0 })}
              className={`${inputCls(errors.total_capacity)} pl-9`}
            />
          </div>
        </Field>

        <Field label="Event Date" error={errors.event_date} required>
          <div className="relative">
            <Calendar size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
            <input
              type="date"
              value={data.event_date}
              onChange={e => onChange({ event_date: e.target.value })}
              className={`${inputCls(errors.event_date)} pl-9`}
            />
          </div>
        </Field>

        <Field label="Event Time" error={errors.event_time}>
          <div className="relative">
            <Clock size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
            <input
              type="time"
              value={data.event_time}
              onChange={e => onChange({ event_time: e.target.value })}
              className={`${inputCls()} pl-9`}
            />
          </div>
        </Field>

        <div className="md:col-span-2">
          <Field label="Venue / Location" error={errors.venue} required>
            <div className="relative">
              <MapPin size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
              <input
                type="text"
                placeholder="e.g. Convention Center, New York"
                value={data.venue}
                onChange={e => onChange({ venue: e.target.value })}
                className={`${inputCls(errors.venue)} pl-9`}
              />
            </div>
          </Field>
        </div>

        <div className="md:col-span-2">
          <Field label="Cover Image URL" error={errors.cover_image_url}>
            <div className="relative">
              <Image size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
              <input
                type="url"
                placeholder="https://images.pexels.com/..."
                value={data.cover_image_url}
                onChange={e => onChange({ cover_image_url: e.target.value })}
                className={`${inputCls()} pl-9`}
              />
            </div>
          </Field>
          {data.cover_image_url && (
            <div className="mt-3 rounded-xl overflow-hidden h-40 bg-gray-100">
              <img
                src={data.cover_image_url}
                alt="Cover preview"
                className="w-full h-full object-cover"
                onError={e => {
                  (e.target as HTMLImageElement).style.display = 'none';
                }}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
