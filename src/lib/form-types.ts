export type FieldType =
  | "text"
  | "email"
  | "tel"
  | "number"
  | "date"
  | "url"
  | "textarea"
  | "radio"
  | "checkbox"
  | "consent";

export type Field = {
  name: string;
  label: string;
  type: FieldType;
  required?: boolean;
  options?: string[];
  placeholder?: string;
  help?: string;
  /** Half-width on desktop. */
  half?: boolean;
  /** Render as prefixed rupee amount. */
  rupee?: boolean;
  /** Only shown (and validated) when another field has this value. */
  showIf?: { field: string; equals: string };
};

export type FormSection = {
  title?: string;
  fields: Field[];
};

export type FormDef = {
  id: string;
  /** Short code used in the application ID, e.g. VOL → ASV-VOL-7K2QD */
  code: string;
  title: string;
  eyebrow: string;
  heading: string;
  intro: string[];
  note?: string;
  highlights?: { title: string; text: string }[];
  sections: FormSection[];
  submitLabel: string;
  success: { title: string; text: string };
  /** Fields echoed back on the confirmation screen. */
  summary?: { label: string; field: string }[];
};

export type FormValues = Record<string, string | string[]>;
