"use client";

import { ArrowRight, Layers, Loader2, Lock } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { CostChart } from "@/components/roadmap/CostChart";
import { getCachedData } from "@/lib/client-cache";
import { buildTimeline, formatManYen, type SchoolChoice, sumTotal } from "@/lib/roadmap-cost";

/** トップの見本。実際の計算と同じ関数で作る */
const sampleSchools: SchoolChoice = { elementary: "public", junior: "public", high: "public" };
const sampleTimeline = buildTimeline([0, 3], sampleSchools);
const sampleTotal = sumTotal(sampleTimeline);

const features = [
  {
    title: "先に見る",
    text: "生まれてから高校卒業まで、いつ何が起き、いくらかかるのかを、登録せずに見られます。"
  },
  {
    title: "2人で決める",
    text: "育休、急な呼び出し、プリントの用事をだれが受け持つか。答えをリンクで相手に送って話せます。"
  },
  {
    title: "生まれたら分担する",
    text: "届いたプリントを撮ると、提出物や持ち物がTODOになり、家族で担当を決められます。"
  }
];

function GoogleIcon() {
  return (
    <svg className="size-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <title>Google</title>
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
      />
    </svg>
  );
}

export default function HomePage() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    const cached = getCachedData<{ user: any }>("/api/me");
    if (cached?.user) {
      setIsLoggedIn(true);
    } else {
      fetch("/api/me")
        .then((res) => {
          if (res.ok) setIsLoggedIn(true);
        })
        .catch(() => {});
    }
  }, []);

  async function loginWithGoogle() {
    setError("");
    setLoading(true);
    try {
      const response = await fetch("/api/auth/google", { method: "POST" });
      const data = await response.json();
      if (!response.ok || !data.url) {
        setError(data.error || "Googleログインを開始できませんでした");
        return;
      }
      window.location.href = data.url;
    } catch {
      setError("ログイン処理中にエラーが発生しました。");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-white text-zinc-900">
      {/* ヒーローセクション */}
      <section className="relative border-b border-zinc-200 px-4 pb-16 pt-16 sm:px-6 md:pb-24 md:pt-20">
        <div className="mx-auto max-w-4xl text-center">
          {/* バッジ */}
          <div className="inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1 text-xs text-zinc-600">
            <span className="flex size-1.5 rounded-full bg-emerald-500" />
            <span className="font-medium text-zinc-900">β版</span>
            <span className="text-zinc-300">/</span>
            <span>子育ての費用・時期・分担</span>
          </div>

          {/* メイン見出し */}
          <h1 className="mt-6 text-3xl font-extrabold tracking-tight text-zinc-950 sm:text-5xl md:text-6xl">
            子育ての18年、
            <br />
            2人で先に見ておこう。
          </h1>

          {/* サブリード文 */}
          <p className="mx-auto mt-5 max-w-2xl text-sm leading-relaxed text-zinc-600 sm:text-base">
            いつ、何が、いくらかかるのか。先に見て、2人で決めておけます。
            <br className="hidden sm:inline" />
            生まれたら、プリントを撮るだけでTODOになり、家族で分担できます。
          </p>

          {/* CTAボタン群 */}
          <div className="mt-8 flex flex-col items-center justify-center gap-3">
            <Link
              href="/cost"
              className="button-primary min-h-12 w-full max-w-xs px-6 text-base sm:w-auto"
            >
              <span>費用と分担を見る（登録不要）</span>
              <ArrowRight size={16} />
            </Link>
            <Link
              href="/roadmap"
              className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-emerald-700 underline-offset-4 hover:underline"
            >
              時期ごとのロードマップを見る
              <ArrowRight size={14} className="shrink-0" />
            </Link>

            <div className="flex flex-col items-center justify-center gap-1 sm:flex-row">
              {isLoggedIn ? (
                <Link href="/dashboard" className="button-secondary min-h-11 px-4 text-xs">
                  <span>ホームを開く</span>
                  <ArrowRight size={13} className="text-zinc-400" />
                </Link>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={loginWithGoogle}
                    disabled={loading}
                    className="button-secondary min-h-11 px-4 text-xs"
                  >
                    {loading ? (
                      <Loader2 size={14} className="animate-spin text-zinc-400" />
                    ) : (
                      <GoogleIcon />
                    )}
                    <span>{loading ? "認証中..." : "Googleアカウントで始める"}</span>
                  </button>

                  <Link href="/dashboard" className="button-secondary min-h-11 px-4 text-xs">
                    <span>デモを試す</span>
                    <ArrowRight size={13} className="text-zinc-400" />
                  </Link>
                </>
              )}
            </div>
          </div>

          {error && <p className="mt-3 text-xs font-semibold text-rose-600">{error}</p>}

          <p className="mt-4 text-xs text-zinc-500">費用と分担は、登録しなくても見られます。</p>
        </div>
      </section>

      {/* 費用の見本 */}
      <section className="border-b border-zinc-200 bg-white px-4 py-14 sm:px-6 md:py-16">
        <div className="mx-auto max-w-2xl">
          <h2 className="text-xl font-bold tracking-tight text-zinc-950 sm:text-2xl">
            いくらかかるのか、年ごとに見られます
          </h2>
          <p className="mt-2 text-sm text-zinc-600">例：子ども2人・3歳差・公立</p>
          <p className="mt-3 text-sm text-zinc-700">
            生まれてから高校卒業までに
            <span className="ml-1 text-2xl font-extrabold text-zinc-950">
              約{formatManYen(sampleTotal)}
            </span>
          </p>
          <div className="mt-4">
            <CostChart timeline={sampleTimeline} nowYear={null} />
          </div>
          <p className="mt-3 text-xs leading-relaxed text-zinc-500">
            全国平均から計算した目安です。預貯金・保険、住宅費、大学の費用は含みません。
          </p>
          <Link
            href="/cost"
            className="mt-4 inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-emerald-700 underline-offset-4 hover:underline"
          >
            うちの条件で見る
            <ArrowRight size={14} className="shrink-0" />
          </Link>
        </div>
      </section>

      {/* タスクの見本 */}
      <section className="border-b border-zinc-200 bg-zinc-50/50 px-4 py-14 sm:px-6 md:py-16">
        <div className="mx-auto max-w-2xl">
          <h2 className="text-xl font-bold tracking-tight text-zinc-950 sm:text-2xl">
            生まれたら、プリントがTODOになります
          </h2>
          <p className="mt-2 text-sm text-zinc-600">例：届いたプリントから作ったタスク</p>
          <div className="mt-5 divide-y divide-zinc-200 border border-zinc-200 bg-white text-left">
            <div className="flex flex-wrap items-center justify-between gap-2 p-3 text-xs">
              <div className="flex min-w-0 items-center gap-2.5">
                <span className="size-3.5 shrink-0 rounded border border-zinc-300" />
                <span className="truncate font-medium text-zinc-900">
                  遠足用のお弁当と水筒の準備
                </span>
                <span className="shrink-0 rounded bg-zinc-100 px-1.5 py-0.5 text-[10px] text-zinc-600">
                  太郎（小1）
                </span>
              </div>
              <div className="flex shrink-0 items-center gap-3 text-[11px] text-zinc-500">
                <span>5/15 期限</span>
                <span className="font-medium text-zinc-700">担当: パパ</span>
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 p-3 text-xs">
              <div className="flex min-w-0 items-center gap-2.5">
                <span className="size-3.5 shrink-0 rounded border border-zinc-300" />
                <span className="truncate font-medium text-zinc-900">
                  集金袋（教材費 ¥2,400）の提出
                </span>
                <span className="shrink-0 rounded bg-zinc-100 px-1.5 py-0.5 text-[10px] text-zinc-600">
                  花子（年少）
                </span>
              </div>
              <div className="flex shrink-0 items-center gap-3 text-[11px] text-zinc-500">
                <span>5/18 期限</span>
                <span className="font-medium text-amber-600">担当未定</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* できること */}
      <section className="border-b border-zinc-200 bg-white px-4 py-14 sm:px-6 md:py-16">
        <div className="mx-auto max-w-4xl">
          <h2 className="text-center text-xl font-bold tracking-tight text-zinc-950 sm:text-2xl">
            できること
          </h2>
          <ol className="mt-8 grid divide-y divide-zinc-200 border-y border-zinc-200 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
            {features.map((feature, index) => (
              <li key={feature.title} className="py-6 sm:px-6 sm:first:pl-0 sm:last:pr-0">
                <span className="text-xs font-semibold text-emerald-700">{index + 1}</span>
                <h3 className="mt-1 text-sm font-bold text-zinc-900">{feature.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-zinc-600">{feature.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* データの扱い */}
      <section className="border-b border-zinc-200 bg-zinc-50/50 px-4 py-12 sm:px-6">
        <div className="mx-auto max-w-4xl">
          <h2 className="flex items-center gap-1.5 text-sm font-bold text-zinc-900">
            <Lock size={14} className="text-emerald-600" />
            データの扱い
          </h2>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-relaxed text-zinc-600">
            <li>AIには、データを保存・学習に使わない設定で送ります。</li>
            <li>読み取った文章とタスクは、家族で使うためにアプリに保存します。</li>
          </ul>
        </div>
      </section>

      {/* フッター */}
      <footer className="bg-white px-4 py-8 text-xs text-zinc-500 sm:px-6">
        <div className="mx-auto flex max-w-4xl flex-col items-center justify-between gap-4 sm:flex-row">
          <div className="flex items-center gap-2 font-semibold text-zinc-800">
            <Layers size={14} />
            <span>育児タスクAI</span>
          </div>
          <div className="flex items-center gap-6">
            <Link href="/dashboard" className="hover:text-zinc-900 transition">
              ホーム
            </Link>
            <Link href="/login" className="hover:text-zinc-900 transition">
              ログイン
            </Link>
            <span className="text-zinc-300">|</span>
            <span>© 2026 Childcare Task Agent.</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
