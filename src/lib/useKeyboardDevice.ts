"use client";

import { useSyncExternalStore } from "react";

const KEYBOARD_DESKTOP_QUERY =
  "(hover: hover) and (pointer: fine) and (min-width: 768px)";

function subscribeKeyboardDevice(callback: () => void) {
  if (typeof window === "undefined") return () => {};
  const mql = window.matchMedia(KEYBOARD_DESKTOP_QUERY);
  mql.addEventListener("change", callback);
  return () => mql.removeEventListener("change", callback);
}

function getKeyboardDeviceSnapshot(): boolean {
  if (typeof window === "undefined") return false;
  const mqlMatches = window.matchMedia(KEYBOARD_DESKTOP_QUERY).matches;
  const isMobileOS =
    /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini|Mobile/i.test(
      navigator.userAgent
    );
  return mqlMatches && !isMobileOS;
}

function getKeyboardDeviceServerSnapshot(): boolean {
  return false;
}

export function useHasPhysicalKeyboard(): boolean {
  return useSyncExternalStore(
    subscribeKeyboardDevice,
    getKeyboardDeviceSnapshot,
    getKeyboardDeviceServerSnapshot
  );
}
