export interface CompanySettings {
  id?: number;
  companyName: string;
  companyDescription: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  country: string;
  postalCode: string;
  latitude?: number;
  longitude?: number;
  googleMapsApiKey?: string;
  contactEmail: string;
  supportEmail: string;
  phone: string;
  businessHours: string;
  instagramUrl?: string;
  facebookUrl?: string;
  twitterUrl?: string;
  youtubeUrl?: string;
}