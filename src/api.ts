export type PaymentRequest = {
  id: string;
  reference: string;
  providerName: string;
  category: string;
  description: string;
  amount: string;
  assetCode: "USDC" | "XLM";
  assetIssuer: string;
  destination: string;
  status: "open" | "paid" | "expired";
  createdAt: string;
  dueAt: string;
  transactionHash?: string;
};

export type RegistryRecord = { configured: boolean; contractId: string; network: "testnet"; request: unknown | null; receipt: unknown | null };

const base = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:4000";

async function call<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${base}${path}`, {
    ...init,
    headers: { "content-type": "application/json", ...init?.headers }
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body.error ?? `API request failed (${response.status})`);
  return body as T;
}

export const api = {
  listRequests: () => call<{ requests: PaymentRequest[] }>("/api/requests"),
  getRequestByReference: (reference: string) => call<{ request: PaymentRequest }>(`/api/requests/reference/${encodeURIComponent(reference)}`),
  getRegistryRecord: (reference: string) => call<RegistryRecord>(`/api/registry/requests/${encodeURIComponent(reference)}`),
  createRequest: (request: Omit<PaymentRequest, "id" | "reference" | "status" | "createdAt">) =>
    call<{ request: PaymentRequest }>("/api/requests", { method: "POST", body: JSON.stringify(request) }),
  verifyPayment: (requestId: string, transactionHash: string) =>
    call<{ request: PaymentRequest; receipt: { hash: string; ledger: number; network: "testnet"; verifiedAt: string } }>("/api/payments/verify", { method: "POST", body: JSON.stringify({ requestId, transactionHash }) })
};

export { base as API_BASE_URL };
