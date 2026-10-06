import type { Metadata } from "next";
import { HeartHandshake } from "lucide-react";
import { formatINR } from "@/lib/donation";
import { ButtonLink, Container } from "@/components/ui";

export const metadata: Metadata = {
  title: "Thank You",
  robots: { index: false },
};

export default async function ThankYouPage(props: PageProps<"/donate/thank-you">) {
  const sp = await props.searchParams;
  const get = (k: string) => {
    const v = sp[k];
    return (Array.isArray(v) ? v[0] : v) ?? "";
  };

  const amount = Number(get("amount"));
  const verified = get("status") === "verified";
  const date = new Intl.DateTimeFormat("en-IN", { dateStyle: "long", timeZone: "Asia/Kolkata" }).format(new Date());
  const rows = [
    [
      "Donation Amount",
      Number.isFinite(amount) && amount > 0
        ? formatINR(amount) + (get("frequency") === "monthly" ? " / month" : "")
        : "—",
    ],
    ["Supporting", get("supporting").slice(0, 80) || "—"],
    ["Reference ID", get("ref") || "—"],
    ["Date", date],
  ];

  return (
    <div className="bg-gradient-to-b from-sun-50 to-white">
      <Container className="max-w-2xl py-16 text-center sm:py-24">
        <span className="mx-auto grid size-16 place-items-center rounded-full bg-sun-500 text-white">
          <HeartHandshake aria-hidden className="size-8" />
        </span>
        <h1 className="mt-6 text-3xl font-semibold sm:text-4xl">Thank You for Supporting Aashavahini</h1>
        <p className="mt-4 text-lg text-muted">Your support helps us turn compassion into meaningful action.</p>

        <dl className="mx-auto mt-10 divide-y divide-line rounded-3xl border border-line bg-white text-left shadow-card">
          {rows.map(([k, v]) => (
            <div key={k} className="flex justify-between gap-4 px-6 py-4">
              <dt className="text-muted">{k}</dt>
              <dd className="text-right font-medium text-navy-900">{v}</dd>
            </div>
          ))}
        </dl>

        <p className="mt-6 text-sm text-muted">
          {verified ? "Your donation is confirmed." : "We'll email you a confirmation."} A receipt will be issued where
          applicable.
        </p>

        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <ButtonLink href="/impact" variant="secondary" arrow>
            See Our Impact
          </ButtonLink>
          <ButtonLink href="/get-involved" variant="outline">
            More ways to help
          </ButtonLink>
        </div>
      </Container>
    </div>
  );
}
