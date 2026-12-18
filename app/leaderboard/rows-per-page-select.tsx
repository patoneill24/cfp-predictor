'use client';

import { useRouter } from 'next/navigation';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export function RowsPerPageSelect({ limit, sport }: { limit: number; sport: string }) {
  const router = useRouter();
  return (
    <Select
      value={limit.toString()}
      onValueChange={(value) => {
        router.push(`/leaderboard?limit=${value}&sport=${sport}`);
      }}
    >
      <SelectTrigger size="sm" className="w-16">
        <SelectValue />
      </SelectTrigger>
      <SelectContent className="min-w-0 w-16 bg-white dark:bg-gray-900 text-black dark:text-gray-100">
        <SelectItem value="5">5</SelectItem>
        <SelectItem value="10">10</SelectItem>
        <SelectItem value="20">20</SelectItem>
      </SelectContent>
    </Select>
  );
}
