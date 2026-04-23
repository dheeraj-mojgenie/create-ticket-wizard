import { useState } from 'react';
import { Ticket, ArrowLeft, ArrowRight, Send, CheckCircle } from 'lucide-react';
import StepIndicator from './wizard/StepIndicator';
import Step1Details from './wizard/Step1Details';
import Step2Pricing from './wizard/Step2Pricing';
import Step3Review from './wizard/Step3Review';
import { TicketDraft } from '../types/ticket';
import { supabase } from '../lib/supabase';

const STEPS = [
  { label: 'Event Details', description: 'Basic info' },
  { label: 'Pricing & Add-ons', description: 'Tiers & extras' },
  { label: 'Review', description: 'Confirm & publish' },
];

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
});

type S1Errors = Partial<Record<keyof TicketDraft, string>>;
type S2Errors = { slabs?: string };

export default function TicketWizard() {
  const [step, setStep] = useState(0);
  const [draft, setDraft] = useState<TicketDraft>(emptyDraft);
  const [s1Errors, setS1Errors] = useState<S1Errors>({});
  const [s2Errors, setS2Errors] = useState<S2Errors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState('');

  function patch(p: Partial<TicketDraft>) {
    setDraft(d => ({ ...d, ...p }));
  }

  function validateStep1(): boolean {
    const errs: S1Errors = {};
    if (!draft.title.trim()) errs.title = 'Title is required';
    if (!draft.category) errs.category = 'Category is required';
    if (!draft.event_date) errs.event_date = 'Event date is required';
    if (!draft.venue.trim()) errs.venue = 'Venue is required';
    if (!draft.total_capacity || draft.total_capacity < 1) errs.total_capacity = 'Capacity must be at least 1';
    setS1Errors(errs);
    return Object.keys(errs).length === 0;
  }

  function validateStep2(): boolean {
    const errs: S2Errors = {};
    if (draft.pricingSlabs.length === 0) {
      errs.slabs = 'Add at least one pricing tier before continuing.';
    } else {
      const invalid = draft.pricingSlabs.some(s => !s.name.trim());
      if (invalid) errs.slabs = 'All pricing tiers must have a name.';
    }
    setS2Errors(errs);
    return Object.keys(errs).length === 0;
  }

  function next() {
    if (step === 0 && !validateStep1()) return;
    if (step === 1 && !validateStep2()) return;
    setStep(s => Math.min(s + 1, STEPS.length - 1));
  }

  function back() {
    setStep(s => Math.max(s - 1, 0));
  }

  async function submit() {
    setSubmitting(true);
    setSubmitError('');
    try {
      const { data: { user } } = await supabase.auth.getUser();
      const userId = user?.id ?? '00000000-0000-0000-0000-000000000000';

      // Insert ticket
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

      for (let i = 0; i < draft.pricingSlabs.length; i++) {
        const slab = draft.pricingSlabs[i];
        const { data: slabRow, error: slabErr } = await supabase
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
          })
          .select('id')
          .single();

        if (slabErr || !slabRow) throw new Error(slabErr?.message ?? 'Failed to create pricing slab');

        const slabId = slabRow.id;

        if (slab.addOns.length > 0) {
          const { error: addOnErr } = await supabase.from('add_ons').insert(
            slab.addOns.map(ao => ({
              pricing_slab_id: slabId,
              ticket_id: ticketId,
              name: ao.name,
              description: ao.description,
              price: ao.price,
              max_quantity: ao.max_quantity,
              is_required: ao.is_required,
            }))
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
              {draft.pricingSlabs.length} pricing tier{draft.pricingSlabs.length !== 1 ? 's' : ''} and{' '}
              {draft.pricingSlabs.reduce((s, sl) => s + sl.addOns.length, 0)} add-on
              {draft.pricingSlabs.reduce((s, sl) => s + sl.addOns.length, 0) !== 1 ? 's' : ''}.
            </p>
          </div>
          <button
            onClick={() => { setSubmitted(false); setDraft(emptyDraft()); setStep(0); }}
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
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center shadow-md">
            <Ticket size={20} className="text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Create Ticket</h1>
            <p className="text-sm text-gray-500">Set up your event, pricing, and extras in 3 simple steps.</p>
          </div>
        </div>

        {/* Step indicator */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 px-6 py-5 mb-6">
          <StepIndicator steps={STEPS} current={step} />
        </div>

        {/* Step content */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 px-6 py-7 mb-6">
          {step === 0 && <Step1Details data={draft} onChange={patch} errors={s1Errors} />}
          {step === 1 && <Step2Pricing data={draft} onChange={patch} errors={s2Errors} />}
          {step === 2 && <Step3Review data={draft} />}
        </div>

        {/* Navigation */}
        <div className="flex items-center justify-between gap-4">
          <button
            onClick={back}
            disabled={step === 0}
            className="flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-gray-600 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors shadow-sm"
          >
            <ArrowLeft size={16} />
            Back
          </button>

          <div className="flex items-center gap-2 text-xs text-gray-400">
            Step {step + 1} of {STEPS.length}
          </div>

          {step < STEPS.length - 1 ? (
            <button
              onClick={next}
              className="flex items-center gap-2 px-6 py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-md transition-colors"
            >
              Continue
              <ArrowRight size={16} />
            </button>
          ) : (
            <button
              onClick={submit}
              disabled={submitting}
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
          )}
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
