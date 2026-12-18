import { ListChecks, LogIn, Trophy, TrendingUp } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import { CFP_SEASON } from "@/lib/cfp-config";

const ERROR_MESSAGES: Record<string, string> = {
  login_failed: "Sign-in failed. Please try again.",
  login_cancelled: "Sign-in was cancelled.",
};

const STEPS = [
  {
    icon: LogIn,
    title: "Sign in",
    text: "Use your Google account. No passwords to remember.",
  },
  {
    icon: ListChecks,
    title: "Fill out your bracket",
    text: "Pick a winner for every game, up to the title game.",
  },
  {
    icon: TrendingUp,
    title: "Climb the leaderboard",
    text: "Earn points as results come in. Later rounds are worth more.",
  },
];

/** Decorative bracket lines: 8 → 4 → 2 → 1. */
function BracketLines({ className = "" }: { className?: string }) {
  const rounds = [8, 4, 2, 1];
  const height = 320;
  const colWidth = 90;
  const paths: string[] = [];
  rounds.forEach((count, r) => {
    const gap = height / count;
    for (let i = 0; i < count; i++) {
      const y = gap * i + gap / 2;
      const x = r * colWidth;
      paths.push(`M${x} ${y} H${x + colWidth * 0.6}`);
      if (r < rounds.length - 1 && i % 2 === 0) {
        const yNext = y + gap;
        paths.push(`M${x + colWidth * 0.6} ${y} V${yNext}`);
        paths.push(
          `M${x + colWidth * 0.6} ${(y + yNext) / 2} H${x + colWidth}`,
        );
      }
    }
  });
  return (
    <svg
      viewBox={`0 0 ${colWidth * rounds.length} ${height}`}
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      aria-hidden="true"
    >
      {paths.map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}

function GoogleIcon() {
  return (
    <svg className="w-5 h-5" viewBox="0 0 48 48" aria-hidden="true">
      <path
        fill="#FFC107"
        d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"
      />
      <path
        fill="#FF3D00"
        d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"
      />
      <path
        fill="#4CAF50"
        d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z"
      />
      <path
        fill="#1976D2"
        d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"
      />
    </svg>
  );
}

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  const errorMessage = error
    ? (ERROR_MESSAGES[error] ?? ERROR_MESSAGES.login_failed)
    : null;

  return (
    <div className="relative min-h-screen overflow-hidden bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      {/* Background: faint grid, fading out toward the edges, plus two soft color glows. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgb(15_23_42/0.06)_1px,transparent_1px),linear-gradient(to_bottom,rgb(15_23_42/0.06)_1px,transparent_1px)] bg-[size:56px_56px] [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_75%)] dark:bg-[linear-gradient(to_right,rgb(255_255_255/0.05)_1px,transparent_1px),linear-gradient(to_bottom,rgb(255_255_255/0.05)_1px,transparent_1px)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 -left-40 h-[28rem] w-[28rem] rounded-full bg-blue-500/20 blur-3xl dark:bg-blue-600/20"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-48 -right-40 h-[30rem] w-[30rem] rounded-full bg-orange-400/20 blur-3xl dark:bg-orange-500/15"
      />

      <div className="relative mx-auto flex min-h-screen max-w-6xl flex-col px-6">
        <header className="flex items-center justify-between py-6">
          <div className="flex items-center gap-2 font-bold text-lg">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 text-white shadow-sm">
              <Trophy className="h-5 w-5" />
            </span>
            Bracket-IQ
          </div>
          <ThemeToggle />
        </header>

        <main className="grid flex-1 content-center items-center gap-10 py-8 lg:grid-cols-[1.1fr_0.9fr] lg:gap-x-16 lg:gap-y-10">
          <section className="lg:col-start-1 lg:row-start-1 lg:self-end">
            <span className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-blue-700 dark:border-blue-900 dark:bg-blue-950/50 dark:text-blue-300">
              <span className="h-1.5 w-1.5 rounded-full bg-orange-500" />
              {CFP_SEASON}–{(CFP_SEASON + 1) % 100} College Football Playoff
            </span>
            <h1 className="mt-5 text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
              Built for fans who{" "}
              <span className="bg-gradient-to-r from-blue-600 to-orange-500 bg-clip-text text-transparent dark:from-blue-400 dark:to-orange-400">
                think ahead.
              </span>
            </h1>
            <p className="mt-5 max-w-lg text-base text-slate-600 sm:text-lg dark:text-slate-400">
              Pick every game of the playoff, then see how your bracket stacks
              up against everyone else.
            </p>
          </section>

          <section className="relative lg:col-start-2 lg:row-span-2 lg:row-start-1">
            <BracketLines className="pointer-events-none absolute -right-8 top-1/2 hidden h-[26rem] -translate-y-1/2 text-slate-300 lg:block dark:text-slate-800" />
            <div className="relative mx-auto w-full max-w-sm rounded-2xl border border-slate-200 bg-white/90 p-8 shadow-xl backdrop-blur dark:border-slate-800 dark:bg-slate-900/90">
              <h2 className="text-2xl font-bold">Welcome</h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                Sign in to make your picks.
              </p>

              {errorMessage && (
                <div
                  role="alert"
                  className="mt-6 rounded-lg bg-red-50 p-3 text-sm text-red-600 dark:bg-red-950/40 dark:text-red-400"
                >
                  {errorMessage}
                </div>
              )}

              {/* Full-page navigation: the server runs the Google OAuth flow. */}
              <a
                href="/api/auth/google"
                className="mt-6 flex w-full items-center justify-center gap-3 rounded-lg border border-slate-300 bg-white px-4 py-3 font-semibold text-slate-800 shadow-sm transition hover:border-slate-400 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:hover:border-slate-600 dark:hover:bg-slate-800"
              >
                <GoogleIcon />
                Sign in with Google
              </a>

              <p className="mt-6 text-center text-xs text-slate-500 dark:text-slate-500">
                We only use your Google account to sign you in.
              </p>
            </div>
          </section>

          {/* After the sign-in card on mobile so the button stays near the top; left column on desktop. */}
          <ol className="space-y-5 lg:col-start-1 lg:row-start-2 lg:self-start">
            {STEPS.map(({ icon: Icon, title, text }) => (
              <li key={title} className="flex gap-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-blue-600 shadow-sm dark:border-slate-800 dark:bg-slate-900 dark:text-blue-400">
                  <Icon className="h-5 w-5" />
                </span>
                <div>
                  <p className="font-semibold">{title}</p>
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    {text}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </main>

        <footer className="py-6 text-center text-xs text-slate-500">
          Bracket-IQ · Not affiliated with the College Football Playoff.
        </footer>
      </div>
    </div>
  );
}
