"use client";

import { useId, useRef, useState } from "react";
import { useForm, type FieldPath } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircleIcon, WarningCircleIcon } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { cn } from "@/lib/cn";
import { formatDate } from "@/lib/dates";
import { HONEYPOT_FIELD, applicationSchema, ENTRY_CLASSES, type ApplicationData, type ApplicationInput } from "@/lib/forms/schemas";
import { useSubmit } from "./use-submit";
import { Turnstile } from "./turnstile";

const EMPTY = {
  firstName: "",
  lastName: "",
  dob: "",
  gender: "",
  classApplying: "",
  guardianName: "",
  relationship: "",
  guardianPhone: "",
  guardianEmail: "",
  address: "",
  previousSchool: "",
  notes: "",
  consent: false,
  [HONEYPOT_FIELD]: "",
} as unknown as ApplicationInput;

const STEPS: { title: string; fields: FieldPath<ApplicationInput>[] }[] = [
  { title: "Your child", fields: ["firstName", "lastName", "dob", "gender", "classApplying"] },
  { title: "Parent or guardian", fields: ["guardianName", "relationship", "guardianPhone", "guardianEmail", "address"] },
  { title: "Previous school", fields: ["previousSchool", "notes"] },
  { title: "Check and send", fields: ["consent"] },
];

