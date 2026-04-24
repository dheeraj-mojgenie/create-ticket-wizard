export const ADDON_TYPES = [
  'Food & Beverage',
  'Transport',
  'Merchandise',
  'Accommodation',
  'Activity',
  'Workshop',
  'Other',
] as const;

export type AddOnType = typeof ADDON_TYPES[number];

export type PricingSlabDraft = {
  id: string;
  name: string;
  description: string;
  price: number;
  currency: string;
  capacity: number;
  sale_start: string;
  sale_end: string;
};

export type AddOnDraft = {
  id: string;
  type: AddOnType;
  name: string;
  description: string;
  /** Add-ons now have their own independent list of pricing slabs/options */
  slabs: PricingSlabDraft[];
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
  /** Slabs for the main ticket (General Admission, VIP, etc.) */
  pricingSlabs: PricingSlabDraft[];
  /** List of add-ons, each containing its own internal slabs */
  addOns: AddOnDraft[];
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
