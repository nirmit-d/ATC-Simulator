import { Router, type IRouter } from "express";
import { desc, eq, and } from "drizzle-orm";
import { db, scoresTable } from "@workspace/db";
import {
  GetLeaderboardQueryParams,
  SubmitScoreBody,
  GetLeaderboardResponse,
  SubmitScoreResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/leaderboard", async (req, res): Promise<void> => {
  const parsed = GetLeaderboardQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { mode, difficulty, limit } = parsed.data;

  const rows = await db
    .select()
    .from(scoresTable)
    .where(and(eq(scoresTable.mode, mode), eq(scoresTable.difficulty, difficulty)))
    .orderBy(desc(scoresTable.score))
    .limit(limit);

  res.json(GetLeaderboardResponse.parse(rows));
});

router.post("/scores", async (req, res): Promise<void> => {
  const parsed = SubmitScoreBody.safeParse(req.body);
  if (!parsed.success) {
    req.log.warn({ errors: parsed.error.message }, "Invalid score submission");
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [score] = await db
    .insert(scoresTable)
    .values({
      handle: parsed.data.handle,
      mode: parsed.data.mode,
      difficulty: parsed.data.difficulty,
      score: parsed.data.score,
      streak: parsed.data.streak ?? 0,
    })
    .returning();

  res.status(201).json(SubmitScoreResponse.parse(score));
});

export default router;
