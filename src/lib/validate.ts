import type { Field, FormDef, FormValues } from "./form-types";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE = /^(\+?91[\s-]?)?[6-9]\d{9}$/;
const MAX_TEXT = 4000;

export function isVisible(field: Field, values: FormValues) {
  if (!field.showIf) return true;
  return values[field.showIf.field] === field.showIf.equals;
}

export function allFields(def: FormDef) {
  return def.sections.flatMap((s) => s.fields);
}

function isEmpty(v: string | string[] | undefined) {
  return v === undefined || (Array.isArray(v) ? v.length === 0 : v.trim() === "");
}

export function validateField(field: Field, value: string | string[] | undefined): string | null {
  if (isEmpty(value)) {
    if (!field.required) return null;
    if (field.type === "consent") return "Please confirm to continue.";
    if (field.type === "checkbox") return "Please choose at least one option.";
    if (field.type === "radio") return "Please choose an option.";
    return "This field is required.";
  }

  if (field.type === "checkbox") {
    if (!Array.isArray(value)) return "Invalid selection.";
    if (field.options && value.some((v) => !field.options!.includes(v))) return "Invalid selection.";
    return null;
  }

  if (typeof value !== "string") return "Invalid value.";
  const v = value.trim();
  if (v.length > MAX_TEXT) return "This is too long.";

  switch (field.type) {
    case "email":
      return EMAIL.test(v) ? null : "Please enter a valid email address.";
    case "tel":
      return PHONE.test(v.replace(/\s/g, "")) ? null : "Please enter a valid 10-digit mobile number.";
    case "number":
      return /^\d+$/.test(v) ? null : "Please enter a whole number.";
    case "url":
      return /^(https?:\/\/)?[\w-]+(\.[\w-]+)+\S*$/i.test(v) ? null : "Please enter a valid website.";
    case "date":
      return /^\d{4}-\d{2}-\d{2}$/.test(v) ? null : "Please enter a valid date.";
    case "radio":
      return field.options?.includes(v) ? null : "Invalid selection.";
    case "consent":
      return v === "yes" ? null : "Invalid value.";
  }
  return null;
}

/** Validates and returns only known, visible fields (drops anything unexpected). */
export function validateForm(def: FormDef, input: unknown) {
  const raw = (input && typeof input === "object" ? input : {}) as FormValues;
  const errors: Record<string, string> = {};
  const clean: FormValues = {};

  for (const field of allFields(def)) {
    if (!isVisible(field, raw)) continue;
    const value = raw[field.name];
    const error = validateField(field, value);
    if (error) errors[field.name] = error;
    else if (!isEmpty(value)) clean[field.name] = Array.isArray(value) ? value : value!.trim();
  }

  return { ok: Object.keys(errors).length === 0, errors, values: clean };
}
