"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";

function FormSkeleton({ rows }: { rows: number }) {
  return (
    <div aria-hidden className="grid gap-5 sm:grid-cols-2">
      {Array.from({ length: rows }, (_, index) => (
        <div key={index} className={index >= 2 ? "sm:col-span-2" : undefined}>
          <div className="h-4 w-28 rounded bg-blue-100" />
          <div className="mt-2 h-12 rounded-md bg-blue-50 ring-1 ring-blue-100" />
        </div>
      ))}
      <div className="h-14 w-44 rounded-full bg-blue-100" />
    </div>
  );
}

// The forms bring a validation library with them, so each one is fetched only when it is needed.
const forms = {
  visit: { rows: 5, Form: dynamic(() => import("./visit-form").then((module) => module.VisitForm), { ssr: false, loading: () => <FormSkeleton rows={5} /> }) },
  enquiry: { rows: 5, Form: dynamic(() => import("./enquiry-form").then((module) => module.EnquiryForm), { ssr: false, loading: () => <FormSkeleton rows={5} /> }) },
  application: { rows: 5, Form: dynamic(() => import("./application-form").then((module) => module.ApplicationForm), { ssr: false, loading: () => <FormSkeleton rows={5} /> }) },
} as const;

/**
 * Loads a form when the visitor scrolls near it. Until then a placeholder of the same shape holds
 * the space. Without JavaScript the forms cannot post, so the fallback gives the phone and email.
 */
export function LazyForm({ kind }: { kind: keyof typeof forms }) {
  const ref = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  const { rows, Form } = forms[kind];

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setNear(true);
          observer.disconnect();
        }
      },
      { rootMargin: "800px 0px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className="min-h-[26rem]">
      {near ? <Form /> : <FormSkeleton rows={rows} />}
      <noscript>
        <p className="mt-4 font-semibold text-ink">
          This form needs JavaScript. Please call the school office on 0802 271 4004 or email info@mannaacademy.sch.ng.
        </p>
      </noscript>
    </div>
  );
}
