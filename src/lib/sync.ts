"use client";
// Progress sync: one row per learner in public.user_progress (RLS: only the owner can read/write).
// On sign-in the device and the cloud copy are merged (newest attempt wins, nothing is thrown away),
// then every change is saved a few seconds later.
import { create } from "zustand";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "./supabase";
import { useStore, type Attempt, type Srs, type OwnTip } from "./store";

type Synced = Pick<ReturnType<typeof useStore.getState>, "profile" | "settings" | "attempts" | "history" | "strategies" | "srs" | "fixed" | "kmiss" | "tips" | "days">;
const KEYS = ["profile", "settings", "attempts", "history", "strategies", "srs", "fixed", "kmiss", "tips", "days"] as const;
const pick = (s: Synced): Synced => Object.fromEntries(KEYS.map((k) => [k, s[k]])) as Synced;

export const useSync = create<{ session: Session | null; status: "off" | "syncing" | "ok" | "error"; lastSync: number | null; error: string | null }>(() => ({ session: null, status: "off", lastSync: null, error: null }));

export function merge(local: Synced, remote: Partial<Synced> | null): Synced {
  if (!remote) return local;
  const attempts: Record<string, Attempt> = { ...(remote.attempts || {}) };
  for (const [k, a] of Object.entries(local.attempts)) if (!attempts[k] || (a.at || 0) >= (attempts[k].at || 0)) attempts[k] = a;
  const srs: Record<string, Srs> = { ...(remote.srs || {}) };
  for (const [k, v] of Object.entries(local.srs)) if (!srs[k] || v.box > srs[k].box || (v.box === srs[k].box && v.due > srs[k].due)) srs[k] = v;
  const fixed: Record<string, number> = { ...(remote.fixed || {}) };
  for (const [k, t] of Object.entries(local.fixed || {})) fixed[k] = Math.max(t, fixed[k] || 0);
  const kmiss: Record<string, number> = { ...(remote.kmiss || {}) };
  for (const [k, t] of Object.entries(local.kmiss || {})) kmiss[k] = Math.max(t, kmiss[k] || 0);
  const tips: Record<string, OwnTip> = { ...(remote.tips || {}) };
  for (const [k, t] of Object.entries(local.tips || {})) if (!tips[k] || t.at >= tips[k].at) tips[k] = t;
  const seen = new Set<string>(); const history = [...(remote.history || []), ...local.history].filter((h) => { const id = `${h.key}@${h.at}`; if (seen.has(id)) return false; seen.add(id); return true; }).sort((a, b) => a.at - b.at).slice(-400);
  const profile = local.profile.onboarded ? local.profile : { ...local.profile, ...(remote.profile || {}) };
  return {
    profile, settings: { ...(remote.settings || {}), ...local.settings }, attempts, history, srs, fixed, kmiss, tips,
    strategies: { ...(remote.strategies || {}), ...local.strategies },
    days: Array.from(new Set([...(remote.days || []), ...local.days])).sort(),
  };
}

let timer: ReturnType<typeof setTimeout> | null = null;
let unsub: (() => void) | null = null;

async function push(userId: string) {
  useSync.setState({ status: "syncing" });
  const { error } = await (await supabase()).from("user_progress").upsert({ user_id: userId, state: pick(useStore.getState()), app_version: "2.0.0-alpha" });
  useSync.setState(error ? { status: "error", error: error.message } : { status: "ok", lastSync: Date.now(), error: null });
}

async function start(session: Session) {
  const uid = session.user.id;
  useSync.setState({ session, status: "syncing" });
  const { data, error } = await (await supabase()).from("user_progress").select("state").eq("user_id", uid).maybeSingle();
  if (error) { useSync.setState({ status: "error", error: error.message }); return; }
  const merged = merge(pick(useStore.getState()), (data?.state as Partial<Synced>) || null);
  useStore.setState(merged);
  await push(uid);
  unsub?.();
  unsub = useStore.subscribe(() => { if (timer) clearTimeout(timer); timer = setTimeout(() => push(uid), 2500); });
}
function stop() { unsub?.(); unsub = null; if (timer) clearTimeout(timer); useSync.setState({ session: null, status: "off", lastSync: null }); }

let started = false;
export function initSync() {
  if (started || typeof window === "undefined") return; started = true;
  supabase().then((sb) => {
  sb.auth.getSession().then(({ data }) => { if (data.session) start(data.session); });
  sb.auth.onAuthStateChange((event, session) => {
    if (event === "SIGNED_IN" && session && session.user.id !== useSync.getState().session?.user.id) start(session);
    if (event === "SIGNED_OUT") stop();
    if (event === "TOKEN_REFRESHED" && session) useSync.setState({ session });
  });
  });
}

const base = process.env.NEXT_PUBLIC_BASE_PATH || "";
export async function sendLoginLink(email: string) {
  return (await supabase()).auth.signInWithOtp({ email, options: { emailRedirectTo: `${window.location.origin}${base}/profil/` } });
}
export async function verifyCode(email: string, token: string) {
  return (await supabase()).auth.verifyOtp({ email, token, type: "email" });
}
export async function signOut() { if (timer) { clearTimeout(timer); const s = useSync.getState().session; if (s) await push(s.user.id); } return (await supabase()).auth.signOut(); }
