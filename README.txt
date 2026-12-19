RICOCHET — THE EVOLUTION BY NOURAM | V13 PLAYTEST
19 December 2026

Launch index.html on desktop, or open the hosted game on a phone.
Drag/aim toward the arena and release to fire. Arrow keys + Space also work.
Levels / Test opens preview stages without affecting campaign progress.

V13 changes from the supplied V12.1 archive:
• Stage 1 begins with 3 balls. Ordinary crystals award +1 per destruction,
  ordinary pool capped at 50. Supply crystals +5/+8 award stock once;
  separate special pool capped at 20 (total pool at most 70).
• Numbered 8 bomb occupies an open tile between crystals; it releases
  eight temporary balls on contact (not permanent stock).
• Rows descend or hold only. The push power now holds the rows.
  Some denser stages have 30/35-hit crystals.
• New encounters preview: Crusher 4, Vortex 7, Invader 10, Thief 13.
  The crusher can destroy the cannon. Encounters act during volleys.
  Danger line / cannon defeat restarts the current level and its gains.
• Anti-stall tracks useful contacts on every ball; a stalled tail of 3
  or fewer is corrected and recalled automatically, without removing
  genuinely useful shots. The existing storm is intentional and finite.
• Existing boss, fusion, portals, mirrors, storm, pulse orb scoring,
  1,000-stage campaign, icons, and sound retained.
• Campaign saves locally per site origin. A separate V13 site does not
  import the earlier site's browser storage across origins.
• No prior archive or site was overwritten.

Tests: node tests/test-v13.cjs
15 deterministic functional checks, 1,000 board generation checks,
194 simulated actual volleys across 30 sampled stages.
Browser smoke: aimed +5 hit, level/test navigation, crusher movement.
Mobile hardware and complete 1,000-level balance still need playtesting.
