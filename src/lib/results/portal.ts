// Result lookup through the portal API (ma-portal, WebsiteApiResults.php). Server only.
import { PortalError, portalRequest, portalRequestBinary, type PortalConfig } from "@/lib/portal/client";

export type ResultSummary = { examId: number; session: string; term: string; title: string; className: string };

export type LookupReply = {
  student: { name: string; admissionNo: string };
  results: ResultSummary[];
  token: string;
  expiresAt: string;
};

type Remark = { comment: string; name: string; date: string };

/** The frozen card the portal stores at publish time (ResultCard::build), with images inlined as data URIs. */
export type ReportCard = {
  school: { name: string; address: string; established: string };
  student: { name: string; admissionNo: string; rollNo: string; dob: string; fatherName: string; motherName: string };
  exam: { id: number; title: string; term: string; session: string; className: string; sectionName: string };
  columns: { code: string; name: string; max: number }[];
  subjects: { no: number; name: string; optional: boolean; cells: Record<string, string>; total: string; remark: string }[];
  totals: { obtainable: string; obtained: string; average: string };
  ratings: { group: string; items: { name: string; value: number | null }[] }[];
  remarks: { teacher: Remark; principal: Remark };
  images: {
    logoLeft: string | null;
    logoRight: string | null;
    photo: string | null;
    teacherSignature: string | null;
    principalSignature: string | null;
  };
};

const notFound = (error: unknown) => error instanceof PortalError && error.status === 404;

export async function lookupResults(config: PortalConfig, input: { regNo: string; dob: string; clientIp: string }): Promise<LookupReply | null> {
  try {
    return (await portalRequest<LookupReply>(config, "POST", "/api/v1/results/lookup", { body: input })).data;
  } catch (error) {
    if (notFound(error)) return null;
    throw error;
  }
}

export async function fetchReport(config: PortalConfig, token: string, examId: number): Promise<ReportCard | null> {
  try {
    return (await portalRequest<ReportCard>(config, "POST", "/api/v1/results/report", { body: { token, examId } })).data;
  } catch (error) {
    if (notFound(error)) return null;
    throw error;
  }
}

export async function fetchPdf(config: PortalConfig, token: string, examId: number): Promise<ArrayBuffer | null> {
  const reply = await portalRequestBinary(config, "/api/v1/results/pdf", { token, examId });
  if (reply.status === 404) return null;
  if (reply.status !== 200 || !reply.contentType.startsWith("application/pdf")) {
    throw new PortalError(reply.status, "bad_response");
  }
  return reply.body;
}
