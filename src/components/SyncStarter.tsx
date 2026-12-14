"use client";
import { useEffect } from "react";
import { initSync } from "@/lib/sync";
/** Starts account sync once per page load (no-op when nobody is signed in). */
export function SyncStarter() { useEffect(() => { initSync(); }, []); return null; }
