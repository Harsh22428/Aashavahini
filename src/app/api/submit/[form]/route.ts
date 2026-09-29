import { forms } from "@/content/forms";
import { makeReference, saveRow } from "@/lib/store";
import { notifyTeam } from "@/lib/notify";
import { validateForm } from "@/lib/validate";

export async function POST(request: Request, ctx: RouteContext<"/api/submit/[form]">) {
  const { form } = await ctx.params;
  const def = forms[form];
  if (!def) return Response.json({ error: "Unknown form." }, { status: 404 });

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }

  // Honeypot: real users never fill this hidden field.
  if (typeof body._hp === "string" && body._hp !== "") {
    return Response.json({ reference: makeReference(def.code) });
  }

  const { ok, errors, values } = validateForm(def, body);
  if (!ok) return Response.json({ error: "Please check the highlighted fields.", errors }, { status: 422 });

  const reference = makeReference(def.code);
  try {
    await saveRow("submissions", {
      reference,
      form_type: def.id,
      name: values.fullName ?? null,
      email: values.email ?? null,
      mobile: values.mobile ?? null,
      city: values.city ?? null,
      data: values,
      status: "new",
    });
  } catch (err) {
    console.error(err);
    return Response.json({ error: "We couldn't save your submission. Please try again shortly." }, { status: 500 });
  }

  await notifyTeam(`New ${def.title} submission — ${reference}`, { reference, ...values });
  return Response.json({ reference });
}
