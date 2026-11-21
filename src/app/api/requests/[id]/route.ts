import { NextRequest, NextResponse } from "next/server";
import { ownerHash, privateHeaders, sameOrigin } from "@/lib/http";
import { deleteRequest } from "@/lib/request-store";

export const runtime = "nodejs";

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!sameOrigin(request))
    return NextResponse.json(
      { error: "Requests must come from this website." },
      { status: 403, headers: privateHeaders },
    );
  const owner = ownerHash(request);
  if (!owner)
    return NextResponse.json(
      { error: "Request not found." },
      { status: 404, headers: privateHeaders },
    );
  try {
    if (!(await deleteRequest({ ownerHash: owner, id: (await params).id })))
      return NextResponse.json(
        { error: "Request not found." },
        { status: 404, headers: privateHeaders },
      );
    return NextResponse.json({ deleted: true }, { headers: privateHeaders });
  } catch {
    return NextResponse.json(
      { error: "Could not delete this request. Please try again." },
      { status: 503, headers: privateHeaders },
    );
  }
}
