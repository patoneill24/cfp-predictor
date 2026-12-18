import { Trophy } from 'lucide-react';
import { ThemeToggle } from '@/components/theme-toggle';

const ERROR_MESSAGES: Record<string, string> = {
  login_failed: 'Sign-in failed. Please try again.',
  login_cancelled: 'Sign-in was cancelled.',
};

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  const errorMessage = error ? ERROR_MESSAGES[error] ?? ERROR_MESSAGES.login_failed : null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-blue-800 to-orange-600 flex items-center justify-center p-4">
      <ThemeToggle className="fixed top-4 right-4 bg-white/80 dark:bg-gray-900/80" />
      <div className="max-w-md w-full">
        <div className="bg-white dark:bg-gray-900 rounded-lg shadow-2xl p-8">
          <div className="text-center mb-8">
            <Trophy className="w-10 h-10 mx-auto text-yellow-500" />
            <h1 className="text-4xl font-bold text-gray-900 dark:text-gray-100 mb-2">
              Bracket-IQ
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              Built For Fans Who Think Ahead
            </p>
          </div>

          {errorMessage && (
            <div className="bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 p-3 rounded-lg text-sm mb-6">
              {errorMessage}
            </div>
          )}

          {/* Full-page navigation: the server runs the Google OAuth flow. */}
          <a
            href="/api/auth/google"
            className="w-full flex items-center justify-center gap-3 border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-800 dark:text-gray-200 py-3 px-4 rounded-lg font-semibold hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
          >
            <svg className="w-5 h-5" viewBox="0 0 48 48" aria-hidden="true">
              <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
              <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
              <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z" />
              <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
            </svg>
            Sign in with Google
          </a>

          <div className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-800">
            <h2 className="font-semibold text-gray-900 dark:text-gray-100 mb-3">How it works:</h2>
            <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
              <li className="flex items-start">
                <span className="mr-2">1.</span>
                <span>Sign in with your Google account</span>
              </li>
              <li className="flex items-start">
                <span className="mr-2">2.</span>
                <span>Create your playoff bracket predictions</span>
              </li>
              <li className="flex items-start">
                <span className="mr-2">3.</span>
                <span>Earn points for correct predictions</span>
              </li>
              <li className="flex items-start">
                <span className="mr-2">4.</span>
                <span>Compete on the leaderboard</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
