export type User = {
  id: number;
  name: string;
  email: string;
  about: string;
};

export type Contact = {
  id: number;
  contactName: string;
  secondName: string;
  phone: string;
  work: string;
  description: string;
  tags: string;
  favorite: boolean;
};

export type ContactForm = Omit<Contact, "id" | "favorite">;

export type ApiError = Error & {
  fieldErrors?: Record<string, string>;
  status?: number;
};
