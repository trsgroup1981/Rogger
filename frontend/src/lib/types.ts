export interface TextileProduct {
  id: number;
  title: string;
  slug: string;
  category: string;
  short_description: string;
  description: string;
  fabric_composition: string;
  gsm: string;
  moq: string;
  lead_time: string;
  origin: string;
  image_url: string;
  featured: number;
  created_at: string;
}

export interface Article {
  id: number;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  category: string;
  date_label: string;
  read_time: string;
  image_url: string;
  created_at: string;
}

export interface Testimonial {
  id: number;
  name: string;
  role: string;
  vertical: string;
  quote: string;
  rating: number;
  result: string;
  image_url: string;
  created_at: string;
}

export interface Inquiry {
  id: number;
  name: string;
  email: string;
  phone: string;
  vertical: string;
  subject: string;
  message: string;
  product_id: number | null;
  product_title?: string | null;
  status: 'new' | 'in_progress' | 'resolved';
  created_at: string;
}

export const CONTACT_INFO = {
  email: 'roggerapperales@gmail.com',
  phoneDisplay: '+91 96060 53192',
  phoneRaw: '9606053192',
  phoneHref: 'tel:+919606053192',
  whatsappHref: 'https://wa.me/919606053192',
  address: '#5, 2nd Floor, 4th Stage, 3rd Block, Basaveshwaranagar, Bengaluru, Karnataka 560079',
  mapsHref: 'https://maps.google.com/?q=Basaveshwaranagar,Bengaluru,Karnataka'
};
