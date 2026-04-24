import { useState } from 'react';
import { Ticket, Send, CheckCircle } from 'lucide-react';
import Step1Details from './wizard/Step1Details';
import Step2Pricing from './wizard/Step2Pricing';
import Step3AddOns from './wizard/Step3AddOns';
import Step3Review from './wizard/Step3Review';
import { TicketDraft } from '../types/ticket';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

const emptyDraft = (): TicketDraft => ({
  title: '',
  description: '',
  category: 'general',
  event_date: '',
  event_time: '',
  venue: '',
  total_capacity: 0,
  cover_image_url: '',
  pricingSlabs: [],
  addOns: [],
});

type S1Errors = Partial<Record<keyof TicketDraft, string>>;
type S2Errors = { slabs?: string };
type S3Errors = { addOns?: string };

export default function TicketWizard() {
  const [draft, setDraft] = useState<TicketDraft>(emptyDraft);
  const [s1Errors, setS1Errors] = useState<S1Errors>({});
  const [s2Errors, setS2Errors] = useState<S2Errors>({});
  const [s3Errors, setS3Errors] = useState<S3Errors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState('');

  function patch(p: Partial<TicketDraft>) {
    setDraft((d) => ({ ...d, ...p }));
  }

  function validateStep1(): boolean {
    const errs: S1Errors = {};
    if (!draft.title.trim()) errs.title = 'Title is required';
    if (!draft.category) errs.category = 'Category is required';
    if (!draft.event_date) errs.event_date = 'Event date is required';
    if (!draft.venue.trim()) errs.venue = 'Venue is required';
    if (!draft.total_capacity || draft.total_capacity < 1)
      errs.total_capacity = 'Capacity must be at least 1';
    setS1Errors(errs);
    return Object.keys(errs).length === 0;
  }

  function validateStep2(): boolean {
    const errs: S2Errors = {};
    if (draft.pricingSlabs.length === 0) {
      errs.slabs = 'Add at least one pricing slab before publishing.';
    } else {
      const invalid = draft.pricingSlabs.some((s) => !s.name.trim());
      if (invalid) errs.slabs = 'All pricing slabs must have a name.';
    }
    setS2Errors(errs);
    return Object.keys(errs).length === 0;
  }

  function validateStep3(): boolean {
    const errs: S3Errors = {};
    const invalidCategory = draft.addOns.some((a) => !a.name.trim());
    const invalidSlabs = draft.addOns.some((a) => a.slabs.some(s => !s.name.trim()));
    if (invalidCategory || invalidSlabs) {
      errs.addOns = 'All add-ons and their pricing options must have names.';
    }
    setS3Errors(errs);
    return Object.keys(errs).length === 0;
  }

  async function submit() {
    if (!isSupabaseConfigured || !supabase) {
      setSubmitError(
        'Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in a .env file, then restart the dev server.',
      );
      return;
    }

    const ok1 = validateStep1();
    const ok2 = validateStep2();
    const ok3 = validateStep3();
    if (!ok1 || !ok2 || !ok3) {
      setSubmitError('Please fix the highlighted fields before publishing.');
      return;
    }

    setSubmitting(true);
    setSubmitError('');
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      const userId = user?.id ?? '00000000-0000-0000-0000-000000000000';

      // 1. Insert ticket
      const { data: ticketRow, error: ticketErr } = await supabase
        .from('tickets')
        .insert({
          user_id: userId,
          title: draft.title,
          description: draft.description,
          category: draft.category,
          event_date: draft.event_date || null,
          event_time: draft.event_time || null,
          venue: draft.venue,
          total_capacity: draft.total_capacity,
          cover_image_url: draft.cover_image_url,
          status: 'published',
        })
        .select('id')
        .single();

      if (ticketErr || !ticketRow) throw new Error(ticketErr?.message ?? 'Failed to create ticket');
      const ticketId = ticketRow.id;

      // 2. Insert ticket pricing slabs
      for (let i = 0; i < draft.pricingSlabs.length; i++) {
        const slab = draft.pricingSlabs[i];
        const { error: slabErr } = await supabase
          .from('pricing_slabs')
          .insert({
            ticket_id: ticketId,
            name: slab.name,
            description: slab.description,
            price: slab.price,
            currency: slab.currency,
            capacity: slab.capacity,
            sale_start: slab.sale_start || null,
            sale_end: slab.sale_end || null,
            sort_order: i,
          });
        if (slabErr) throw new Error(slabErr.message);
      }

      // 3. Insert add-ons (independent from ticket slabs)
      for (const addon of draft.addOns) {
        if (addon.slabs.length > 0) {
          const { error: addOnErr } = await supabase.from('add_ons').insert(
            addon.slabs.map((slab) => ({
              ticket_id: ticketId,
              pricing_slab_id: null, // Decoupled from ticket tiers
              type: addon.type,
              name: `${addon.name} - ${slab.name}`,
              description: slab.description || addon.description,
              price: slab.price,
              max_quantity: slab.capacity || 1,
              is_required: false,
            })),
          );
          if (addOnErr) throw new Error(addOnErr.message);
        }
      }

      setSubmitted(true);
    } catch (e: unknown) {
      setSubmitError(e instanceof Error ? e.message : 'Something went wrong');
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl shadow-xl p-10 max-w-md w-full text-center space-y-6">
          <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto">
            <CheckCircle size={40} className="text-emerald-500" strokeWidth={1.5} />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Ticket Published!</h2>
            <p className="text-gray-500 mt-2 text-sm">
              <strong className="text-gray-800">{draft.title}</strong> is live with{' '}
              {draft.pricingSlabs.length} ticket tiers and {draft.addOns.length} add-on categories.
            </p>
          </div>
          <button
            onClick={() => { setSubmitted(false); setDraft(emptyDraft()); }}
            className="w-full py-3 px-6 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl transition-colors"
          >
            Create Another Ticket
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        {!isSupabaseConfigured && (
          <div className="mb-6 bg-amber-50 border border-amber-200 rounded-2xl px-5 py-4 text-sm text-amber-900">
            <div className="font-semibold">Supabase not configured</div>
            <div className="mt-1 text-amber-800">
              Create a <code className="px-1.5 py-0.5 bg-amber-100 rounded">.env</code> file with{' '}
              <code className="px-1.5 py-0.5 bg-amber-100 rounded">VITE_SUPABASE_URL</code> and{' '}
              <code className="px-1.5 py-0.5 bg-amber-100 rounded">VITE_SUPABASE_ANON_KEY</code>,
              then restart the dev server. You can still fill the form, but publishing is disabled.
            </div>
          </div>
        )}

        {/* Header */}
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center shadow-md">
              <Ticket size={20} className="text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Ticket Wizard</h1>
              <p className="text-sm text-gray-500">Configure ticket tiers and independent add-ons.</p>
            </div>
          </div>
          <button
            onClick={submit}
            disabled={submitting || !isSupabaseConfigured}
            className="flex items-center gap-2 px-6 py-2.5 text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl shadow-md transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {submitting ? (
              <>
                <span className="w-4 h-4 border-2 border-white/50 border-t-white rounded-full animate-spin" />
                Publishing...
              </>
            ) : (
              <>
                <Send size={16} />
                Publish Ticket
              </>
            )}
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 space-y-6">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 px-6 py-7">
              <Step1Details data={draft} onChange={patch} errors={s1Errors} />
            </div>
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 px-6 py-7">
              <Step2Pricing data={draft} onChange={patch} errors={s2Errors} />
            </div>
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 px-6 py-7">
              <Step3AddOns data={draft} onChange={patch} errors={s3Errors} />
            </div>
          </div>

          <div className="lg:col-span-5 lg:sticky lg:top-6">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 px-6 py-7">
              <Step3Review data={draft} />
            </div>
          </div>
        </div>

        {submitError && (
          <div className="mt-4 bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-700">
            {submitError}
          </div>
        )}
      </div>
    </div>
  );
}
