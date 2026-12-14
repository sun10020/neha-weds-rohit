"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { motion } from "framer-motion";
import { CheckCircle2, Loader2, Send } from "lucide-react";
import { startTransition, useEffect, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { rsvpEvents } from "@/config/features";
import { wedding } from "@/config/wedding";
import { formatDate } from "@/lib/date-utils";
import { useInvitedGuest } from "@/lib/invited-guest";
import { cn } from "@/lib/utils";
import { openExternal, whatsAppChatUrl } from "@/lib/whatsapp";
import { useT } from "@/i18n/client";
import { T } from "@/i18n/T";
import { Button } from "@/components/ui/Button";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";

const schema = z.object({
  name: z.string().trim().min(2, "Please enter your name.").max(60, "Name is too long."),
  phone: z.string().trim().regex(/^$|^[+\d][\d\s-]{6,19}$/, "Please enter a valid phone number."),
  attending: z.enum(["yes", "no", "maybe"], { message: "Please let us know if you can come." }),
  guests: z.number().int().min(1).max(wedding.rsvp.maxGuests),
  events: z.array(z.string()),
  dietary: z.string(),
  message: z.string().trim().max(500, "Please keep it under 500 characters."),
});
type Values = z.infer<typeof schema>;

const ATTENDING = [
  { id: "yes", label: "Joyfully accepts" },
  { id: "maybe", label: "Not sure yet" },
  { id: "no", label: "Regretfully declines" },
] as const;

export function RsvpForm() {
  const t = useT();
  const invitedGuest = useInvitedGuest();
  const [state, setState] = useState<"idle" | "sending" | "done" | "unavailable">("idle");
  const [error, setError] = useState<string | null>(null);
  const [closed, setClosed] = useState(false);
  useEffect(() => {
    // Read the clock after mount so the prerendered page stays deterministic.
    startTransition(() => setClosed(Date.now() > new Date(wedding.rsvp.deadline).getTime()));
  }, []);
  const {
    register,
    handleSubmit,
    control,
    setValue,
    getValues,
    formState: { errors },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", phone: "", guests: 1, events: rsvpEvents.map((e) => e.id), dietary: "", message: "" },
  });
  const attending = useWatch({ control, name: "attending" });

  useEffect(() => {
    if (invitedGuest && !getValues("name")) setValue("name", invitedGuest);
  }, [invitedGuest, getValues, setValue]);

  const whatsappFallback = () => {
    const v = getValues();
    const lines = [
      `RSVP — ${wedding.bride.firstName} & ${wedding.groom.firstName}`,
      `Name: ${v.name || "-"}`,
      `Attending: ${ATTENDING.find((a) => a.id === v.attending)?.label ?? "-"}`,
      v.attending !== "no" ? `Guests: ${v.guests}` : "",
      v.attending !== "no" ? `Events: ${rsvpEvents.filter((e) => v.events.includes(e.id)).map((e) => e.name).join(", ")}` : "",
      v.dietary ? `Food: ${v.dietary}` : "",
      v.message ? `Note: ${v.message}` : "",
    ].filter(Boolean);
    openExternal(whatsAppChatUrl(lines.join("\n")));
  };

  const onSubmit = async (v: Values) => {
    setError(null);
    setState("sending");
    try {
      const res = await fetch("/api/rsvp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...v, phone: v.phone || undefined, dietary: v.dietary || undefined, message: v.message || undefined }),
      });
      const json = (await res.json().catch(() => ({}))) as { error?: string; code?: string };
      if (res.ok) return setState("done");
      if (json.code === "not_configured") return setState("unavailable");
      setError(json.error ?? "We couldn't save your RSVP. Please try again.");
      setState("idle");
    } catch {
      setError("Network problem — please try again.");
      setState("idle");
    }
  };

  if (state === "done") {
    return (
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="paper gold-frame rounded-[2rem] p-10 text-center shadow-[var(--shadow-card)]" role="status" data-testid="rsvp-success">
        <CheckCircle2 className="mx-auto size-12 text-olive" aria-hidden />
        <p className="mt-4 font-script text-5xl text-ink-dark">
          <T>Thank you!</T>
        </p>
        <p className="mt-2 font-serif text-xl italic text-ink">
          <T>{attending === "no" ? "We'll miss you — thank you for letting us know." : "Your RSVP has been received. We can't wait to celebrate with you!"}</T>
        </p>
      </motion.div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="paper gold-frame mx-auto max-w-3xl rounded-[2rem] p-6 shadow-[var(--shadow-card)] sm:p-9" data-testid="rsvp-form">
      {closed ? (
        <p className="text-center font-serif text-xl italic text-ink">
          <T>RSVPs are closed — please contact the family directly.</T>
        </p>
      ) : (
        <fieldset disabled={state === "sending"} className="space-y-6">
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="rsvp-name" className="label">
                <T>Your name</T> <span className="text-rose-dark">*</span>
              </label>
              <input id="rsvp-name" className="field" autoComplete="name" aria-invalid={errors.name ? "true" : "false"} {...register("name")} />
              {errors.name?.message && <p className="field-error" role="alert"><T>{errors.name.message}</T></p>}
            </div>
            <div>
              <label htmlFor="rsvp-phone" className="label">
                <T>Phone number</T> <span className="font-normal text-ink-soft">(<T>optional</T>)</span>
              </label>
              <input id="rsvp-phone" type="tel" inputMode="tel" className="field" autoComplete="tel" aria-invalid={errors.phone ? "true" : "false"} {...register("phone")} />
              {errors.phone?.message && <p className="field-error" role="alert"><T>{errors.phone.message}</T></p>}
            </div>
          </div>

          <div role="radiogroup" aria-labelledby="rsvp-attending-label">
            <p id="rsvp-attending-label" className="label">
              <T>Will you join us?</T> <span className="text-rose-dark">*</span>
            </p>
            <div className="grid gap-2.5 sm:grid-cols-3">
              {ATTENDING.map((a) => (
                <label
                  key={a.id}
                  className={cn(
                    "flex min-h-14 cursor-pointer items-center justify-center rounded-2xl border-2 px-3 text-center text-sm font-bold transition",
                    attending === a.id ? "border-olive bg-olive text-ivory" : "border-gold/30 bg-ivory/60 text-ink-dark hover:border-gold/60",
                  )}
                >
                  <input type="radio" value={a.id} className="sr-only" {...register("attending")} />
                  <T>{a.label}</T>
                </label>
              ))}
            </div>
            {errors.attending?.message && <p className="field-error" role="alert"><T>{errors.attending.message}</T></p>}
          </div>

          {attending !== "no" && (
            <>
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="rsvp-guests" className="label">
                    <T>Number of guests (including you)</T>
                  </label>
                  <select id="rsvp-guests" className="field" {...register("guests", { valueAsNumber: true })}>
                    {Array.from({ length: wedding.rsvp.maxGuests }, (_, i) => i + 1).map((n) => (
                      <option key={n} value={n}>
                        {n}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="rsvp-diet" className="label">
                    <T>Food preference</T>
                  </label>
                  <select id="rsvp-diet" className="field" {...register("dietary")}>
                    <option value="">{t("Select…")}</option>
                    {wedding.rsvp.dietaryOptions.map((d) => (
                      <option key={d} value={d}>
                        {t(d)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <fieldset>
                <legend className="label">
                  <T>Which celebrations will you attend?</T>
                </legend>
                <div className="grid gap-2 sm:grid-cols-2">
                  {rsvpEvents.map((e) => (
                    <label key={e.id} className="flex min-h-12 cursor-pointer items-center gap-3 rounded-2xl border border-gold/30 bg-ivory/70 px-4 text-sm font-bold text-ink-dark">
                      <input type="checkbox" value={e.id} className="size-5 accent-[#62694d]" {...register("events")} />
                      <span className="size-2.5 rounded-full" style={{ background: e.theme.primary }} aria-hidden />
                      <T>{e.name}</T>
                    </label>
                  ))}
                </div>
              </fieldset>
            </>
          )}

          <div>
            <label htmlFor="rsvp-message" className="label">
              <T>A note for the couple</T> <span className="font-normal text-ink-soft">(<T>optional</T>)</span>
            </label>
            <textarea id="rsvp-message" rows={3} className="field resize-y" {...register("message")} />
          </div>

          {error && <p className="field-error" role="alert"><T>{error}</T></p>}
          {state === "unavailable" && (
            <p className="rounded-2xl bg-rose/10 p-4 text-sm text-ink-dark" role="alert">
              <T>Online RSVP isn&apos;t available yet — please send your RSVP on WhatsApp instead.</T>
            </p>
          )}

          <div className="flex flex-col gap-3 sm:flex-row">
            <Button type="submit" variant="gold" size="lg" className="flex-1" icon={state === "sending" ? <Loader2 className="size-5 animate-spin" aria-hidden /> : <Send className="size-5" aria-hidden />}>
              <T>Send RSVP</T>
            </Button>
            <Button variant="whatsapp" size="lg" onClick={whatsappFallback} icon={<WhatsAppIcon className="size-5" />}>
              <T>RSVP on WhatsApp</T>
            </Button>
          </div>
          <p className="text-center text-xs text-ink-soft">
            <T vars={{ date: formatDate(wedding.rsvp.deadline) }} hi={`कृपया ${formatDate(wedding.rsvp.deadline, "hi")} तक उत्तर दें`}>{"Please reply by {date}"}</T>
          </p>
        </fieldset>
      )}
    </form>
  );
}
