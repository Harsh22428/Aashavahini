"use client";

import { useRef, useState } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";
import type { Field, FormDef, FormValues } from "@/lib/form-types";
import { allFields, isVisible, validateField, validateForm } from "@/lib/validate";
import { buttonClass, cx, TextLink } from "./ui";

export function DynamicForm({ def }: { def: FormDef }) {
  const [values, setValues] = useState<FormValues>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<"idle" | "sending" | "done">("idle");
  const [serverError, setServerError] = useState<string | null>(null);
  const [reference, setReference] = useState<string>("");
  const formRef = useRef<HTMLFormElement>(null);
  const hpRef = useRef<HTMLInputElement>(null);

  const set = (field: Field, value: string | string[]) => {
    setValues((v) => ({ ...v, [field.name]: value }));
    if (errors[field.name]) {
      setErrors((e) => {
        const rest = { ...e };
        delete rest[field.name];
        return rest;
      });
    }
  };

  const onBlur = (field: Field) => {
    const err = validateField(field, values[field.name]);
    if (err && values[field.name] !== undefined) setErrors((e) => ({ ...e, [field.name]: err }));
  };

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setServerError(null);
    const result = validateForm(def, values);
    if (!result.ok) {
      setErrors(result.errors);
      focusFirstError(result.errors);
      return;
    }
    setStatus("sending");
    try {
      const res = await fetch(`/api/submit/${def.id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...result.values, _hp: hpRef.current?.value ?? "" }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (data.errors) {
          setErrors(data.errors);
          focusFirstError(data.errors);
        }
        setServerError(data.error ?? "Something went wrong. Please try again.");
        setStatus("idle");
        return;
      }
      setReference(data.reference);
      setStatus("done");
      window.scrollTo({ top: (formRef.current?.getBoundingClientRect().top ?? 0) + window.scrollY - 120, behavior: "smooth" });
    } catch {
      setServerError("We couldn't reach the server. Please check your connection and try again.");
      setStatus("idle");
    }
  }

  function focusFirstError(errs: Record<string, string>) {
    const first = allFields(def).find((f) => errs[f.name]);
    if (!first) return;
    const el = formRef.current?.querySelector<HTMLElement>(`[name="${first.name}"]`);
    el?.focus();
    el?.scrollIntoView({ block: "center", behavior: "smooth" });
  }

  if (status === "done") {
    return (
      <div className="rounded-3xl border border-line bg-white p-8 text-center shadow-card sm:p-12" role="status">
        <CheckCircle2 aria-hidden className="mx-auto size-14 text-sun-500" />
        <h2 className="mt-5 text-2xl font-semibold sm:text-3xl">{def.success.title}</h2>
        <p className="mx-auto mt-3 max-w-lg text-muted">{def.success.text}</p>
        <dl className="mx-auto mt-8 max-w-sm divide-y divide-line rounded-2xl bg-surface text-left">
          <Row label="Application ID" value={reference} strong />
          {def.summary?.map((s) => {
            const v = values[s.field];
            if (!v || (Array.isArray(v) && v.length === 0)) return null;
            return <Row key={s.field} label={s.label} value={Array.isArray(v) ? v.join(", ") : v} />;
          })}
        </dl>
        <div className="mt-8 flex justify-center">
          <TextLink href="/programs">Explore Our Programs</TextLink>
        </div>
      </div>
    );
  }

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate className="relative min-w-0 rounded-3xl border border-line bg-white p-5 shadow-card sm:p-10">
      <p className="mb-6 text-sm text-muted">
        Fields marked <span className="text-sun-600">*</span> are required.
      </p>

      {/* Honeypot — hidden from people, visible to bots */}
      <div aria-hidden className="absolute -left-[9999px]">
        <label>
          Leave this empty
          <input ref={hpRef} type="text" tabIndex={-1} autoComplete="off" name="_hp" />
        </label>
      </div>

      <div className="space-y-10">
        {def.sections.map((section, si) => (
          <fieldset key={si} className="space-y-6">
            {section.title && (
              <legend className="mb-2 flex items-center gap-3 font-display text-lg font-semibold text-navy-900">
                {def.sections.filter((s) => s.title).length > 1 && (
                  <span className="grid size-7 place-items-center rounded-full bg-sun-50 text-sm text-sun-600">
                    {def.sections.filter((s) => s.title).indexOf(section) + 1}
                  </span>
                )}
                {section.title}
              </legend>
            )}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              {section.fields
                .filter((f) => isVisible(f, values))
                .map((f) => (
                  <FieldInput
                    key={f.name}
                    field={f}
                    value={values[f.name]}
                    error={errors[f.name]}
                    onChange={(v) => set(f, v)}
                    onBlur={() => onBlur(f)}
                  />
                ))}
            </div>
          </fieldset>
        ))}
      </div>

      {serverError && (
        <p role="alert" className="mt-8 rounded-2xl bg-red-50 p-4 text-sm text-red-700">
          {serverError}
        </p>
      )}

      <button type="submit" disabled={status === "sending"} className={buttonClass("primary", "mt-8 w-full uppercase sm:w-auto")}>
        {status === "sending" && <Loader2 aria-hidden className="size-4 animate-spin" />}
        {def.submitLabel}
      </button>
    </form>
  );
}

function Row({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className="flex justify-between gap-4 px-5 py-3 text-sm">
      <dt className="text-muted">{label}</dt>
      <dd className={cx("text-right", strong ? "font-display font-semibold text-navy-800" : "text-ink")}>{value}</dd>
    </div>
  );
}

const inputClass = (error?: string) =>
  cx(
    "w-full min-w-0 rounded-xl border bg-white px-4 py-3 text-base text-ink placeholder:text-muted/60 transition-colors focus:outline-none focus:ring-4",
    error ? "border-red-400 focus:ring-red-100" : "border-line focus:border-brand-500 focus:ring-brand-50",
  );

function FieldInput({
  field,
  value,
  error,
  onChange,
  onBlur,
}: {
  field: Field;
  value: string | string[] | undefined;
  error?: string;
  onChange: (v: string | string[]) => void;
  onBlur: () => void;
}) {
  const id = `f-${field.name}`;
  const errId = `${id}-err`;
  const described = error ? errId : undefined;
  const full = !field.half || ["textarea", "radio", "checkbox", "consent"].includes(field.type);
  const req = field.required && <span className="text-sun-600"> *</span>;
  const err = error && (
    <p id={errId} className="mt-1.5 text-sm text-red-600">
      {error}
    </p>
  );

  if (field.type === "consent") {
    return (
      <div className="sm:col-span-2">
        <label className="flex cursor-pointer items-start gap-3 text-[0.95rem]">
          <input
            type="checkbox"
            name={field.name}
            checked={value === "yes"}
            onChange={(e) => onChange(e.target.checked ? "yes" : "")}
            aria-invalid={!!error}
            aria-describedby={described}
            className="mt-0.5 size-5 shrink-0 accent-navy-800"
          />
          <span>
            {field.label}
            {req}
          </span>
        </label>
        {err}
      </div>
    );
  }

  if (field.type === "radio" || field.type === "checkbox") {
    const selected = field.type === "checkbox" ? ((value as string[]) ?? []) : value;
    return (
      <fieldset className="sm:col-span-2" aria-describedby={described}>
        <legend className="mb-2.5 text-[0.95rem] font-medium text-navy-900">
          {field.label}
          {req}
          {field.type === "checkbox" && <span className="ml-1 font-normal text-muted">(select all that apply)</span>}
        </legend>
        <div className="flex flex-wrap gap-2">
          {field.options!.map((opt) => {
            const checked = field.type === "checkbox" ? (selected as string[]).includes(opt) : selected === opt;
            return (
              <label
                key={opt}
                className={cx(
                  "cursor-pointer rounded-full border px-4 py-2 text-sm transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-brand-500",
                  checked ? "border-navy-800 bg-navy-800 text-white" : "border-line bg-white text-ink hover:border-navy-800/40",
                )}
              >
                <input
                  type={field.type}
                  name={field.name}
                  value={opt}
                  checked={checked}
                  onChange={() => {
                    if (field.type === "radio") onChange(opt);
                    else {
                      const arr = selected as string[];
                      onChange(checked ? arr.filter((x) => x !== opt) : [...arr, opt]);
                    }
                  }}
                  className="sr-only"
                />
                {opt}
              </label>
            );
          })}
        </div>
        {err}
      </fieldset>
    );
  }

  const common = {
    id,
    name: field.name,
    value: (value as string) ?? "",
    placeholder: field.placeholder,
    onBlur,
    "aria-invalid": !!error,
    "aria-describedby": described,
    className: inputClass(error),
  };

  return (
    <div className={cx(full && "sm:col-span-2")}>
      <label htmlFor={id} className="mb-2 block text-[0.95rem] font-medium text-navy-900">
        {field.label}
        {req}
      </label>
      {field.type === "textarea" ? (
        <textarea {...common} rows={4} maxLength={4000} onChange={(e) => onChange(e.target.value)} />
      ) : field.rupee ? (
        <div className="relative">
          <span className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-muted">₹</span>
          <input
            {...common}
            type="text"
            inputMode="numeric"
            className={cx(common.className, "pl-9")}
            onChange={(e) => onChange(e.target.value.replace(/\D/g, ""))}
          />
        </div>
      ) : (
        <input
          {...common}
          type={field.type === "number" ? "text" : field.type}
          inputMode={field.type === "number" || field.type === "tel" ? "numeric" : undefined}
          autoComplete={autoComplete(field)}
          onChange={(e) => onChange(field.type === "number" ? e.target.value.replace(/\D/g, "") : e.target.value)}
        />
      )}
      {err}
    </div>
  );
}

function autoComplete(field: Field) {
  if (field.name === "fullName") return "name";
  if (field.type === "email") return "email";
  if (field.name === "mobile") return "tel";
  if (field.name === "city") return "address-level2";
  return undefined;
}
