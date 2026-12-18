export type Role = "customer" | "staff" | "admin";

export type LoanType = "personal" | "business" | "emergency";

export type ApplicationStatus = "submitted" | "in_review" | "approved" | "declined";

export type Profile = {
  id: string;
  full_name: string;
  phone: string | null;
  role: Role;
  created_at: string;
};

export type LoanApplication = {
  id: string;
  user_id: string;
  full_name: string;
  email: string;
  phone: string | null;
  loan_type: LoanType;
  amount: number;
  term_months: number;
  purpose: string;
  status: ApplicationStatus;
  created_at: string;
  updated_at: string;
};

export type BlogPost = {
  id?: string;
  slug: string;
  date: string;
  title: string;
  excerpt: string;
  content: string;
  category: string;
  readingTime: number;
  image: string;
  alt: string;
};

export type BlogPostRecord = {
  id: string;
  title: string;
  excerpt: string;
  content: string;
  category: string;
  reading_time: number;
  image_url: string;
  alt: string;
  published_at: string;
  created_at: string;
};
