"use client";

import { useEffect, useState } from "react";
import {
  Clock3,
  Copy,
  Download,
  MapPin,
  RefreshCw,
  ShoppingBag,
  Trash2,
} from "lucide-react";
import { requestListSchema, type ListedRequest } from "@/lib/requests";
import { Dialog } from "./dialog";

type LoadState =
  | { kind: "loading" }
  | { kind: "failed"; message: string }
  | { kind: "loaded"; requests: ListedRequest[] };

function shoppingListHref({ shopName, shopArea, items }: ListedRequest) {
  const inline = (value: string) => value.replace(/\s+/g, " ").trim();
  const text = [
    "DukaanSe shopping list",
    `Shop: ${inline(shopName)} (${inline(shopArea)})`,
    "",
    ...items.map(({ name, quantity }) => `- ${quantity} × ${inline(name)}`),
    "",
    "Shopping list only. This is not a confirmed order.",
    "",
  ].join("\r\n");
  return `data:text/plain;charset=utf-8,${encodeURIComponent(text.toWellFormed())}`;
}

export function TrackingDialog({
  onClose,
  onReuse,
}: {
  onClose: () => void;
  onReuse: (request: ListedRequest) => void;
}) {
  const [state, setState] = useState<LoadState>({ kind: "loading" });
  const [refreshKey, setRefreshKey] = useState(0);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/requests", { signal: controller.signal, cache: "no-store" })
      .then(async (response) => {
        if (!response.ok)
          throw new Error("Could not load your requests. Please try again.");
        const body: unknown = await response.json();
        const data = requestListSchema.parse(body);
        setState({ kind: "loaded", requests: data.requests });
      })
      .catch((error) => {
        if (!controller.signal.aborted)
          setState({
            kind: "failed",
            message:
              error instanceof Error
                ? error.message
                : "Could not load requests.",
          });
      });
    return () => controller.abort();
  }, [refreshKey]);

  async function remove(id: string) {
    setDeleting(true);
    setDeleteError("");
    try {
      const response = await fetch(`/api/requests/${id}`, { method: "DELETE" });
      if (!response.ok)
        throw new Error("Could not delete this request. Please try again.");
      setState((current) =>
        current.kind === "loaded"
          ? {
              kind: "loaded",
              requests: current.requests.filter((request) => request.id !== id),
            }
          : current,
      );
      setDeleteId(null);
    } catch (error) {
      setDeleteError(
        error instanceof Error ? error.message : "Could not delete request.",
      );
    } finally {
      setDeleting(false);
    }
  }

  return (
    <Dialog title="Your neighbourhood requests" onClose={onClose} wide>
      <p className="dialog-description">
        Saved on the server and visible only to this browser session. This is
        not live rider tracking.
      </p>
      {state.kind === "loading" && (
        <div className="loading-state" role="status">
          <span className="spinner" /> Finding your requests…
        </div>
      )}
      {state.kind === "failed" && (
        <div className="empty-state">
          <p className="form-error" role="alert">
            {state.message}
          </p>
          <button
            className="primary-button"
            onClick={() => {
              setState({ kind: "loading" });
              setRefreshKey((key) => key + 1);
            }}
          >
            <RefreshCw size={16} /> Try again
          </button>
        </div>
      )}
      {state.kind === "loaded" &&
        (!state.requests.length ? (
          <div className="empty-state">
            <ShoppingBag size={36} />
            <h3>Your first local request starts here.</h3>
            <p>
              Choose a shop and make a list. Once saved, your request will
              appear here.
            </p>
            <button className="primary-button" onClick={onClose}>
              Explore the neighbourhood
            </button>
          </div>
        ) : (
          <div className="tracking-list">
            {state.requests.map((request) => (
              <article className="tracking-card" key={request.id}>
                <div className="tracking-header">
                  <div>
                    <span className="request-reference">
                      DS-{request.id.slice(0, 8).toUpperCase()}
                    </span>
                    <h3>{request.shopName}</h3>
                    <p>
                      <MapPin size={12} />
                      {request.shopArea}
                    </p>
                  </div>
                  <span className="awaiting-pill">
                    <Clock3 size={13} /> Awaiting confirmation
                  </span>
                </div>
                <ul>
                  {request.items.map((item, index) => (
                    <li key={`${item.name}-${index}`}>
                      <span>{item.name}</span>
                      <strong>× {item.quantity}</strong>
                    </li>
                  ))}
                </ul>
                <div className="tracking-status">
                  <span className="tracking-status-dot" />
                  <div>
                    <strong>Request received</strong>
                    <p>
                      {request.mode === "demo"
                        ? "Saved locally. Not sent to the shop. No payment or delivery."
                        : "Recorded. Shop confirmation, payment, and fulfilment are not enabled."}
                    </p>
                  </div>
                </div>
                <div className="tracking-footer">
                  <time dateTime={request.createdAt}>
                    {new Intl.DateTimeFormat("en-IN", {
                      day: "numeric",
                      month: "short",
                      hour: "numeric",
                      minute: "2-digit",
                    }).format(new Date(request.createdAt))}
                  </time>
                  <button
                    className="tracking-action"
                    disabled={deleting}
                    onClick={() => onReuse(request)}
                  >
                    <Copy size={14} /> Reuse list
                  </button>
                  <a
                    className="tracking-action"
                    href={shoppingListHref(request)}
                    download={`dukaanse-list-${request.id.slice(0, 8)}.txt`}
                  >
                    <Download size={14} /> Download list
                  </a>
                  <button
                    className="text-button delete-request"
                    onClick={() => {
                      setDeleteError("");
                      setDeleteId(request.id);
                    }}
                  >
                    <Trash2 size={13} /> Delete request & details
                  </button>
                </div>
                {deleteId === request.id && (
                  <div className="delete-confirm">
                    <p>
                      Permanently delete this request and its saved contact
                      details?
                    </p>
                    <div>
                      <button
                        className="danger-button"
                        disabled={deleting}
                        onClick={() => remove(request.id)}
                      >
                        {deleting ? "Deleting…" : "Yes, delete"}
                      </button>
                      <button
                        className="outline-button"
                        disabled={deleting}
                        onClick={() => setDeleteId(null)}
                      >
                        Keep request
                      </button>
                    </div>
                    {deleteError && (
                      <p className="form-error" role="alert">
                        {deleteError}
                      </p>
                    )}
                  </div>
                )}
              </article>
            ))}
          </div>
        ))}
      <div className="inline-notice subtle">
        No cross-device account yet. Clearing your browser cookies removes your
        access. Demo records remain on the local server until deleted; use
        sample details only.
      </div>
    </Dialog>
  );
}
