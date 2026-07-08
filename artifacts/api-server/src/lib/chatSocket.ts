import type { Server as HttpServer } from "node:http";
import { WebSocketServer, WebSocket } from "ws";
import { db, chatMessagesTable } from "@workspace/db";
import { logger } from "./logger";

const MAX_HANDLE_LENGTH = 24;
const MAX_MESSAGE_LENGTH = 280;

interface IncomingChatPayload {
  handle?: unknown;
  message?: unknown;
}

function sanitizeHandle(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const trimmed = raw.trim().slice(0, MAX_HANDLE_LENGTH);
  return trimmed.length > 0 ? trimmed : null;
}

function sanitizeMessage(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const trimmed = raw.trim().slice(0, MAX_MESSAGE_LENGTH);
  return trimmed.length > 0 ? trimmed : null;
}

export function attachChatSocket(server: HttpServer): void {
  const wss = new WebSocketServer({ server, path: "/api/ws/chat" });

  wss.on("connection", (socket) => {
    socket.on("message", (raw) => {
      void (async () => {
        let payload: IncomingChatPayload;
        try {
          payload = JSON.parse(raw.toString());
        } catch {
          return;
        }

        const handle = sanitizeHandle(payload.handle);
        const message = sanitizeMessage(payload.message);
        if (!handle || !message) return;

        const [saved] = await db
          .insert(chatMessagesTable)
          .values({ handle, message })
          .returning();

        if (!saved) return;

        const outgoing = JSON.stringify({
          type: "chat.message",
          data: saved,
        });

        for (const client of wss.clients) {
          if (client.readyState === WebSocket.OPEN) {
            client.send(outgoing);
          }
        }
      })().catch((err) => {
        logger.error({ err }, "Failed to process chat message");
      });
    });
  });

  logger.info({ path: "/api/ws/chat" }, "Chat WebSocket server attached");
}
