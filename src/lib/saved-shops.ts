"use client";

import { useSyncExternalStore } from "react";
import { shops } from "./catalog";

const key = "dukaanse-saved-shops";
const changed = `${key}:changed`;
let sessionSnapshot: string | null = null;

function subscribe(notify: () => void) {
  window.addEventListener("storage", notify);
  window.addEventListener(changed, notify);
  return () => {
    window.removeEventListener("storage", notify);
    window.removeEventListener(changed, notify);
  };
}

function snapshot() {
  if (sessionSnapshot !== null) return sessionSnapshot;
  try {
    return window.localStorage.getItem(key) ?? "";
  } catch {
    return "";
  }
}

function readIds(value: string) {
  const ids = new Set(value.split(","));
  return shops.filter((shop) => ids.has(shop.id)).map((shop) => shop.id);
}

export function useSavedShops() {
  return readIds(useSyncExternalStore(subscribe, snapshot, () => ""));
}

export function toggleSavedShop(id: string) {
  const ids = new Set(readIds(snapshot()));
  if (ids.has(id)) ids.delete(id);
  else ids.add(id);
  const next = [...ids].join(",");
  try {
    window.localStorage.setItem(key, next);
    sessionSnapshot = null;
  } catch {
    sessionSnapshot = next;
  }
  window.dispatchEvent(new Event(changed));
}
