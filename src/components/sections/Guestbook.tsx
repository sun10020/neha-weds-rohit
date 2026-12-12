"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { AnimatePresence, motion } from "framer-motion";
import { FlaskConical, Globe2, Heart, PenLine, Quote } from "lucide-react";
import { startTransition, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { wedding } from "@/config/wedding";
import { useT } from "@/i18n/client";
import { T } from "@/i18n/T";
import { useInvitedGuest } from "@/lib/invited-guest";
import { cn, initials } from "@/lib/utils";
import { resolveWishesStore, type Wish, type WishesStore } from "@/lib/wishes-store";
import { Button } from "@/components/ui/Button";

const wishSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name.").max(60, "Name is too long."),
  relationship: z.string().trim().max(60, "Keep this under 60 characters.").optional().or(z.literal("")),
  message: z
    .string()
    .trim()
    .min(5, "Please write a few words.")
    .max(500, "Please keep it under 500 characters.")
    .refine((m) => !/(https?:\/\/|www\.)/i.test(m), "Links aren't allowed in wishes."),
});
type WishValues = z.infer<typeof wishSchema>;

const CARD_TINTS = ["bg-ivory", "bg-[#fbefe8]", "bg-[#f3f1e6]", "bg-[#fdf6e7]"];

function WishCard({
  wish,
  sample,
  index,
}: {
  wish: Pick<Wish, "name" | "relationship" | "message">;
  sample?: boolean;
  index: number;
}) {
  return (
    <motion.li
      layout
      initial={{ opacity: 0, y: 20, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.5 }}
      className={cn("relative mb-5 break-inside-avoid rounded-3xl border border-gold/30 p-6 shadow-[var(--shadow-card)]", CARD_TINTS[index % CARD_TINTS.length])}
    >
      <Quote className="absolute right-5 top-5 size-7 text-gold/30" aria-hidden />
      <p className="pr-7 font-serif text-xl italic leading-relaxed text-ink-dark">
        “{sample ? <T>{wish.message}</T> : wish.message}”
      </p>
      <div className="mt-5 flex items-center gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-full bg-gold/15 font-serif text-lg font-semibold text-gold-dark">
          {initials(wish.name)}
        </span>
        <div className="min-w-0">
          <p className="truncate font-bold text-ink-dark">{sample ? <T>{wish.name}</T> : wish.name}</p>
          {wish.relationship && (
            <p className="truncate text-sm text-ink-soft">{sample ? <T>{wish.relationship}</T> : wish.relationship}</p>
          )}
        </div>
        {sample && (
          <span className="ml-auto rounded-full bg-sand px-2 py-0.5 text-[0.65rem] font-bold uppercase tracking-wider text-ink-soft">
            <T>Sample</T>
          </span>
        )}
      </div>
    </motion.li>
  );
}

