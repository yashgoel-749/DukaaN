import { NextRequest, NextResponse } from "next/server";
import {
  BodyError,
  boundedJson,
  ownerHash,
  privateHeaders,
  sameOrigin,
} from "@/lib/http";
import { requestDraftSchema } from "@/lib/requests";
import {
  appMode,
  listRequests,
  saveRequest,
  StoreError,
} from "@/lib/request-store";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const owner = ownerHash(request);
  if (!owner)
    return NextResponse.json(
      {
        requests: [],
        mode: process.env.APP_MODE === "production" ? "production" : "demo",
      },
      { headers: privateHeaders },
    );
  try {
    return NextResponse.json(
      { requests: await listRequests(owner), mode: appMode() },
      { headers: privateHeaders },
    );
  } catch {
    return NextResponse.json(
      { error: "Requests are temporarily unavailable. Please try again." },
      { status: 503, headers: privateHeaders },
    );
  }
}

export async function POST(request: NextRequest) {
  if (!sameOrigin(request))
    return NextResponse.json(
      { error: "Requests must come from this website." },
      { status: 403, headers: privateHeaders },
    );
  const owner = ownerHash(request);
  if (!owner)
    return NextResponse.json(
      {
        error:
          "Your browser session expired. Close and reopen the request form.",
      },
      { status: 401, headers: privateHeaders },
    );
  try {
    const draft = requestDraftSchema.safeParse(await boundedJson(request));
    if (!draft.success)
      return NextResponse.json(
        {
          error:
            draft.error.issues[0]?.message ?? "Check your request details.",
        },
        { status: 400, headers: privateHeaders },
      );
    return NextResponse.json(
      { request: await saveRequest({ ownerHash: owner, draft: draft.data }) },
      { status: 201, headers: privateHeaders },
    );
  } catch (error) {
    if (error instanceof BodyError)
      return NextResponse.json(
        { error: error.message },
        { status: error.status, headers: privateHeaders },
      );
    if (error instanceof StoreError && error.kind === "conflict")
      return NextResponse.json(
        {
          error:
            "This request reference was already used. Reopen the form to start a new request.",
        },
        { status: 409, headers: privateHeaders },
      );
    if (error instanceof StoreError && error.kind === "rate_limit")
      return NextResponse.json(
        {
          error:
            "Too many requests from this browser. Please try again in an hour.",
        },
        { status: 429, headers: privateHeaders },
      );
    return NextResponse.json(
      {
        error:
          "We could not save your request. Nothing has been purchased or charged. You can safely retry.",
      },
      { status: 503, headers: privateHeaders },
    );
  }
}
