import { z } from "zod";
import { mockApi } from "./mock";

const API_URL = process.env.VERCEL_DAILY_API_URL;
const BYPASS_TOKEN = process.env.VERCEL_DAILY_API_BYPASS_TOKEN;

export class ApiError extends Error {
  constructor(
    readonly path: string,
    readonly status: number,
  ) {
    super(`Vercel Daily API request to ${path} failed with ${status}`);
  }
}

export function apiFetch(path: string, init: RequestInit = {}): Promise<Response> {
  if (!API_URL) return mockApi(path, init);

  const headers = new Headers(init.headers);
  headers.set("accept", "application/json");
  if (BYPASS_TOKEN) headers.set("x-vercel-protection-bypass", BYPASS_TOKEN);

  return fetch(`${API_URL}${path}`, { ...init, headers });
}

const envelopeSchema = z.object({ success: z.literal(true), data: z.unknown() });

export async function parseData<T extends z.ZodType>(
  response: Response,
  schema: T,
): Promise<z.infer<T>> {
  const { data } = envelopeSchema.parse(await response.json());
  return schema.parse(data);
}

export async function getData<T extends z.ZodType>(path: string, schema: T): Promise<z.infer<T>> {
  const response = await apiFetch(path);
  if (!response.ok) throw new ApiError(path, response.status);
  return parseData(response, schema);
}
