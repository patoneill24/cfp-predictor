// Season configuration for the College Football Playoff bracket.
// Update this file each season: teams, bowl rotation, API year and lock time.
// 2026-27 values from the bracket released Dec 6, 2026 (verify against collegefootballplayoff.com).

export const CFP_SEASON = 2026;

/** Bracket creation closes at first-round kickoff: Fri Dec 18, 2026, 8:00 p.m. ET (Indiana at BYU). */
export const CFP_CREATION_DEADLINE = new Date('2026-12-19T01:00:00Z');

export function isCfpCreationOpen(now: Date = new Date()): boolean {
  return now < CFP_CREATION_DEADLINE;
}

/** Index i = seed i+1. Names must match the CFBD API spelling (first-round scoring matches by team name). */
export const CFP_TEAMS: string[] = [
  'Georgia',
  'Utah',
  'Notre Dame',
  'Wake Forest',
  'Texas',
  'Tennessee',
  'Miami',
  'BYU',
  'Indiana',
  'Texas Tech',
  'Iowa',
  'Boise State',
];

/**
 * Bowl for each quarterfinal slot, in bracket order:
 * qf1 = 4 seed vs 5/12, qf2 = 1 seed vs 8/9, qf3 = 3 seed vs 6/11, qf4 = 2 seed vs 7/10.
 */
export const CFP_QUARTERFINAL_BOWLS = [
  'Rose Bowl', // (4) Wake Forest vs Texas/Boise State
  'Peach Bowl', // (1) Georgia vs BYU/Indiana
  'Cotton Bowl', // (3) Notre Dame vs Tennessee/Iowa
  'Fiesta Bowl', // (2) Utah vs Miami/Texas Tech
] as const;

/** sf1 = qf1 winner vs qf2 winner, sf2 = qf3 winner vs qf4 winner. */
export const CFP_SEMIFINAL_BOWLS = [
  'Orange Bowl', // Rose winner vs Peach winner
  'Sugar Bowl', // Cotton winner vs Fiesta winner
] as const;

export const CFP_CHAMPIONSHIP_TITLE = 'National Championship';

/** CFBD team name -> name used on this site, for any that differ. */
export const CFBD_TEAM_NAME_OVERRIDES: Record<string, string> = {
  'Miami (FL)': 'Miami',
};