export function Guestbook() {
  const t = useT();
  const invitedGuest = useInvitedGuest();
  const [store, setStore] = useState<WishesStore | null>(null);
  const [wishes, setWishes] = useState<Wish[]>([]);
  const [justPosted, setJustPosted] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    reset,
    getValues,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<WishValues>({
    resolver: zodResolver(wishSchema),
    mode: "onTouched",
    defaultValues: { name: "", relationship: "", message: "" },
  });

  useEffect(() => {
    let cancelled = false;
    resolveWishesStore().then(async (s) => {
      const list = await s.list();
      if (!cancelled) startTransition(() => {
        setStore(s);
        setWishes(list);
      });
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (invitedGuest && !getValues("name")) setValue("name", invitedGuest);
  }, [invitedGuest, getValues, setValue]);

  const onSubmit = async (values: WishValues) => {
    if (!store) return;
    setSubmitError(null);
    try {
      const wish = await store.add({
        name: values.name,
        relationship: values.relationship || undefined,
        message: values.message,
      });
      setWishes((prev) => [wish, ...prev]);
      setJustPosted(values.name.split(" ")[0] ?? values.name);
      reset({ name: values.name, relationship: values.relationship, message: "" });
      window.setTimeout(() => setJustPosted(null), 5000);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "We couldn't save your wish. Please try again.");
    }
  };

  const remote = store?.kind === "remote";
  const showSamples = !remote || wishes.length === 0;

  return (
    <div className="grid gap-12 lg:grid-cols-[0.85fr_1.15fr]">
      <div>
        <form
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className="paper gold-frame relative overflow-hidden rounded-[2rem] p-6 shadow-[var(--shadow-card)] sm:p-8"
        >
          <h3 className="flex items-center gap-2 text-3xl font-medium">
            <PenLine className="size-6 text-gold" aria-hidden /> <T>Sign our guestbook</T>
          </h3>
          <div className="mt-6 space-y-5">
            <div>
              <label htmlFor="gb-name" className="label">
                <T>Your name</T> <span className="text-rose-dark">*</span>
              </label>
              <input id="gb-name" className="field" autoComplete="name" aria-invalid={errors.name ? "true" : "false"} {...register("name")} />
              {errors.name?.message && (
                <p className="field-error" role="alert">
                  <T>{errors.name.message}</T>
                </p>
              )}
            </div>
            <div>
              <label htmlFor="gb-rel" className="label">
                <T>Relationship</T> <span className="font-normal text-ink-soft">(<T>optional</T>)</span>
              </label>
              <input
                id="gb-rel"
                className="field"
                placeholder={t("e.g. Groom's cousin")}
                aria-invalid={errors.relationship ? "true" : "false"}
                {...register("relationship")}
              />
              {errors.relationship?.message && (
                <p className="field-error" role="alert">
                  <T>{errors.relationship.message}</T>
                </p>
              )}
            </div>
            <div>
              <label htmlFor="gb-message" className="label">
                <T>Your message</T> <span className="text-rose-dark">*</span>
              </label>
              <textarea id="gb-message" rows={4} className="field resize-y" aria-invalid={errors.message ? "true" : "false"} {...register("message")} />
              {errors.message?.message && (
                <p className="field-error" role="alert">
                  <T>{errors.message.message}</T>
                </p>
              )}
            </div>
          </div>
          <Button
            type="submit"
            variant="primary"
            size="lg"
            className="mt-6 w-full"
            disabled={isSubmitting || !store}
            icon={<Heart className="size-4" aria-hidden />}
          >
            <T>{isSubmitting ? "Saving…" : "Leave your wish"}</T>
          </Button>
          {submitError && (
            <p className="field-error mt-3" role="alert">
              <T>{submitError}</T>
            </p>
          )}

          <AnimatePresence>
            {justPosted && (
              <motion.div
                role="status"
                className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-ivory/95 p-6 text-center"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <div className="relative">
                  {[0, 1, 2, 3, 4, 5].map((i) => (
                    <motion.span
                      key={i}
                      className="absolute left-1/2 top-1/2 text-rose"
                      initial={{ x: 0, y: 0, opacity: 1, scale: 0.6 }}
                      animate={{ x: Math.cos((i / 6) * Math.PI * 2) * 60, y: Math.sin((i / 6) * Math.PI * 2) * 60, opacity: 0, scale: 1 }}
                      transition={{ duration: 1.2, ease: "easeOut" }}
                    >
                      <Heart className="size-4 fill-rose" aria-hidden />
                    </motion.span>
                  ))}
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: [0, 1.25, 1] }}
                    transition={{ duration: 0.6 }}
                    className="grid size-16 place-items-center rounded-full bg-rose/20"
                  >
                    <Heart className="size-8 fill-rose text-rose" aria-hidden />
                  </motion.span>
                </div>
                <p className="mt-5 font-script text-4xl text-ink-dark">
                  <T vars={{ name: justPosted }}>{"Thank you, {name}!"}</T>
                </p>
                <p className="mt-1 font-serif text-lg italic text-ink-soft">
                  <T>Your wish has been added to our guestbook.</T>
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </form>
        {store && (
          <p
            className={cn(
              "mt-4 flex gap-2 rounded-2xl border p-4 text-sm text-ink-soft",
              remote ? "border-olive/30 bg-olive/5" : "border-dashed border-gold/50 bg-ivory/60",
            )}
            data-testid="guestbook-mode"
          >
            {remote ? (
              <>
                <Globe2 className="mt-0.5 size-4 shrink-0 text-olive" aria-hidden />
                <span>
                  <T>Your wish is shared with the couple and everyone visiting this page.</T>
                </span>
              </>
            ) : (
              <>
                <FlaskConical className="mt-0.5 size-4 shrink-0 text-gold-dark" aria-hidden />
                <span>
                  <strong className="text-ink">
                    <T>Demo guestbook.</T>
                  </strong>{" "}
                  <T>Wishes are saved only in this browser. To make sure the couple sees your wishes, also send them on WhatsApp above.</T>
                </span>
              </>
            )}
          </p>
        )}
      </div>

      <div>
        <ul className="columns-1 gap-5 sm:columns-2" aria-label={t("Guest wishes")}>
          <AnimatePresence initial={false}>
            {wishes.map((w, i) => (
              <WishCard key={w.id} wish={w} index={i} />
            ))}
          </AnimatePresence>
          {showSamples &&
            wedding.guestbook.sampleWishes.map((w, i) => <WishCard key={`sample-${i}`} wish={w} sample index={wishes.length + i} />)}
        </ul>
      </div>
    </div>
  );
}
