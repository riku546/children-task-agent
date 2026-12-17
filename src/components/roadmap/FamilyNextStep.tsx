"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { getCachedData } from "@/lib/client-cache";

/**
 * 「2人で決めること」に答え始めた人に、生まれたあとの使い方を案内する。
 * ここで決めた分担がアプリに引き継がれるわけではないので、そうは書かない。
 */
export function FamilyNextStep() {
  const [loggedIn, setLoggedIn] = useState<boolean | null>(null);

  useEffect(() => {
    if (getCachedData<{ user: unknown }>("/api/me")?.user) {
      setLoggedIn(true);
      return;
    }
    let active = true;
    fetch("/api/me")
      .then((response) => {
        if (active) setLoggedIn(response.ok);
      })
      .catch(() => {
        if (active) setLoggedIn(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="rounded-md border border-zinc-200 p-4">
      <p className="text-sm leading-relaxed text-zinc-800">
        子どもが生まれたら、プリントの用事を家族で分担できます。
      </p>
      {loggedIn === null ? null : (
        <Link
          href={loggedIn ? "/groups" : "/login"}
          className="button-secondary mt-3 min-h-11 border border-zinc-300"
        >
          {loggedIn ? "家族の設定へ" : "ログインする"}
          <ArrowRight size={14} className="shrink-0" />
        </Link>
      )}
    </div>
  );
}
