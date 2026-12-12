"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Copy, Heart, Info, Send } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { wedding } from "@/config/wedding";
import { useT } from "@/i18n/client";
import { T } from "@/i18n/T";
import { useInvitedGuest } from "@/lib/invited-guest";
import { cn } from "@/lib/utils";
import { buildGreetingMessage, openExternal, whatsAppChatUrl } from "@/lib/whatsapp";
import { FloralCorner } from "@/components/illustrations/FloralCorner";
import { OrnamentDivider } from "@/components/illustrations/OrnamentDivider";
import { Button } from "@/components/ui/Button";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";

const MESSAGE_MAX = 600;

// Messages are English keys; they're translated when rendered.
const greetingSchema = z.object({
  guestName: z.string().trim().min(2, "Please enter your name (at least 2 letters).").max(60, "Name is too long."),
  relationship: z.string().trim().max(60, "Keep this under 60 characters.").optional().or(z.literal("")),
  message: z
    .string()
    .trim()
    .min(5, "Please write a short wish (or pick a suggestion above).")
    .max(MESSAGE_MAX, "Please keep your wish under 600 characters."),
});

type GreetingValues = z.infer<typeof greetingSchema>;

export function WhatsAppGreetings() {
  const t = useT();
  const invitedGuest = useInvitedGuest();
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

  useEffect(() => {
    if (invitedGuest && !getValues("guestName")) setValue("guestName", invitedGuest);
  }, [invitedGuest, getValues, setValue]);

  const compose = (input: GreetingValues | { guestName: string; relationship?: string; message: string }) =>
    buildGreetingMessage(input, {
      format: t(wedding.whatsapp.greetingFormat),
      bride: t(wedding.bride.firstName),
      groom: t(wedding.groom.firstName),
    });

  const preview = compose({
    guestName: values.guestName || t("Your name"),
    relationship: values.relationship,
    message: values.message || t("Your heartfelt wishes will appear here…"),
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
    openExternal(whatsAppChatUrl(compose(parsed.data)));
    setOpened(true);
  };

  const copyMessage = async () => {
    const parsed = greetingSchema.safeParse(getValues());
    if (!parsed.success) {
      void trigger();
      return;
    }
    try {
      await navigator.clipboard.writeText(compose(parsed.data));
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
              <T>Your name</T> <span className="text-rose-dark">*</span>
            </label>
            <input
              id="wa-name"
              className="field"
              autoComplete="name"
              placeholder={t("e.g. Priya Malhotra")}
              aria-invalid={errors.guestName ? "true" : "false"}
              aria-describedby={errors.guestName ? "wa-name-error" : undefined}
              {...register("guestName")}
            />
            {errors.guestName?.message && (
              <p id="wa-name-error" className="field-error" role="alert">
                <T>{errors.guestName.message}</T>
              </p>
            )}
          </div>
          <div>
            <label htmlFor="wa-relationship" className="label">
              <T>Relationship</T> <span className="font-normal text-ink-soft">(<T>optional</T>)</span>
            </label>
            <input
              id="wa-relationship"
              className="field"
              placeholder={t("e.g. Bride's college friend")}
              aria-invalid={errors.relationship ? "true" : "false"}
              {...register("relationship")}
            />
            {errors.relationship?.message && (
              <p className="field-error" role="alert">
                <T>{errors.relationship.message}</T>
              </p>
            )}
          </div>
        </div>

        <fieldset className="mt-6">
          <legend className="label">
            <T>Need inspiration? Tap a wish</T>
          </legend>
          <div className="flex flex-wrap gap-2">
            {wedding.whatsapp.templates.map((tpl) => {
              const message = t(tpl.message);
              const selected = values.message === message;
              return (
                <button
                  key={tpl.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setValue("message", message, { shouldValidate: true, shouldDirty: true })}
                  className={cn(
                    "min-h-10 rounded-full border px-4 text-sm font-bold transition",
                    selected ? "border-olive bg-olive text-ivory" : "border-gold/50 bg-ivory text-ink hover:border-gold hover:bg-sand",
                  )}
                >
                  <T>{tpl.label}</T>
                </button>
              );
            })}
          </div>
        </fieldset>

        <div className="mt-6">
          <div className="flex items-baseline justify-between">
            <label htmlFor="wa-message" className="label">
              <T>Your wishes</T> <span className="text-rose-dark">*</span>
            </label>
            <span className={cn("text-xs", messageLength > MESSAGE_MAX ? "text-rose-dark" : "text-ink-soft")}>
              {messageLength}/{MESSAGE_MAX}
            </span>
          </div>
          <textarea
            id="wa-message"
            rows={5}
            className="field resize-y leading-relaxed"
            placeholder={t("Write something from the heart…")}
            aria-invalid={errors.message ? "true" : "false"}
            aria-describedby={errors.message ? "wa-message-error" : undefined}
            {...register("message")}
          />
          {errors.message?.message && (
            <p id="wa-message-error" className="field-error" role="alert">
              <T>{errors.message.message}</T>
            </p>
          )}
        </div>

        <div className="mt-7 flex flex-col gap-3 sm:flex-row">
          <Button type="submit" variant="whatsapp" size="lg" className="flex-1" icon={<WhatsAppIcon className="size-5" />}>
            <T>Send on WhatsApp</T>
          </Button>
          <Button
            variant="outline"
            size="lg"
            onClick={copyMessage}
            icon={copied ? <Check className="size-4" aria-hidden /> : <Copy className="size-4" aria-hidden />}
          >
            <T>{copied ? "Copied" : "Copy message"}</T>
          </Button>
        </div>

        <p id="wa-note" className="mt-4 flex gap-2 text-sm text-ink-soft">
          <Info className="mt-0.5 size-4 shrink-0 text-gold" aria-hidden />
          <span>
            <T vars={{ couple: wedding.whatsapp.recipientLabel }}>
              {"WhatsApp will open with your message ready for {couple}. Nothing is sent until you tap Send inside WhatsApp."}
            </T>
          </span>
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
                <T>
                  {
                    "WhatsApp has been opened. Your message is prefilled — please tap Send in WhatsApp to deliver your wishes. If nothing opened, check your pop-up blocker or use “Copy message”."
                  }
                </T>
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </form>

      <div className="lg:sticky lg:top-24">
        <p className="eyebrow mb-3 text-center">
          <T>Live preview</T>
        </p>
        <div className="paper relative overflow-hidden rounded-[2rem] border border-gold/40 p-7 pt-10 shadow-[var(--shadow-soft)] sm:p-9 sm:pt-12">
          <FloralCorner corner="top-left" className="absolute -left-4 -top-4 w-28" />
          <FloralCorner corner="bottom-right" className="absolute -bottom-4 -right-4 w-28" />
          <div className="relative text-center">
            <Heart className="mx-auto size-7 fill-rose text-rose" aria-hidden />
            <p className="mt-2 font-script text-4xl text-ink-dark">
              <T>With Love</T>
            </p>
            <OrnamentDivider className="mt-2 w-44" />
          </div>
          <div className="relative mt-6 rounded-2xl rounded-tr-sm bg-[#e7f3df] p-4 text-left shadow-sm">
            <p className="whitespace-pre-wrap break-words text-[0.95rem] leading-relaxed text-[#1f2a1c]" aria-live="polite">
              {preview}
            </p>
            <span className="mt-2 block text-right text-[0.7rem] text-[#5b6b55]">
              <T>Preview · not sent</T>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
