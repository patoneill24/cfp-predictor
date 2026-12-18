// Moves last season's CFP data out of the live collections so it can't score
// or show up on the 2026 leaderboard.
//
//   Dry run (default):  npx tsx -r dotenv/config lib/scripts/archive-cfp-2025.ts
//   Apply:              npx tsx -r dotenv/config lib/scripts/archive-cfp-2025.ts --apply
//
// - predictions where sport != 'cbb' and createdAt < CUTOFF -> predictions_archive_2025
// - all documents in gameResults (football only)           -> gameResults_archive_2025
// Documents are copied to the archive first and only removed from the live
// collection after the copy succeeds. March Madness data is untouched.

import { config } from 'dotenv';
import { resolve } from 'path';
import type { Prediction } from '@/lib/models/prediction';
import type { GameResult } from '@/lib/models/gameResult';

config({ path: resolve(process.cwd(), '.env') });
config({ path: resolve(process.cwd(), '.env.local'), override: true });

const CUTOFF = new Date('2026-08-01T00:00:00Z');
const apply = process.argv.includes('--apply');

async function main() {
  const { getDatabase } = await import('../mongodb');
  const db = await getDatabase();

  const predictions = db.collection<Prediction>('predictions');
  const predictionsArchive = db.collection<Prediction>('predictions_archive_2025');
  const results = db.collection<GameResult>('gameResults');
  const resultsArchive = db.collection<GameResult>('gameResults_archive_2025');

  const predFilter = { sport: { $ne: 'cbb' as const }, createdAt: { $lt: CUTOFF } };
  const oldPredictions = await predictions.find(predFilter).toArray();
  const oldResults = await results.find({}).toArray();

  console.log(`${apply ? 'APPLY' : 'DRY RUN'}`);
  console.log(`CFB predictions to archive (created before ${CUTOFF.toISOString()}): ${oldPredictions.length}`);
  console.log(`gameResults to archive: ${oldResults.length}`);
  oldResults.forEach((r) => console.log(`  ${r.round} ${r.title ?? ''} ${r.team1} vs ${r.team2} (${r.gameDate?.toISOString?.() ?? r.gameDate})`));

  if (!apply) {
    console.log('\nNothing changed. Re-run with --apply to archive.');
    process.exit(0);
  }

  if (oldPredictions.length) {
    await predictionsArchive.insertMany(oldPredictions, { ordered: false });
    const del = await predictions.deleteMany({ _id: { $in: oldPredictions.map((p) => p._id!) } });
    console.log(`Archived ${oldPredictions.length} predictions, removed ${del.deletedCount} from live`);
  }

  if (oldResults.length) {
    await resultsArchive.insertMany(oldResults, { ordered: false });
    const del = await results.deleteMany({ _id: { $in: oldResults.map((r) => r._id!) } });
    console.log(`Archived ${oldResults.length} gameResults, removed ${del.deletedCount} from live`);
  }

  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
