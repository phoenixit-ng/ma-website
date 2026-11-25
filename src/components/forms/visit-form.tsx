"use client";

import { useId, useRef } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircleIcon, WarningCircleIcon } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { Chip } from "@/components/ui/chip";
import { Field } from "@/components/ui/field";
import { HONEYPOT_FIELD, SCHOOL_SECTIONS, visitSchema, type VisitData, type VisitInput } from "@/lib/forms/schemas";
import { useSubmit } from "./use-submit";
import { Turnstile } from "./turnstile";

const EMPTY: VisitInput = { name: "", phone: "", email: "", sections: [], message: "", [HONEYPOT_FIELD]: "" };

export function VisitForm() {
  const uid = useId();
  const token = useRef("");
  const {
    register,
    handleSubmit,
    setValue,
    setError,
    watch,
    reset,
    formState: { errors },
  } = useForm<VisitInput, unknown, VisitData>({ resolver: zodResolver(visitSchema), defaultValues: EMPTY });

  const { state, submit, failures, reset: resetState } = useSubmit<VisitData>("/api/visit", (fieldErrors) => {
    for (const [field, message] of Object.entries(fieldErrors)) setError(field as keyof VisitInput, { message });
  });

  const sections = watch("sections") ?? [];
  const sending = state.status === "sending";

  if (state.status === "sent") {
    return (
      <div role="status" className="flex h-full flex-col items-start justify-center gap-4 rounded-2xl bg-success-surface p-8">
        <CheckCircleIcon aria-hidden size={40} weight="fill" className="text-success" />
        <p className="type-title text-ink">Thank you. Your request has reached the school.</p>
        <p className="text-ink-soft">
          Someone from the school office will call you to agree a time.
          {state.reference ? ` Your reference is ${state.reference}.` : null}
        </p>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            reset(EMPTY);
            resetState();
          }}
        >
          Send another request
        </Button>
      </div>
    );
  }

  return (
    <form noValidate onSubmit={handleSubmit((data) => submit({ ...data, turnstileToken: token.current }))} className="grid gap-5 sm:grid-cols-2">
      <Field id={`${uid}-name`} label="Your name" error={errors.name?.message}>
        {(control) => <input type="text" autoComplete="name" {...control} {...register("name")} />}
      </Field>
      <Field id={`${uid}-phone`} label="Phone number" error={errors.phone?.message}>
        {(control) => <input type="tel" autoComplete="tel" inputMode="tel" {...control} {...register("phone")} />}
      </Field>
      <Field id={`${uid}-email`} label="Email" optional error={errors.email?.message} className="sm:col-span-2">
        {(control) => <input type="email" autoComplete="email" {...control} {...register("email")} />}
      </Field>

      <fieldset className="sm:col-span-2">
        <legend className="text-[0.9375rem] font-semibold text-ink">Which section are you interested in?</legend>
        <div className="mt-2.5 flex flex-wrap gap-2">
          {SCHOOL_SECTIONS.map((section) => {
            const pressed = sections.includes(section);
            return (
              <Chip
                key={section}
                pressed={pressed}
                onToggle={() =>
                  setValue(
                    "sections",
                    pressed ? sections.filter((value) => value !== section) : [...sections, section],
                    { shouldDirty: true },
                  )
                }
              >
                {section}
              </Chip>
            );
          })}
        </div>
      </fieldset>

      <Field id={`${uid}-message`} label="Anything we should know?" optional error={errors.message?.message} className="sm:col-span-2">
        {(control) => <textarea rows={3} {...control} {...register("message")} />}
      </Field>

      {/* Honeypot: hidden from people and from assistive technology. */}
      <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label htmlFor={`${uid}-trap`}>Leave this field empty</label>
        <input id={`${uid}-trap`} type="text" tabIndex={-1} autoComplete="off" {...register(HONEYPOT_FIELD)} />
      </div>

      <Turnstile renew={failures} onToken={(value) => (token.current = value)} />

      <div className="flex flex-col gap-3 sm:col-span-2">
        <Button type="submit" variant="brand" size="lg" disabled={sending} className="w-full sm:w-auto sm:self-start">
          {sending ? "Sending" : "Request a visit"}
        </Button>
        {state.status === "failed" ? (
          <p role="alert" className="flex items-start gap-2 text-[0.9375rem] font-semibold text-error">
            <WarningCircleIcon aria-hidden size={20} weight="fill" className="mt-0.5 shrink-0" />
            {state.message}
          </p>
        ) : (
          <p className="text-sm text-ink-soft">We use these details only to arrange your visit.</p>
        )}
      </div>
    </form>
  );
}
