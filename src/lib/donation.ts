import { supportOptions } from "@/content/programs";
import { sponsorNeeds } from "@/content/involve";

export const presetAmounts = [500, 1000, 2500, 5000];
export const MIN_AMOUNT = 100;
export const MAX_AMOUNT = 1000000;

export type DonationInput = {
  support: string;
  need?: string;
  frequency: "one-time" | "monthly";
  amount: number;
  fullName: string;
  email: string;
  mobile: string;
  cityState?: string;
  pan?: string;
  address?: string;
  updates: boolean;
};

export const supportLabel = (value: string) =>
  value === "specific-campaign"
    ? "Specific Campaign"
    : (supportOptions.find((o) => o.value === value)?.label ?? value);

export const needLabel = (slug?: string) => sponsorNeeds.find((n) => n.slug === slug)?.title;

/** Fixed price of a Sponsor-a-Need item, when the Foundation has set one. */
export const needAmount = (slug?: string) => sponsorNeeds.find((n) => n.slug === slug)?.amount ?? null;

export const formatINR = (n: number) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);

export function validateDonation(input: Partial<Record<keyof DonationInput, unknown>>) {
  const errors: Partial<Record<keyof DonationInput, string>> = {};
  const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");

  const support = str(input.support);
  if (![...supportOptions.map((o) => o.value), "specific-campaign"].includes(support))
    errors.support = "Please choose where your contribution goes.";

  const need = str(input.need) || undefined;
  if (need && !needLabel(need)) errors.support = "Unknown need selected.";

  const frequency = input.frequency;
  if (frequency !== "one-time" && frequency !== "monthly") errors.frequency = "Please choose a frequency.";

  const amount = Number(input.amount);
  if (!Number.isInteger(amount) || amount < MIN_AMOUNT || amount > MAX_AMOUNT)
    errors.amount = `Please enter an amount between ${formatINR(MIN_AMOUNT)} and ${formatINR(MAX_AMOUNT)}.`;

  const fullName = str(input.fullName);
  if (!fullName) errors.fullName = "Please enter your full name.";
  else if (fullName.length > 120) errors.fullName = "This is too long.";

  const email = str(input.email);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) errors.email = "Please enter a valid email address.";

  const mobile = str(input.mobile).replace(/\s/g, "");
  if (!/^(\+?91[\s-]?)?[6-9]\d{9}$/.test(mobile)) errors.mobile = "Please enter a valid 10-digit mobile number.";

  const pan = str(input.pan).toUpperCase() || undefined;
  if (pan && !/^[A-Z]{5}\d{4}[A-Z]$/.test(pan)) errors.pan = "Please enter a valid PAN (e.g. ABCDE1234F).";

  const cityState = str(input.cityState).slice(0, 120) || undefined;
  const address = str(input.address).slice(0, 500) || undefined;

  const ok = Object.keys(errors).length === 0;
  const value: DonationInput | null = ok
    ? {
        support,
        need,
        frequency: frequency as DonationInput["frequency"],
        amount,
        fullName,
        email,
        mobile,
        cityState,
        pan,
        address,
        updates: input.updates === true,
      }
    : null;
  return { ok, errors, value };
}
