"use client";

import { useEffect, useId, useRef, useState, type ChangeEvent, type FormEvent, type KeyboardEvent, type ReactNode } from "react";
import Link from "next/link";
import { AlertCircle, ArrowRight, CheckCircle2, Loader2 } from "lucide-react";
import { useSectionReveal } from "@/hooks/useSectionReveal";
import { BrandLabel } from "@/components/brand/BrandLabel";
import { ENQUIRY_TYPES, TOPIC_FIELDS, enquiryById, type EnquiryId } from "@/data/contact";
import { LIMITS, sanitize, validate, type FieldErrors, type FieldName } from "@/lib/contact-validation";
import { useContact } from "@/components/contact/ContactProvider";

interface Values {
  name: string;
  email: string;
  phone: string;
  company: string;
  message: string;
  privacy: boolean;
}
const EMPTY: Values = { name: "", email: "", phone: "", company: "", message: "", privacy: false };

type Status = "idle" | "submitting" | "success" | "error";
const FAILURE: Record<string, string> = {
  not_configured: "Our online enquiry service is not available at the moment, so your message has not been sent. Please try again later.",
  delivery_failed: "Your enquiry could not be delivered just now and has not been sent. Please try again in a few minutes.",
  rate_limited: "We have received several attempts from your connection. Please wait a few minutes before trying again.",
  network: "We could not reach our server. Please check your connection and try again. Your message has not been sent.",
  unknown: "Something went wrong and your enquiry has not been sent. Please try again.",
};

const control = (bad: boolean) =>
  `block w-full min-h-12 rounded-xl bg-brand-white px-4 font-brand-ui text-[1rem] text-brand-obsidian outline-none ring-1 ring-inset transition-shadow duration-200 placeholder:text-brand-obsidian/35 focus:ring-2 ${
    bad ? "ring-[#b4473a] focus:ring-[#b4473a]" : "ring-brand-obsidian/15 hover:ring-brand-obsidian/30 focus:ring-brand-jade"
  }`;

interface FieldProps {
  id: string;
  label: string;
  required?: boolean;
  error?: string;
  hint?: string;
  className?: string;
  children: (a: { id: string; "aria-invalid": boolean; "aria-describedby"?: string; "aria-required"?: boolean }) => ReactNode;
}
function Field({ id, label, required, error, hint, className = "", children }: FieldProps) {
  const describedBy = [error ? `${id}-error` : "", hint ? `${id}-hint` : ""].filter(Boolean).join(" ") || undefined;
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-2 flex items-baseline gap-1.5 font-brand-ui text-sm text-brand-obsidian">
        {label}
        {required ? <span className="sr-only">(required)</span> : <span className="text-xs text-brand-obsidian/65">Optional</span>}
      </label>
      {children({ id, "aria-invalid": Boolean(error), "aria-describedby": describedBy, "aria-required": required || undefined })}
      {hint && !error ? (
        <p id={`${id}-hint`} className="mt-1.5 font-brand-ui text-[0.8125rem] text-brand-obsidian/65">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={`${id}-error`} className="mt-1.5 flex items-start gap-1.5 font-brand-ui text-[0.8125rem] text-[#b4473a]">
          <AlertCircle aria-hidden strokeWidth={1.8} className="mt-px size-3.5 shrink-0" />
          {error}
        </p>
      ) : null}
    </div>
  );
}

/** "00356 …" is accepted and stored as "+356 …", so visitors are not tripped up by the format. */
const normalisePhone = (v: string) => v.trim().replace(/^00(?=\d)/, "+");

/**
 * Contact, section 02: a short enquiry form. A topic chip row (pre-selectable from elsewhere on the page), then name,
 * email and message (required) with phone and company optional. The subject is derived from the chosen topic, so the
 * visitor does not have to write one. Submits to /api/contact: success is shown only when the server confirms
 * delivery; any failure keeps the message and explains what happened.
 */
