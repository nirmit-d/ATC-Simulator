import { Router, type IRouter } from "express";
import { desc } from "drizzle-orm";
import { db, chatMessagesTable } from "@workspace/db";
import { GetRecentChatMessagesQueryParams, GetRecentChatMessagesResponse } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/chat/messages", async (req, res): Promise<void> => {
  const parsed = GetRecentChatMessagesQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const rows = await db
    .select()
    .from(chatMessagesTable)
    .orderBy(desc(chatMessagesTable.createdAt))
    .limit(parsed.data.limit);

  res.json(GetRecentChatMessagesResponse.parse(rows.reverse()));
});

export default router;
