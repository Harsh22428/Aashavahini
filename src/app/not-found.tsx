import { SiteShell } from "@/components/SiteShell";
import { ButtonLink, Container } from "@/components/ui";

export default function NotFound() {
  return (
    <SiteShell>
      <Container className="flex flex-col items-center py-24 text-center">
        <p className="font-display text-6xl font-bold text-sun-500">404</p>
        <h1 className="mt-4 text-3xl font-semibold">We couldn&apos;t find that page</h1>
        <p className="mt-3 max-w-md text-muted">The page may have moved. Let&apos;s get you back on track.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <ButtonLink href="/" variant="secondary">
            Go Home
          </ButtonLink>
          <ButtonLink href="/get-involved" variant="outline">
            Get Involved
          </ButtonLink>
        </div>
      </Container>
    </SiteShell>
  );
}