export function ContactWorkspace() {
  const root = useRef<HTMLElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const statusRef = useRef<HTMLDivElement>(null);
  const chips = useRef<(HTMLButtonElement | null)[]>([]);
  const startedAt = useRef<number>(0);
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const id = (n: string) => `${uid}-${n}`;
  const { type, setType, draft } = useContact();
  useSectionReveal(root);

  const [values, setValues] = useState<Values>(EMPTY);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<Status>("idle");
  const [failure, setFailure] = useState("");
  const [banner, setBanner] = useState("");
  const [website, setWebsite] = useState(""); // honeypot
  // Set only by the Service Navigator hand-off; never asked for in the form itself.
  const [handoff, setHandoff] = useState<{ subject: string; service: string } | null>(null);

  useEffect(() => {
    startedAt.current = Date.now();
  }, []);

  // Service Navigator hand-off: fills only an empty message, never overwriting what the visitor typed.
  const [appliedDraft, setAppliedDraft] = useState<typeof draft>(null);
  if (draft && draft !== appliedDraft) {
    setAppliedDraft(draft);
    setValues((p) => ({ ...p, message: p.message.trim() ? p.message : draft.message }));
    setHandoff({ subject: draft.subject, service: draft.service });
  }

  const selected = enquiryById(type);

  const setField = <K extends keyof Values>(k: K, v: Values[K]) => {
    setValues((p) => ({ ...p, [k]: v }));
    if (errors[k as FieldName]) setErrors((p) => ({ ...p, [k]: undefined }));
  };
  const onText = (k: keyof Values) => (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setField(k, e.target.value as never);

  const chooseType = (t: EnquiryId) => setType(t);
  const onChipKey = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const n = ENQUIRY_TYPES.length;
    const map: Record<string, number> = { ArrowDown: i + 1, ArrowRight: i + 1, ArrowUp: i - 1, ArrowLeft: i - 1, Home: 0, End: n - 1 };
    if (!(e.key in map)) return;
    e.preventDefault();
    const k = (map[e.key] + n) % n;
    chooseType(ENQUIRY_TYPES[k].id);
    chips.current[k]?.focus();
  };

  const payload = () => {
    const topic = handoff && type === "services" && TOPIC_FIELDS.services?.options.includes(handoff.service) ? handoff.service : "";
    const subject = handoff && type === "services" ? handoff.subject : `${selected.formLabel} from ${values.name.trim() || "the website"}`;
    return { name: values.name, company: values.company, email: values.email, phone: normalisePhone(values.phone), country: "", type, topic, subject: subject.slice(0, LIMITS.subject), message: values.message, privacy: values.privacy };
  };

  const focusFirstError = (errs: FieldErrors) => {
    const order: FieldName[] = ["name", "email", "phone", "company", "message", "privacy"];
    const first = order.find((k) => errs[k]);
    if (first) formRef.current?.querySelector<HTMLElement>(`#${id(first)}`)?.focus();
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (status === "submitting") return; // no duplicate submissions
    const errs = validate(sanitize(payload()));
    if (Object.keys(errs).length) {
      setErrors(errs);
      setBanner(`Please check ${Object.keys(errs).length === 1 ? "the highlighted field" : "the highlighted fields"} and try again.`);
      requestAnimationFrame(() => focusFirstError(errs));
      return;
    }
    setErrors({});
    setBanner("");
    setFailure("");
    setStatus("submitting");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...payload(), website, startedAt: startedAt.current }),
      });
      const body = (await res.json().catch(() => ({}))) as { ok?: boolean; code?: string; errors?: FieldErrors };
      if (res.ok && body.ok === true) {
        setStatus("success");
        setValues(EMPTY);
        setHandoff(null);
        requestAnimationFrame(() => statusRef.current?.focus());
        return;
      }
      if (res.status === 422 && body.errors) {
        setStatus("idle");
        setErrors(body.errors);
        setBanner("Please check the highlighted fields and try again.");
        requestAnimationFrame(() => focusFirstError(body.errors as FieldErrors));
        return;
      }
      setFailure(FAILURE[body.code ?? ""] ?? FAILURE.unknown);
      setStatus("error"); // values are untouched, so nothing typed is lost
      requestAnimationFrame(() => statusRef.current?.focus());
    } catch {
      setFailure(FAILURE.network);
      setStatus("error");
      requestAnimationFrame(() => statusRef.current?.focus());
    }
  };

  const restart = () => {
    setStatus("idle");
    setFailure("");
    startedAt.current = Date.now();
  };
  const submitting = status === "submitting";

  return (
    <section id="enquiry-form" ref={root} aria-labelledby="cw-heading" className="relative scroll-mt-16 bg-brand-porcelain pb-24 pt-16 text-brand-obsidian sm:pb-28 lg:pb-28 lg:pt-20">
      <div className="mx-auto max-w-[86rem] px-5 sm:px-8 lg:px-12">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Introduction. */}
          <div className="lg:col-span-4">
            <BrandLabel data-anim data-reveal>
              Send an Enquiry
            </BrandLabel>
            <h2 id="cw-heading" data-anim data-reveal className="brand-h2 mt-5">
              How Can We <span className="text-brand-emerald/60">Help You?</span>
            </h2>
            <p data-anim data-reveal className="brand-body mt-4 max-w-[26rem] text-[#4a4f4e]">
              Send us a short message using this form. Only your name, email address and message are needed.
            </p>
          </div>

          {/* Form. */}
          <div className="lg:col-span-8">
            <div data-anim data-reveal className="rounded-[2rem] bg-brand-white p-6 shadow-[0_40px_90px_-50px_rgba(16,16,16,0.35)] ring-1 ring-brand-obsidian/[0.06] sm:p-9 lg:p-11">
              {status === "success" ? (
                <div ref={statusRef} tabIndex={-1} role="status" className="py-8 outline-none sm:py-12">
                  <span className="grid size-14 place-items-center rounded-full bg-brand-jade/15 text-brand-emerald">
                    <CheckCircle2 aria-hidden strokeWidth={1.5} className="size-7" />
                  </span>
                  <h3 className="mt-6 font-brand-ui text-[1.75rem] leading-tight tracking-[-0.03em]">Thank you. Your enquiry has been sent.</h3>
                  <p className="brand-body mt-3 max-w-[32rem] text-[#4a4f4e]">We have received your message. If a response is appropriate, we will reply to the email address you provided.</p>
                  <button type="button" onClick={restart} className="font-brand-ui mt-8 inline-flex min-h-11 items-center gap-2 rounded-full px-5 text-sm ring-1 ring-inset ring-brand-obsidian/15 transition-colors hover:ring-brand-obsidian/40">
                    Send another enquiry
                  </button>
                </div>
              ) : (
                <form ref={formRef} noValidate onSubmit={onSubmit} aria-labelledby="cw-heading" aria-busy={submitting}>
                  {/* Topic chips. */}
                  <p id={id("topic-label")} className="font-brand-ui text-sm text-brand-obsidian">
                    What is your enquiry about?
                  </p>
                  <div role="radiogroup" aria-labelledby={id("topic-label")} className="mt-3 flex flex-wrap gap-2">
                    {ENQUIRY_TYPES.map((t, i) => {
                      const on = t.id === type;
                      return (
                        <button
                          key={t.id}
                          ref={(n) => {
                            chips.current[i] = n;
                          }}
                          type="button"
                          role="radio"
                          aria-checked={on}
                          tabIndex={on ? 0 : -1}
                          onClick={() => chooseType(t.id)}
                          onKeyDown={(e) => onChipKey(e, i)}
                          className={`font-brand-ui min-h-10 rounded-full px-4 text-[0.875rem] outline-none ring-1 ring-inset transition-[background-color,color,box-shadow] duration-200 focus-visible:ring-2 focus-visible:ring-brand-jade ${
                            on ? "bg-brand-obsidian text-brand-white ring-brand-obsidian" : "bg-brand-white text-brand-obsidian/80 ring-brand-obsidian/15 hover:text-brand-obsidian hover:ring-brand-obsidian/35"
                          }`}
                        >
                          {t.title}
                        </button>
                      );
                    })}
                  </div>

                  {status === "error" ? (
                    <div ref={statusRef} tabIndex={-1} role="alert" className="mt-7 flex items-start gap-3 rounded-xl bg-[#b4473a]/[0.07] p-4 font-brand-ui text-sm text-[#8a3328] outline-none ring-1 ring-inset ring-[#b4473a]/25">
                      <AlertCircle aria-hidden strokeWidth={1.8} className="mt-px size-4 shrink-0" />
                      <span>{failure}</span>
                    </div>
                  ) : banner ? (
                    <div role="alert" className="mt-7 flex items-start gap-3 rounded-xl bg-[#b4473a]/[0.07] p-4 font-brand-ui text-sm text-[#8a3328] ring-1 ring-inset ring-[#b4473a]/25">
                      <AlertCircle aria-hidden strokeWidth={1.8} className="mt-px size-4 shrink-0" />
                      <span>{banner}</span>
                    </div>
                  ) : null}

                  <div className="mt-8 grid gap-x-5 gap-y-6 sm:grid-cols-2">
                    <Field id={id("name")} label="Your name" required error={errors.name}>
                      {(a) => <input {...a} type="text" name="name" autoComplete="name" maxLength={LIMITS.name} value={values.name} onChange={onText("name")} className={control(!!errors.name)} />}
                    </Field>
                    <Field id={id("email")} label="Email address" required error={errors.email}>
                      {(a) => <input {...a} type="email" name="email" inputMode="email" autoComplete="email" maxLength={LIMITS.email} placeholder="name@company.com" value={values.email} onChange={onText("email")} className={control(!!errors.email)} />}
                    </Field>
                    <Field id={id("phone")} label="Phone" error={errors.phone} hint="With country code, e.g. +356 2123 4567">
                      {(a) => <input {...a} type="tel" name="phone" inputMode="tel" autoComplete="tel" maxLength={LIMITS.phone} value={values.phone} onChange={onText("phone")} className={control(!!errors.phone)} />}
                    </Field>
                    <Field id={id("company")} label="Company" error={errors.company}>
                      {(a) => <input {...a} type="text" name="company" autoComplete="organization" maxLength={LIMITS.company} value={values.company} onChange={onText("company")} className={control(!!errors.company)} />}
                    </Field>
                    <Field id={id("message")} label="Message" required error={errors.message} className="sm:col-span-2">
                      {(a) => (
                        <textarea {...a} name="message" rows={5} maxLength={LIMITS.message} placeholder={selected.messagePlaceholder} value={values.message} onChange={onText("message")} className={`${control(!!errors.message)} min-h-[8.5rem] resize-y py-3.5 leading-relaxed`} />
                      )}
                    </Field>

                    {/* Honeypot: hidden from people and assistive technology. */}
                    <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
                      <label>
                        Website
                        <input type="text" name="website" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
                      </label>
                    </div>
                  </div>

                  <div className="mt-8 flex flex-col gap-6 border-t border-brand-obsidian/[0.08] pt-7 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <label htmlFor={id("privacy")} className="flex cursor-pointer items-start gap-3 font-brand-ui text-sm text-[#4a4f4e]">
                        <input
                          id={id("privacy")}
                          type="checkbox"
                          name="privacy"
                          checked={values.privacy}
                          onChange={(e) => setField("privacy", e.target.checked)}
                          aria-invalid={Boolean(errors.privacy)}
                          aria-describedby={errors.privacy ? `${id("privacy")}-error` : undefined}
                          className="mt-0.5 size-5 shrink-0 cursor-pointer rounded accent-brand-emerald"
                        />
                        <span>
                          I agree to the{" "}
                          <Link href="/privacy-policy" className="text-brand-emerald underline decoration-brand-jade/50 underline-offset-2 hover:decoration-brand-emerald">
                            Privacy Policy
                          </Link>
                          .
                        </span>
                      </label>
                      {errors.privacy ? (
                        <p id={`${id("privacy")}-error`} className="mt-1.5 flex items-start gap-1.5 pl-8 font-brand-ui text-[0.8125rem] text-[#b4473a]">
                          <AlertCircle aria-hidden strokeWidth={1.8} className="mt-px size-3.5 shrink-0" />
                          {errors.privacy}
                        </p>
                      ) : null}
                    </div>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="group font-brand-ui inline-flex min-h-12 shrink-0 items-center justify-center gap-3 rounded-full bg-brand-obsidian py-1.5 pl-6 pr-1.5 text-[0.9375rem] text-brand-white transition-colors duration-300 hover:bg-brand-forest disabled:cursor-wait disabled:opacity-80"
                    >
                      {submitting ? "Sending…" : status === "error" ? "Try Again" : "Send Message"}
                      <span className="grid size-9 place-items-center rounded-full bg-white/10 text-brand-jade">
                        {submitting ? <Loader2 aria-hidden className="size-4 animate-spin" /> : <ArrowRight aria-hidden strokeWidth={1.6} className="size-4 transition-transform duration-300 group-hover:translate-x-0.5" />}
                      </span>
                    </button>
                  </div>
                  <p className="sr-only" aria-live="polite">
                    {submitting ? "Sending your enquiry." : ""}
                  </p>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
