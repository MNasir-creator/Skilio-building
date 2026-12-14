"use client";

import {
  Suspense,
  createContext,
  startTransition,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { usePathname } from "next/navigation";
import { CallProvider } from "@/components/calls/call-provider";
import { readPublicEnv } from "@/lib/env";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { type CallSession, type IceServer } from "@/lib/validation/hire-chat";
import { callSessionAction } from "@/server/actions/hire-chat";

/** One shared empty list, so signed-out renders pass the same value each time. */
const noServers: IceServer[] = [];

/** Lets a signed-in layout hand over what it already knows, with no request. */
const SeedContext = createContext<(session: NonNullable<CallSession>) => void>(() => {});

/**
 * Put in a layout that has already checked who is signed in (the signed-in
 * area and the Hire portal), so calls are ready straight away there.
 */
export function CallSessionSeed({ session }: { session: NonNullable<CallSession> }) {
  const seed = useContext(SeedContext);
  useEffect(() => {
    seed(session);
  }, [seed, session]);
  return null;
}

const same = (a: CallSession, b: CallSession) =>
  a === b ||
  (a !== null &&
    b !== null &&
    a.meId === b.meId &&
    a.transport === b.transport &&
    JSON.stringify(a.iceServers) === JSON.stringify(b.iceServers));

/**
 * The one call system for the whole site, mounted in the root layout. The
 * root layout stays in place on every page change, so a call keeps going when
 * someone moves between the Hire portal, the signed-in area and public pages
 * (each of those used to mount its own call system, and leaving one ended the
 * call). Incoming calls also ring on every page.
 *
 * The server says who may call (callSessionAction); this asks again only when
 * the person signed in this browser changes, which is read from the local
 * session cookie without a network request.
 */
export function CallRoot({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<CallSession>(null);
  const sessionRef = useRef<CallSession>(null);
  const checkingRef = useRef(false);
  const againRef = useRef(false);
  const retryRef = useRef<number | null>(null);
  const failuresRef = useRef(0);

  const apply = useCallback((next: CallSession) => {
    if (same(sessionRef.current, next)) return;
    sessionRef.current = next;
    // A transition, so parts of the page still streaming in finish
    // hydrating first. An urgent update here makes React throw away the
    // streamed HTML of those parts and draw them again in the browser.
    startTransition(() => setSession(next));
  }, []);

  const check = useCallback(async (): Promise<void> => {
    if (!readPublicEnv().ok) return;
    // A page change during a check: check once more when this one is done.
    if (checkingRef.current) {
      againRef.current = true;
      return;
    }
    checkingRef.current = true;
    try {
      do {
        againRef.current = false;
        const { data } = await createSupabaseBrowserClient().auth.getSession();
        const userId = data.session?.user.id ?? null;
        const current = sessionRef.current;
        // Same person (or still nobody): nothing to ask.
        if ((current?.meId ?? null) === userId) continue;
        let next: CallSession = null;
        if (userId) {
          try {
            next = await callSessionAction();
            failuresRef.current = 0;
          } catch {
            // A busy server or a dropped connection: try again a few times.
            failuresRef.current += 1;
            if (failuresRef.current <= 4 && retryRef.current === null) {
              retryRef.current = window.setTimeout(() => {
                retryRef.current = null;
                void checkRef.current();
              }, 2000 * failuresRef.current);
            }
            continue;
          }
        }
        // A layout may have handed over the same person meanwhile.
        if (next === null && sessionRef.current?.meId === userId) continue;
        // Signed in but not onboarded yet stays null, so the next page asks again.
        apply(next);
      } while (againRef.current);
    } finally {
      checkingRef.current = false;
    }
  }, [apply]);
  const checkRef = useRef(check);
  useEffect(() => {
    checkRef.current = check;
  }, [check]);

  useEffect(() => {
    void check();
    return () => {
      if (retryRef.current !== null) window.clearTimeout(retryRef.current);
    };
  }, [check]);

  return (
    <>
      {/* Reading the path needs its own Suspense boundary under Cache Components. */}
      <Suspense fallback={null}>
        <RouteChange onChange={check} />
      </Suspense>
      <SeedContext value={apply}>
        <CallProvider
          meId={session?.meId ?? null}
          iceServers={session?.iceServers ?? noServers}
          transport={session?.transport ?? "p2p"}
        >
          {children}
        </CallProvider>
      </SeedContext>
    </>
  );
}

/** Calls `onChange` after each page change (sign-in and sign-out end on a new page). */
function RouteChange({ onChange }: { onChange: () => Promise<void> }) {
  const pathname = usePathname();
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    void onChange();
  }, [pathname, onChange]);
  return null;
}
