"use client";

import { useId, useRef } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircleIcon, WarningCircleIcon } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { HONEYPOT_FIELD, ENQUIRY_CATEGORIES, enquirySchema, type EnquiryData, type EnquiryInput } from "@/lib/forms/schemas";
import { useSubmit } from "./use-submit";
import { Turnstile } from "./turnstile";

const EMPTY = { name: "", phone: "", email: "", category: "", message: "", [HONEYPOT_FIELD]: "" } as unknown as EnquiryInput;

export function EnquiryForm() {
  const uid = useId();
  const token = useRef("");
  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors },
  } = useForm<EnquiryInput, unknown, EnquiryData>({ resolver: zodResolver(enquirySchema), defaultValues: EMPTY });

  const { state, submit, failures, reset: resetState } = useSubmit<EnquiryData>("/api/enquiry", (fieldErrors) => {
    for (const [field, message] of Object.entries(fieldErrors)) setError(field as keyof EnquiryInput, { message });
  });
  const sending = state.status === "sending";

  if (state.status === "sent") {
    return (
      <div role="status" className="flex flex-col items-start gap-4 rounded-2xl bg-success-surface p-8">
        <CheckCircleIcon aria-hidden size={40} weight="fill" className="text-success" />
        <p className="type-title text-ink">Thank you. Your message has reached the school.</p>
        <p className="text-ink-soft">
          We will reply using the contact details you gave.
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
          Send another message
        </Button>
      </div>
    );
  }

  return (
    <form noValidate onSubmit={handleSubmit((data) => submit({ ...data, turnstileToken: token.current }))} className="grid gap-5 sm:grid-cols-2">
      <Field id={`${uid}-name`} label="Your name" error={errors.name?.message} className="sm:col-span-2">
        {(control) => <input type="text" autoComplete="name" {...control} {...register("name")} />}
      </Field>
      <Field id={`${uid}-phone`} label="Phone number" hint="Give a phone number, an email address, or both." error={errors.phone?.message}>
        {(control) => <input type="tel" autoComplete="tel" inputMode="tel" {...control} {...register("phone")} />}
      </Field>
      <Field id={`${uid}-email`} label="Email" hint="We reply to this address." error={errors.email?.message}>
        {(control) => <input type="email" autoComplete="email" {...control} {...register("email")} />}
      </Field>
      <Field id={`${uid}-category`} label="What is your enquiry about?" error={errors.category?.message} className="sm:col-span-2">
        {(control) => (
          <select {...control} {...register("category")}>
            <option value="">Choose one</option>
            {ENQUIRY_CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        )}
      </Field>
      <Field id={`${uid}-message`} label="Your message" error={errors.message?.message} className="sm:col-span-2">
        {(control) => <textarea rows={5} {...control} {...register("message")} />}
      </Field>

      <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label htmlFor={`${uid}-trap`}>Leave this field empty</label>
        <input id={`${uid}-trap`} type="text" tabIndex={-1} autoComplete="off" {...register(HONEYPOT_FIELD)} />
      </div>

      <Turnstile renew={failures} onToken={(value) => (token.current = value)} />

      <div className="flex flex-col gap-3 sm:col-span-2">
        <Button type="submit" variant="brand" size="lg" disabled={sending} className="w-full sm:w-auto sm:self-start">
          {sending ? "Sending" : "Send message"}
        </Button>
        {state.status === "failed" ? (
          <p role="alert" className="flex items-start gap-2 text-[0.9375rem] font-semibold text-error">
            <WarningCircleIcon aria-hidden size={20} weight="fill" className="mt-0.5 shrink-0" />
            {state.message}
          </p>
        ) : null}
      </div>
    </form>
  );
}
