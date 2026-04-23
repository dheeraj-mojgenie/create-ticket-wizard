export type AddOnDraft = {
  id: string;
  name: string;
  description: string;
  price: number;
  max_quantity: number;
  is_required: boolean;
};

export type PricingSlabDraft = {
  id: string;
  name: string;
  description: string;
  price: number;
  currency: string;
  capacity: number;
  sale_start: string;
  sale_end: string;
  addOns: AddOnDraft[];
};

export type TicketDraft = {
  title: string;
  description: string;
  category: string;
  event_date: string;
  event_time: string;
  venue: string;
  total_capacity: number;
  cover_image_url: string;
  pricingSlabs: PricingSlabDraft[];
};

export const CATEGORIES = [
  'general',
  'conference',
  'concert',
  'sports',
  'workshop',
  'festival',
  'networking',
  'webinar',
  'exhibition',
  'other',
] as const;

export const CURRENCIES = ['USD', 'EUR', 'GBP', 'INR', 'AUD', 'CAD'] as const;
