"use client";

import { useId, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { WarningCircleIcon } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { FALLBACK, failureMessage, type ServerReply } from "@/components/forms/failure-message";
import { Turnstile } from "@/components/forms/turnstile";
import { HONEYPOT_FIELD } from "@/lib/forms/schemas";
import type { ReportCard as Card, ResultSummary } from "@/lib/results/portal";
import { reportFileName } from "@/lib/results/filename";
import { resultLookupSchema, type ResultLookupData, type ResultLookupInput } from "@/lib/results/schema";
import { ReportCard } from "./report-card";

const SIDE_BY_SIDE = "sm:grid sm:row-span-4 sm:grid-rows-subgrid sm:gap-y-2";
const EMPTY: ResultLookupInput ={ regNo: "", dob: "", [HONEYPOT_FIELD]: "" };

type Found = { student: { name: string; admissionNo: string }; results: ResultSummary[] };
type Opened = { examId: number; card: Card };

async function readReply<T>(response: Response) {
  return (await response.json().catch(() => ({ ok: false }))) as ServerReply & T;
}

/**
 * Parents enter the registration number and date of birth. The site swaps them for a short-lived
 * token held in a cookie the page cannot read, then lists the published results to open or download.
 */
export function ResultsLookup() {
  const uid = useId();
  const token = useRef("");
  const [busy, setBusy] = useState(false);
  const [failures, setFailures] = useState(0);
  const [message, setMessage] = useState("");
  const [found, setFound] = useState<Found | null>(null);
  const [opened, setOpened] = useState<Opened | null>(null);
  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors },
  } = useForm<ResultLookupInput, unknown, ResultLookupData>({ resolver: zodResolver(resultLookupSchema), defaultValues: EMPTY });

  function fail(text: string) {
    setFailures((count) => count + 1);
    setMessage(text);
  }

  function startAgain(text = "") {
    setFound(null);
    setOpened(null);
    setMessage(text);
    reset(EMPTY);
  }

  async function search(data: ResultLookupData) {
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch("/api/results/lookup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, turnstileToken: token.current }),
      });
      const reply = await readReply<Partial<Found>>(response);
      if (response.ok && reply.ok && reply.student && reply.results) {
        setFound({ student: reply.student, results: reply.results });
        return;
      }
      if (response.status === 400 && reply.errors) {
        for (const [field, text] of Object.entries(reply.errors)) setError(field as keyof ResultLookupInput, { message: text });
      }
      fail(failureMessage(response.status, reply));
    } catch {
      fail(FALLBACK);
    } finally {
      setBusy(false);
    }
  }

  async function open(examId: number) {
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch(`/api/results/report?exam=${examId}`, { cache: "no-store" });
      const reply = await readReply<{ card?: Card }>(response);
      if (response.ok && reply.ok && reply.card) {
        setOpened({ examId, card: reply.card });
        return;
      }
      if (response.status === 401) startAgain(reply.message ?? "Your search has expired. Please search again.");
      else setMessage(reply.message ?? FALLBACK);
    } catch {
      setMessage(FALLBACK);
    } finally {
      setBusy(false);
    }
  }

  // Fetched rather than linked, so an expired search shows a message instead of saving an error page as a PDF.
  async function download(examId: number) {
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch(`/api/results/pdf?exam=${examId}`, { cache: "no-store" });
      if (response.ok && response.headers.get("content-type")?.startsWith("application/pdf")) {
        const url = URL.createObjectURL(await response.blob());
        const link = document.createElement("a");
        link.href = url;
        link.download = reportFileName(found?.student.name ?? "");
        document.body.appendChild(link);
        link.click();
        link.remove();
        setTimeout(() => URL.revokeObjectURL(url), 10_000);
        return;
      }
      const reply = await readReply<object>(response);
      if (response.status === 401) startAgain(reply.message ?? "Your search has expired. Please search again.");
      else setMessage(reply.message ?? FALLBACK);
    } catch {
      setMessage(FALLBACK);
    } finally {
      setBusy(false);
    }
  }

  const alert = message ? (
    <p role="alert" className="flex items-start gap-2 text-[0.9375rem] font-semibold text-error">
      <WarningCircleIcon aria-hidden size={20} weight="fill" className="mt-0.5 shrink-0" />
      {message}
    </p>
  ) : null;

  if (opened) {
    return (
      <div className="grid grid-cols-[minmax(0,1fr)] gap-6">
        <div className="flex flex-wrap gap-3">
          <Button variant="ghost" size="sm" onClick={() => setOpened(null)}>
            Back to the list
          </Button>
          <Button variant="brand" size="sm" disabled={busy} onClick={() => download(opened.examId)}>
            {busy ? "Preparing the PDF" : "Download the PDF"}
          </Button>
        </div>
        {alert}
        <ReportCard card={opened.card} />
      </div>
    );
  }

  if (found) {
    return (
      <div className="grid grid-cols-[minmax(0,1fr)] gap-6">
        <div>
          <h2 className="type-title text-ink">{found.student.name}</h2>
          <p className="mt-1 text-ink-soft">Registration number {found.student.admissionNo}</p>
        </div>
        <ul className="divide-y divide-blue-200 border-y border-blue-200">
          {found.results.map((result) => (
            <li key={result.examId} className="flex flex-wrap items-center justify-between gap-4 py-4">
              <div>
                <p className="font-semibold text-ink">{result.title}</p>
                <p className="text-sm text-ink-soft">
                  {result.className} · {result.term} · {result.session}
                </p>
              </div>
              <Button variant="brand" size="sm" disabled={busy} onClick={() => open(result.examId)}>
                View result
              </Button>
            </li>
          ))}
        </ul>
        {alert}
        <Button variant="ghost" size="sm" className="self-start" onClick={() => startAgain()}>
          Search for another child
        </Button>
      </div>
    );
  }

  return (
    <form noValidate onSubmit={handleSubmit(search)} className="flex max-w-xl flex-col gap-5">
      {/* Each field is a subgrid over four rows (label, hint, box, error) so the two boxes stay level side by side. */}
      <div className="grid gap-5 sm:grid-cols-[minmax(0,1fr)_13rem] sm:grid-rows-[repeat(4,auto)] sm:gap-x-5 sm:gap-y-2">
        <Field id={`${uid}-reg`} label="Registration number" hint="As it appears on your child's school records." error={errors.regNo?.message} className={SIDE_BY_SIDE}>
          {(control) => <input type="text" autoComplete="off" spellCheck={false} {...control} {...register("regNo")} />}
        </Field>
        <Field id={`${uid}-dob`} label="Date of birth" hint="Day, month and year." error={errors.dob?.message} className={SIDE_BY_SIDE}>
          {(control) => <input type="date" max={new Date().toISOString().slice(0, 10)} {...control} {...register("dob")} />}
        </Field>
      </div>

      {/* Honeypot: hidden from people and from assistive technology. */}
      <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label htmlFor={`${uid}-trap`}>Leave this field empty</label>
        <input id={`${uid}-trap`} type="text" tabIndex={-1} autoComplete="off" {...register(HONEYPOT_FIELD)} />
      </div>

      <Turnstile renew={failures} onToken={(value) => (token.current = value)} />

      <div className="flex flex-col gap-3">
        <Button type="submit" variant="brand" size="lg" disabled={busy} className="w-full sm:w-auto sm:self-start">
          {busy ? "Searching" : "Check results"}
        </Button>
        {alert ?? <p className="text-sm text-ink-soft">We use these details only to find your child's results.</p>}
      </div>
    </form>
  );
}
