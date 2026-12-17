import type { ReportCard as Card } from "@/lib/results/portal";

function Detail({ label, value }: { label: string; value: string }) {
  if (!value) return null;
  return (
    <div>
      <dt className="text-sm text-ink-soft">{label}</dt>
      <dd className="font-semibold text-ink">{value}</dd>
    </div>
  );
}

function Remark({ title, remark, signature }: { title: string; remark: Card["remarks"]["teacher"]; signature: string | null }) {
  if (!remark.comment && !remark.name) return null;
  return (
    <div className="rounded-xl border border-blue-200 p-5">
      <h3 className="text-[0.9375rem] font-semibold text-ink">{title}</h3>
      {remark.comment ? <p className="mt-2 text-ink-soft">{remark.comment}</p> : null}
      <div className="mt-4 flex flex-wrap items-end gap-4 text-sm text-ink-soft">
        {remark.name ? <span>{remark.name}</span> : null}
        {remark.date ? <span>{remark.date}</span> : null}
        {signature ? <img src={signature} alt={`Signature of ${remark.name || title}`} className="h-10 w-auto" /> : null}
      </div>
    </div>
  );
}

/** The published result as the portal froze it. The grade table scrolls inside its own box on small screens. */
export function ReportCard({ card }: { card: Card }) {
  const { student, exam, columns, subjects, totals, ratings, remarks, images } = card;
  return (
    <article aria-labelledby="report-card-title" className="rounded-2xl bg-white p-5 shadow-[0_10px_40px_rgba(16,24,64,0.08)] sm:p-8">
      <header className="flex flex-wrap items-start justify-between gap-6 border-b border-blue-200 pb-6">
        <div className="flex items-start gap-4">
          {images.photo ? (
            <img src={images.photo} alt={`Photo of ${student.name}`} className="size-20 shrink-0 rounded-lg object-cover" />
          ) : null}
          <div>
            <h2 id="report-card-title" className="type-title text-ink">
              {student.name}
            </h2>
            <p className="mt-1 text-ink-soft">
              {exam.title} · {exam.session}
            </p>
          </div>
        </div>
        <dl className="grid grid-cols-2 gap-x-8 gap-y-3 sm:grid-cols-3">
          <Detail label="Registration number" value={student.admissionNo} />
          <Detail label="Class" value={[exam.className, exam.sectionName].filter(Boolean).join(" ")} />
          <Detail label="Term" value={exam.term} />
        </dl>
      </header>

      <div className="mt-6 overflow-x-auto" tabIndex={0} role="region" aria-label="Subject scores">
        <table className="w-full min-w-[36rem] border-collapse text-left text-[0.9375rem]">
          <thead>
            <tr className="border-b border-blue-200 text-ink">
              <th scope="col" className="py-2 pr-3 font-semibold">
                Subject
              </th>
              {columns.map((column) => (
                <th key={column.code} scope="col" className="px-3 py-2 text-right font-semibold">
                  {column.name}
                  <span className="block text-xs font-normal text-ink-soft">out of {column.max}</span>
                </th>
              ))}
              <th scope="col" className="px-3 py-2 text-right font-semibold">
                Total
              </th>
              <th scope="col" className="py-2 pl-3 font-semibold">
                Remark
              </th>
            </tr>
          </thead>
          <tbody>
            {subjects.map((subject) => (
              <tr key={subject.no} className="border-b border-blue-100">
                <th scope="row" className="py-2 pr-3 font-normal text-ink">
                  {subject.name}
                </th>
                {columns.map((column) => (
                  <td key={column.code} className="px-3 py-2 text-right tabular-nums text-ink-soft">
                    {subject.cells[column.code] ?? ""}
                  </td>
                ))}
                <td className="px-3 py-2 text-right font-semibold tabular-nums text-ink">{subject.total}</td>
                <td className="py-2 pl-3 text-ink-soft">{subject.remark}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <dl className="mt-6 flex flex-wrap gap-x-10 gap-y-3">
        <Detail label="Total obtainable" value={totals.obtainable} />
        <Detail label="Total obtained" value={totals.obtained} />
        <Detail label="Average" value={totals.average} />
      </dl>

      {ratings.length ? (
        <div className="mt-8 grid gap-6 sm:grid-cols-2">
          {ratings.map((group) => (
            <div key={group.group}>
              <h3 className="text-[0.9375rem] font-semibold text-ink">{group.group}</h3>
              <ul className="mt-2 divide-y divide-blue-100 text-[0.9375rem]">
                {group.items.map((item) => (
                  <li key={item.name} className="flex justify-between gap-4 py-1.5">
                    <span className="text-ink-soft">{item.name}</span>
                    <span className="tabular-nums text-ink">{item.value ?? ""}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      ) : null}

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <Remark title="Class teacher's remark" remark={remarks.teacher} signature={images.teacherSignature} />
        <Remark title="Principal's remark" remark={remarks.principal} signature={images.principalSignature} />
      </div>
    </article>
  );
}
