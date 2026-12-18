import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Navbar } from '@/components/navbar';
import { buttonVariants } from '@/components/ui/button';
import { verifySession } from '@/lib/auth';
import { getLeaderboard } from '@/lib/leaderboard';
import { cn } from '@/lib/utils';
import { RowsPerPageSelect } from './rows-per-page-select';

type Sport = 'cfb' | 'cbb';

const ALLOWED_LIMITS = [5, 10, 20];

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-US', { timeZone: 'America/New_York' });
}

export default async function LeaderboardPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const session = await verifySession();
  if (!session) {
    redirect('/');
  }

  const params = await searchParams;
  const sport: Sport = params.sport === 'cbb' ? 'cbb' : 'cfb';
  const requestedLimit = parseInt(String(params.limit ?? '5'));
  const limit = ALLOWED_LIMITS.includes(requestedLimit) ? requestedLimit : 5;
  const page = Math.max(1, parseInt(String(params.page ?? '1')) || 1);

  const { leaderboard, pagination } = await getLeaderboard({
    sport,
    page,
    limit,
    userId: session.userId,
  });
  const { totalPages } = pagination;

  const isCfb = sport === 'cfb';

  // get score of 1st place prediction
  const firstPlaceScore = leaderboard[0]?.score;

  const pageHref = (p: number) => `/leaderboard?limit=${limit}&sport=${sport}&page=${p}`;
  const tabClass = (active: boolean) =>
    `px-4 py-2 rounded-md text-sm font-medium transition-colors ${
      active
        ? 'bg-blue-600 text-white shadow-sm'
        : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100'
    }`;
  const pagerClass = cn(buttonVariants({ variant: 'outline', size: 'sm' }), 'gap-1');
  const pagerDisabledClass = cn(pagerClass, 'pointer-events-none opacity-50');

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <Navbar current="leaderboard"/>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6 flex gap-1 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg p-1 w-fit">
          <Link href="/leaderboard?sport=cfb" className={tabClass(isCfb)}>
            🏈 College Football
          </Link>
          <Link href="/leaderboard?sport=cbb" className={tabClass(!isCfb)}>
            🏀 March Madness
          </Link>
        </div>

        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-900 dark:text-gray-100">Leaderboard</h2>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            {isCfb
              ? 'Top College Football Playoff predictions ranked by score'
              : 'Top March Madness bracket predictions ranked by score'}
          </p>
        </div>

        <div className="bg-white dark:bg-gray-900 rounded-lg shadow-sm overflow-hidden">
          <div className="md:hidden divide-y divide-gray-200 dark:divide-gray-800">
            {leaderboard.length === 0 && (
              <div className="px-4 py-6 text-center text-gray-500 dark:text-gray-400">
                No predictions found
              </div>
            )}
            {leaderboard.map((entry) => (
              <div
                key={entry._id}
                className={`p-4 ${entry.isCurrentUser ? 'bg-blue-50 dark:bg-blue-950/40' : 'bg-white dark:bg-gray-900'}`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center">
                      <span
                        className={`text-sm font-medium ${
                          entry.rank <= 3
                            ? 'text-blue-600 dark:text-blue-400 font-bold'
                            : 'text-gray-900 dark:text-gray-100'
                        }`}
                      >
                        #{entry.rank}
                      </span>
                      {(entry.rank === 1 || entry.score === firstPlaceScore) && (
                        <span className="ml-2 text-yellow-500">🏆</span>
                      )}
                    </div>
                    <div className="mt-1 text-base font-medium text-gray-900 dark:text-gray-100">
                      {entry.name}
                      {entry.isCurrentUser && (
                        <span className="ml-2 text-xs text-blue-600 dark:text-blue-400 font-medium">
                          (You)
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                    {entry.score} pts
                  </div>
                </div>
                <div className="mt-3 space-y-1 text-sm">
                  <p className="text-gray-700 dark:text-gray-300">
                    <span className="font-medium text-gray-900 dark:text-gray-100">Champion:</span>{' '}
                    {entry.championshipPick}
                  </p>
                  <p className="text-gray-500 dark:text-gray-400">
                    Created {formatDate(entry.createdAt)}
                  </p>
                </div>
                <div className="mt-3">
                  <Link
                    href={`/prediction/${entry._id}?sport=${sport}`}
                    className="text-blue-600 dark:text-blue-400 hover:text-blue-900 dark:hover:text-blue-200 text-sm font-medium"
                  >
                    View
                  </Link>
                </div>
              </div>
            ))}
          </div>

          <div className="hidden md:block overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-800">
              <thead className="bg-gray-50 dark:bg-gray-800/60">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Rank
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Prediction Name
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Score
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Championship Pick
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Date Created
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white dark:bg-gray-900 divide-y divide-gray-200 dark:divide-gray-800">
                {leaderboard.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-6 py-4 text-center text-gray-500 dark:text-gray-400">
                      No predictions found
                    </td>
                  </tr>
                )}
                {leaderboard.map((entry) => (
                  <tr
                    key={entry._id}
                    className={entry.isCurrentUser ? 'bg-blue-50 dark:bg-blue-950/40' : ''}
                  >
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <span
                          className={`text-sm font-medium ${
                            entry.rank <= 3
                              ? 'text-blue-600 dark:text-blue-400 font-bold'
                              : 'text-gray-900 dark:text-gray-100'
                          }`}
                        >
                          #{entry.rank}
                        </span>
                        {(entry.rank === 1 || entry.score === firstPlaceScore) && (
                          <span className="ml-2 text-yellow-500">🏆</span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900 dark:text-gray-100">
                        {entry.name}
                        {entry.isCurrentUser && (
                          <span className="ml-2 text-xs text-blue-600 dark:text-blue-400 font-medium">
                            (You)
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                        {entry.score} pts
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900 dark:text-gray-100">
                        {entry.championshipPick}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-500 dark:text-gray-400">
                        {formatDate(entry.createdAt)}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <Link
                        href={`/prediction/${entry._id}?sport=${sport}`}
                        className="text-blue-600 dark:text-blue-400 hover:text-blue-900 dark:hover:text-blue-200"
                      >
                        View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          
          <div className="flex items-center justify-end gap-4 border-t px-4 py-3">
            <div className="flex items-center gap-2">
              <span className="hidden md:inline text-sm text-muted-foreground">
                Rows per page
              </span>
              <RowsPerPageSelect limit={limit} sport={sport} />
            </div>
            <Link
              href={pageHref(page - 1)}
              aria-disabled={page <= 1}
              tabIndex={page <= 1 ? -1 : undefined}
              className={page <= 1 ? pagerDisabledClass : pagerClass}
            >
              <ChevronLeft className="size-4" />
              <span>Previous</span>
            </Link>
            <Link
              href={pageHref(page + 1)}
              aria-disabled={page >= totalPages}
              tabIndex={page >= totalPages ? -1 : undefined}
              className={page >= totalPages ? pagerDisabledClass : pagerClass}
            >
              <span>Next</span>
              <ChevronRight className="size-4" />
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
