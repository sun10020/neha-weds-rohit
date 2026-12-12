"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Copy, Heart, Info, Send } from "lucide-react";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { wedding } from "@/config/wedding";
import { cn } from "@/lib/utils";
import { buildGreetingMessage, openExternal, whatsAppChatUrl } from "@/lib/whatsapp";
import { FloralCorner } from "@/components/illustrations/FloralCorner";
import { OrnamentDivider } from "@/components/illustrations/OrnamentDivider";
import { Button } from "@/components/ui/Button";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";

const MESSAGE_MAX = 600;

const greetingSchema = z.object({
  guestName: z.string().trim().min(2, "Please enter your name (at least 2 letters).").max(60, "Name is too long."),
  relationship: z.string().trim().max(60, "Keep this under 60 characters.").optional().or(z.literal("")),
  message: z
    .string()
    .trim()
    .min(5, "Please write a short wish (or pick a suggestion above).")
    .max(MESSAGE_MAX, `Please keep your wish under ${MESSAGE_MAX} characters.`),
});

type GreetingValues = z.infer<typeof greetingSchema>;

export function WhatsAppGreetings() {
  const [opened, setOpened] = useState(false);
  const [copied, setCopied] = useState(false);
  const {
    register,
    setValue,
    getValues,
    trigger,
    control,
    formState: { errors },
  } = useForm<GreetingValues>({
    resolver: zodResolver(greetingSchema),
    mode: "onTouched",
    defaultValues: { guestName: "", relationship: "", message: "" },
  });
  const values = useWatch({ control });
  const preview = buildGreetingMessage({
    guestName: values.guestName || "Your name",
    relationship: values.relationship,
    message: values.message || "Your heartfelt wishes will appear here…",
  });
  const messageLength = values.message?.length ?? 0;

  const send = (event: React.FormEvent) => {
    event.preventDefault();
    // Validate synchronously so window.open stays inside the user gesture (iOS Safari blocks async popups).
    const parsed = greetingSchema.safeParse(getValues());
    if (!parsed.success) {
      void trigger();
      return;
    }
    openExternal(whatsAppChatUrl(buildGreetingMessage(parsed.data)));
    setOpened(true);
  };

  const copyMessage = async () => {
    const parsed = greetingSchema.safeParse(getValues());
    if (!parsed.success) {
      void trigger();
      return;
    }
    try {
      await navigator.clipboard.writeText(buildGreetingMessage(parsed.data));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      /* clipboard blocked; the preview remains selectable */
    }
  };

  return (
    <div className="grid items-start gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:gap-14">
      <form onSubmit={send} noValidate className="paper gold-frame rounded-[2rem] p-6 shadow-[var(--shadow-card)] sm:p-9" aria-describedby="wa-note">
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="wa-name" className="label">
              Your name <span className="text-rose-dark">*</span>
            </label>
            <input
              id="wa-name"
              className="field"
              autoComplete="name"
              placeholder="e.g. Priya Malhotra"
              aria-invalid={errors.guestName ? "true" : "false"}
              aria-describedby={errors.guestName ? "wa-name-error" : undefined}
              {...register("guestName")}
            />
            {errors.guestName && (
              <p id="wa-name-error" className="field-error" role="alert">
                {errors.guestName.message}
              </p>
            )}
          </div>
          <div>
            <label htmlFor="wa-relationship" className="label">
              Relationship <span className="font-normal text-ink-soft">(optional)</span>
            </label>
            <input
              id="wa-relationship"
              className="field"
              placeholder="e.g. Bride's college friend"
              aria-invalid={errors.relationship ? "true" : "false"}
              {...register("relationship")}
            />
            {errors.relationship && (
              <p className="field-error" role="alert">
                {errors.relationship.message}
              </p>
            )}
          </div>
        </div>

        <fieldset className="mt-6">
          <legend className="label">Need inspiration? Tap a wish</legend>
          <div className="flex flex-wrap gap-2">
            {wedding.whatsapp.templates.map((t) => {
              const selected = values.message === t.message;
              return (
                <button
                  key={t.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setValue("message", t.message, { shouldValidate: true, shouldDirty: true })}
                  className={cn(
                    "min-h-10 rounded-full border px-4 text-sm font-bold transition",
                    selected
                      ? "border-olive bg-olive text-ivory"
                      : "border-gold/50 bg-ivory text-ink hover:border-gold hover:bg-sand",
                  )}
                >
                  {t.label}
                </button>
              );
            })}
          </div>
        </fieldset>

        <div className="mt-6">
          <div className="flex items-baseline justify-between">
            <label htmlFor="wa-message" className="label">
              Your wishes <span className="text-rose-dark">*</span>
            </label>
            <span className={cn("text-xs", messageLength > MESSAGE_MAX ? "text-rose-dark" : "text-ink-soft")}>
              {messageLength}/{MESSAGE_MAX}
            </span>
          </div>
          <textarea
            id="wa-message"
            rows={5}
            className="field resize-y leading-relaxed"
            placeholder="Write something from the heart…"
            aria-invalid={errors.message ? "true" : "false"}
            aria-describedby={errors.message ? "wa-message-error" : undefined}
            {...register("message")}
          />
          {errors.message && (
            <p id="wa-message-error" className="field-error" role="alert">
              {errors.message.message}
            </p>
          )}
        </div>

        <div className="mt-7 flex flex-col gap-3 sm:flex-row">
          <Button type="submit" variant="whatsapp" size="lg" className="flex-1" icon={<WhatsAppIcon className="size-5" />}>
            Send on WhatsApp
          </Button>
          <Button
            variant="outline"
            size="lg"
            onClick={copyMessage}
            icon={copied ? <Check className="size-4" aria-hidden /> : <Copy className="size-4" aria-hidden />}
          >
            {copied ? "Copied" : "Copy message"}
          </Button>
        </div>

        <p id="wa-note" className="mt-4 flex gap-2 text-sm text-ink-soft">
          <Info className="mt-0.5 size-4 shrink-0 text-gold" aria-hidden />
          WhatsApp will open with your message ready for {wedding.whatsapp.recipientLabel}. Nothing is sent until you tap
          Send inside WhatsApp.
        </p>

        <AnimatePresence>
          {opened && (
            <motion.div
              role="status"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mt-5 flex items-start gap-3 rounded-2xl border border-olive/30 bg-olive/10 p-4 text-[0.95rem] text-olive-dark"
            >
              <Send className="mt-0.5 size-5 shrink-0" aria-hidden />
              <p>
                <strong>WhatsApp has been opened.</strong> Your message is prefilled — please tap <em>Send</em> in WhatsApp to
                deliver your wishes. If nothing opened, check your pop-up blocker or use “Copy message”.
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </form>

      <div className="lg:sticky lg:top-24">
        <p className="eyebrow mb-3 text-center">Live preview</p>
        <div className="paper relative overflow-hidden rounded-[2rem] border border-gold/40 p-7 pt-10 shadow-[var(--shadow-soft)] sm:p-9 sm:pt-12">
          <FloralCorner corner="top-left" className="absolute -left-4 -top-4 w-28" />
          <FloralCorner corner="bottom-right" className="absolute -bottom-4 -right-4 w-28" />
          <div className="relative text-center">
            <Heart className="mx-auto size-7 fill-rose text-rose" aria-hidden />
            <p className="mt-2 font-script text-4xl text-ink-dark">With Love</p>
            <OrnamentDivider className="mt-2 w-44" />
          </div>
          <div className="relative mt-6 rounded-2xl rounded-tr-sm bg-[#e7f3df] p-4 text-left shadow-sm">
            <p className="whitespace-pre-wrap break-words text-[0.95rem] leading-relaxed text-[#1f2a1c]" aria-live="polite">
              {preview}
            </p>
            <span className="mt-2 block text-right text-[0.7rem] text-[#5b6b55]">Preview · not sent</span>
          </div>
        </div>
      </div>
    </div>
  );
}
