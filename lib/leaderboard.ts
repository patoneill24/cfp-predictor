import { Filter } from 'mongodb';
import { getDatabase } from '@/lib/mongodb';
import { Prediction, PredictionSport } from '@/lib/models/prediction';

export interface LeaderboardEntry {
  _id: string;
  name: string;
  score: number;
  createdAt: string;
  rank: number;
  isCurrentUser: boolean;
  championshipPick: string;
}

export interface LeaderboardResult {
  leaderboard: LeaderboardEntry[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// Index that backs the leaderboard query (filter on sport, sort by score/createdAt).
// Created once per server process; createIndex is a no-op if it already exists.
let indexPromise: Promise<unknown> | null = null;
function ensureLeaderboardIndex() {
  if (!indexPromise) {
    indexPromise = getDatabase()
      .then((db) =>
        db
          .collection<Prediction>('predictions')
          .createIndex({ sport: 1, score: -1, createdAt: 1 }, { name: 'leaderboard_sport_score_createdAt' })
      )
      .catch((error) => {
        console.error('Failed to ensure leaderboard index:', error);
        indexPromise = null;
      });
  }
  return indexPromise;
}

export async function getLeaderboard({
  sport,
  page,
  limit,
  userId,
}: {
  sport: PredictionSport;
  page: number;
  limit: number;
  userId: string;
}): Promise<LeaderboardResult> {
  const skip = (page - 1) * limit;
  const db = await getDatabase();
  const predictionsCollection = db.collection<Prediction>('predictions');

  // Don't block the request on index creation.
  void ensureLeaderboardIndex();

  // Legacy CFB documents have no `sport` field; `null` matches missing fields.
  // An equality/$in filter (unlike $ne) lets Mongo walk the index in sort order.
  const filter = (
    sport === 'cbb' ? { sport: 'cbb' } : { sport: { $in: ['cfb', null] } }
  ) as Filter<Prediction>;

  const [predictions, total] = await Promise.all([
    predictionsCollection
      .find(filter, {
        // Only pull the fields the leaderboard renders, not entire brackets.
        projection: {
          _id: 1,
          userId: 1,
          name: 1,
          score: 1,
          createdAt: 1,
          'bracket.championship.prediction': 1,
        },
      })
      .sort({ score: -1, createdAt: 1 })
      .skip(skip)
      .limit(limit)
      .toArray(),
    predictionsCollection.countDocuments(filter),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / limit));

  return {
    leaderboard: predictions.map((pred, index) => ({
      _id: pred._id!.toString(),
      name: pred.name,
      score: pred.score,
      createdAt: new Date(pred.createdAt).toISOString(),
      rank: skip + index + 1,
      isCurrentUser: pred.userId.toString() === userId,
      championshipPick: pred.bracket?.championship?.prediction ?? '',
    })),
    pagination: { page, limit, total, totalPages },
  };
}
