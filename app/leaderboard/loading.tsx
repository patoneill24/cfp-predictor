import { Navbar } from '@/components/navbar';

export default function Loading() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <Navbar current="leaderboard" />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6 h-11 w-80 rounded-lg bg-gray-200 dark:bg-gray-800 animate-pulse" />
        <div className="mb-8 space-y-2">
          <div className="h-9 w-48 rounded bg-gray-200 dark:bg-gray-800 animate-pulse" />
          <div className="h-5 w-96 max-w-full rounded bg-gray-200 dark:bg-gray-800 animate-pulse" />
        </div>
        <div className="bg-white dark:bg-gray-900 rounded-lg shadow-sm divide-y divide-gray-200 dark:divide-gray-800">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="px-6 py-4 flex gap-6">
              <div className="h-5 w-10 rounded bg-gray-200 dark:bg-gray-800 animate-pulse" />
              <div className="h-5 flex-1 rounded bg-gray-200 dark:bg-gray-800 animate-pulse" />
              <div className="h-5 w-16 rounded bg-gray-200 dark:bg-gray-800 animate-pulse" />
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
