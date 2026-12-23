"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

/** «Entrar» o «Mis sitios» según haya sesión. Sin Supabase, enlaza a /entrar,
 *  que explica la configuración pendiente. */
export function AuthNav() {
  const [signedIn, setSignedIn] = useState<boolean | null>(null);

  useEffect(() => {
    const supabase = createClient();
    if (!supabase) {
      setSignedIn(false);
      return;
    }
    supabase.auth.getSession().then(({ data }) => setSignedIn(Boolean(data.session)));
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) =>
      setSignedIn(Boolean(session)),
    );
    return () => listener.subscription.unsubscribe();
  }, []);

  return (
    <Link
      href={signedIn ? "/mis-sitios" : "/entrar"}
      className="hidden rounded-full px-3 py-2 text-sm text-muted transition-colors duration-[180ms] hover:bg-surface hover:text-ink sm:block"
    >
      {signedIn ? "Mis sitios" : "Entrar"}
    </Link>
  );
}
