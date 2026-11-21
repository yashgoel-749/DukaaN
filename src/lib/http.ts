import { createHash, randomBytes } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";

const sessionName = "dukaanse_session";
export const privateHeaders = {
  "Cache-Control": "private, no-store",
  "X-Robots-Tag": "noindex, nofollow",
};

export function ownerHash(request: NextRequest) {
  const token = request.cookies.get(sessionName)?.value;
  return token && /^[a-f0-9]{64}$/.test(token)
    ? createHash("sha256").update(token).digest("hex")
    : null;
}

export function sessionResponse(request: NextRequest) {
  const response = NextResponse.json(
    { ready: true },
    { headers: privateHeaders },
  );
  if (!ownerHash(request)) {
    response.cookies.set(sessionName, randomBytes(32).toString("hex"), {
      httpOnly: true,
      sameSite: "lax",
      secure:
        process.env.APP_MODE === "production" ||
        request.nextUrl.protocol === "https:",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });
  }
  return response;
}

export function sameOrigin(request: NextRequest) {
  const origin = request.headers.get("origin");
  if (!origin || request.headers.get("sec-fetch-site") === "cross-site")
    return false;
  // Next's internal URL may use localhost even when the browser uses 127.0.0.1.
  // Production uses the explicit public origin instead of trusting proxy headers.
  const expected =
    process.env.APP_ORIGIN ??
    `${request.nextUrl.protocol}//${request.headers.get("host")}`;
  try {
    return new URL(origin).origin === new URL(expected).origin;
  } catch {
    return false;
  }
}

export class BodyError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

export async function boundedJson(request: NextRequest): Promise<unknown> {
  if (!request.headers.get("content-type")?.startsWith("application/json"))
    throw new BodyError(415, "Send a JSON request.");
  const maxBytes = 32768;
  if (Number(request.headers.get("content-length")) > maxBytes)
    throw new BodyError(413, "Your request is too large.");
  const reader = request.body?.getReader();
  if (!reader) throw new BodyError(400, "Your request is empty.");
  const chunks: Uint8Array[] = [];
  let length = 0;
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      length += value.byteLength;
      if (length > maxBytes) {
        await reader.cancel();
        throw new BodyError(413, "Your request is too large.");
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }
  try {
    return JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch {
    throw new BodyError(
      400,
      "Your request could not be read. Please try again.",
    );
  }
}