/** The online application: four short steps, validated one step at a time. No documents are uploaded. */
export function ApplicationForm() {
  const uid = useId();
  const token = useRef("");
  const [step, setStep] = useState(0);
  const heading = useRef<HTMLHeadingElement>(null);
  const {
    register,
    handleSubmit,
    trigger,
    getValues,
    setError,
    reset,
    formState: { errors },
  } = useForm<ApplicationInput, unknown, ApplicationData>({
    resolver: zodResolver(applicationSchema),
    defaultValues: EMPTY,
    mode: "onTouched",
  });

  const { state, submit, failures, reset: resetState } = useSubmit<ApplicationData>("/api/application", (fieldErrors) => {
    const fields = Object.keys(fieldErrors) as FieldPath<ApplicationInput>[];
    for (const field of fields) setError(field, { message: fieldErrors[field] });
    const first = STEPS.findIndex((entry) => entry.fields.some((field) => fields.includes(field)));
    if (first > -1) go(first);
  });
  const sending = state.status === "sending";
  const last = step === STEPS.length - 1;

  function go(next: number) {
    setStep(next);
    // Move focus to the step heading so keyboard and screen reader users land in the right place.
    requestAnimationFrame(() => heading.current?.focus());
  }

  async function next() {
    if (await trigger(STEPS[step].fields, { shouldFocus: true })) go(step + 1);
  }

  if (state.status === "sent") {
    return (
      <div role="status" className="flex flex-col items-start gap-4 rounded-2xl bg-success-surface p-8">
        <CheckCircleIcon aria-hidden size={40} weight="fill" className="text-success" />
        <p className="type-title text-ink">Thank you. Your application has reached the school.</p>
        <p className="max-w-[52ch] text-ink-soft">
          The school office will call you about the next step, which is usually a visit and a placement assessment.
          {state.reference ? ` Your reference is ${state.reference}.` : null}
        </p>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            reset(EMPTY);
            resetState();
            setStep(0);
          }}
        >
          Apply for another child
        </Button>
      </div>
    );
  }

  const values = getValues();
  const review: [string, string][] = [
    ["Child", `${values.firstName} ${values.lastName}`.trim()],
    ["Date of birth", values.dob ? formatDate(values.dob) : ""],
    ["Gender", values.gender],
    ["Class applying for", values.classApplying],
    ["Parent or guardian", [values.guardianName, values.relationship].filter(Boolean).join(", ")],
    ["Phone", values.guardianPhone],
    ["Email", values.guardianEmail ?? ""],
    ["Home address", values.address],
    ["Previous school", values.previousSchool ?? ""],
    ["Notes", values.notes ?? ""],
  ];

  const pane = (index: number) => cn("grid gap-5 sm:grid-cols-2", step !== index && "hidden");

  return (
    <form noValidate onSubmit={handleSubmit((data) => submit({ ...data, turnstileToken: token.current }))}>
      <ol aria-label="Application steps" className="mb-8 grid grid-cols-4 gap-2">
        {STEPS.map((entry, index) => (
          <li key={entry.title} aria-current={index === step ? "step" : undefined}>
            <span className={cn("block h-1 rounded-full", index <= step ? "bg-gold" : "bg-blue-200")} />
            <span className={cn("mt-2 block text-sm font-semibold", index === step ? "text-ink" : "text-ink-soft max-sm:sr-only")}>
              {entry.title}
            </span>
          </li>
        ))}
      </ol>

      <h3 ref={heading} tabIndex={-1} className="type-title mb-6 text-ink outline-none">
        {STEPS[step].title}
      </h3>

      <div className={pane(0)}>
        <Field id={`${uid}-first`} label="First name" error={errors.firstName?.message}>
          {(control) => <input type="text" {...control} {...register("firstName")} />}
        </Field>
        <Field id={`${uid}-last`} label="Surname" error={errors.lastName?.message}>
          {(control) => <input type="text" {...control} {...register("lastName")} />}
        </Field>
        <Field id={`${uid}-dob`} label="Date of birth" error={errors.dob?.message}>
          {(control) => <input type="date" {...control} {...register("dob")} />}
        </Field>
        <Field id={`${uid}-gender`} label="Gender" error={errors.gender?.message}>
          {(control) => (
            <select {...control} {...register("gender")}>
              <option value="">Choose one</option>
              <option>Female</option>
              <option>Male</option>
            </select>
          )}
        </Field>
        <Field id={`${uid}-class`} label="Class applying for" error={errors.classApplying?.message} className="sm:col-span-2">
          {(control) => (
            <select {...control} {...register("classApplying")}>
              <option value="">Choose a class</option>
              {ENTRY_CLASSES.map((entry) => (
                <option key={entry}>{entry}</option>
              ))}
            </select>
          )}
        </Field>
      </div>

      <div className={pane(1)}>
        <Field id={`${uid}-guardian`} label="Full name" error={errors.guardianName?.message}>
          {(control) => <input type="text" autoComplete="name" {...control} {...register("guardianName")} />}
        </Field>
        <Field id={`${uid}-relationship`} label="Relationship to the child" error={errors.relationship?.message}>
          {(control) => (
            <select {...control} {...register("relationship")}>
              <option value="">Choose one</option>
              <option>Mother</option>
              <option>Father</option>
              <option>Guardian</option>
            </select>
          )}
        </Field>
        <Field id={`${uid}-gphone`} label="Phone number" error={errors.guardianPhone?.message}>
          {(control) => <input type="tel" autoComplete="tel" inputMode="tel" {...control} {...register("guardianPhone")} />}
        </Field>
        <Field id={`${uid}-gemail`} label="Email" optional error={errors.guardianEmail?.message}>
          {(control) => <input type="email" autoComplete="email" {...control} {...register("guardianEmail")} />}
        </Field>
        <Field id={`${uid}-address`} label="Home address" error={errors.address?.message} className="sm:col-span-2">
          {(control) => <textarea rows={2} autoComplete="street-address" {...control} {...register("address")} />}
        </Field>
      </div>

      <div className={pane(2)}>
        <Field
          id={`${uid}-previous`}
          label="Previous school"
          optional
          hint="Leave this empty if your child has not been to school before."
          error={errors.previousSchool?.message}
          className="sm:col-span-2"
        >
          {(control) => <input type="text" {...control} {...register("previousSchool")} />}
        </Field>
        <Field
          id={`${uid}-notes`}
          label="Anything the school should know?"
          optional
          hint="For example a medical need, or a sibling already at Manna Academy."
          error={errors.notes?.message}
          className="sm:col-span-2"
        >
          {(control) => <textarea rows={4} {...control} {...register("notes")} />}
        </Field>
        <p className="text-[0.9375rem] text-ink-soft sm:col-span-2">
          You do not upload documents here. Bring school reports and the other documents to the school office.
        </p>
      </div>

      <div className={cn(step !== 3 && "hidden")}>
        <dl className="grid gap-x-8 gap-y-3 rounded-2xl bg-tint p-6 sm:grid-cols-2">
          {review
            .filter(([, value]) => value)
            .map(([label, value]) => (
              <div key={label}>
                <dt className="text-sm font-semibold text-ink-soft">{label}</dt>
                <dd className="break-words text-ink">{value}</dd>
              </div>
            ))}
        </dl>
        <div className="mt-6 flex items-start gap-3">
          <input
            id={`${uid}-consent`}
            type="checkbox"
            aria-invalid={errors.consent ? true : undefined}
            aria-describedby={errors.consent ? `${uid}-consent-error` : undefined}
            className="mt-1 size-5 shrink-0 accent-(--brand-blue)"
            {...register("consent")}
          />
          <label htmlFor={`${uid}-consent`} className="text-ink">
            These details are correct, and the school may contact me about this application.
          </label>
        </div>
        {errors.consent ? (
          <p id={`${uid}-consent-error`} className="mt-2 text-sm font-semibold text-error">
            {errors.consent.message}
          </p>
        ) : null}
      </div>

      <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label htmlFor={`${uid}-trap`}>Leave this field empty</label>
        <input id={`${uid}-trap`} type="text" tabIndex={-1} autoComplete="off" {...register(HONEYPOT_FIELD)} />
      </div>

      {last ? (
        <div className="mt-6">
          <Turnstile renew={failures} onToken={(value) => (token.current = value)} />
        </div>
      ) : null}

      <div className="mt-8 flex flex-wrap items-center gap-3">
        {step > 0 ? (
          <Button variant="ghost" size="lg" onClick={() => go(step - 1)} disabled={sending}>
            Back
          </Button>
        ) : null}
        {last ? (
          <Button type="submit" variant="brand" size="lg" disabled={sending}>
            {sending ? "Sending" : "Send application"}
          </Button>
        ) : (
          <Button variant="brand" size="lg" onClick={next}>
            Continue
          </Button>
        )}
      </div>
      {state.status === "failed" ? (
        <p role="alert" className="mt-4 flex items-start gap-2 text-[0.9375rem] font-semibold text-error">
          <WarningCircleIcon aria-hidden size={20} weight="fill" className="mt-0.5 shrink-0" />
          {state.message}
        </p>
      ) : null}
    </form>
  );
}
