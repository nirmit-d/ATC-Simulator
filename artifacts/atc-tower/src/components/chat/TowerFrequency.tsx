import React, { useEffect, useState, useRef, useMemo } from "react";
import { useGetRecentChatMessages, getGetRecentChatMessagesQueryKey, ChatMessageEntry } from "@workspace/api-client-react";
import { usePlayerHandle } from "@/hooks/usePlayerHandle";
import { CallsignGate } from "@/components/CallsignGate";
import { X, Send, Radio, Wifi, WifiOff } from "lucide-react";

export function TowerFrequency({ isOpen, onClose }: { isOpen: boolean, onClose: () => void }) {
  const [socket, setSocket] = useState<WebSocket | null>(null);
  const [connected, setConnected] = useState(false);
  const [liveMessages, setLiveMessages] = useState<ChatMessageEntry[]>([]);
  const [input, setInput] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  const { handle } = usePlayerHandle();

  const { data: recent, isLoading } = useGetRecentChatMessages(
    { limit: 50 }, 
    { query: { enabled: isOpen, queryKey: getGetRecentChatMessagesQueryKey({ limit: 50 }) } }
  );

  useEffect(() => {
    if (!isOpen) return;
    
    let ws: WebSocket;
    let reconnectTimeout: ReturnType<typeof setTimeout>;
    let isUnmounted = false;

    function connect() {
      if (isUnmounted) return;
      // When VITE_API_BASE_URL is set (e.g. Vercel → Replit backend), derive
      // the WebSocket URL from it. Otherwise fall back to same-origin /api path.
      const apiBase = import.meta.env.VITE_API_BASE_URL as string | undefined;
      let wsUrl: string;
      if (apiBase) {
        const httpUrl = apiBase.replace(/\/+$/, "");
        const wsBase = httpUrl.replace(/^https?/, (s) => (s === "https" ? "wss" : "ws"));
        wsUrl = `${wsBase}/ws/chat`;
      } else {
        const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
        wsUrl = `${protocol}//${window.location.host}/api/ws/chat`;
      }
      ws = new WebSocket(wsUrl);

      ws.onopen = () => setConnected(true);
      ws.onclose = () => {
        setConnected(false);
        if (!isUnmounted) {
          reconnectTimeout = setTimeout(connect, 3000);
        }
      };
      ws.onmessage = (event) => {
        try {
          const msg = JSON.parse(event.data);
          if (msg.type === "chat.message" && msg.data) {
            setLiveMessages(prev => [...prev, msg.data]);
          }
        } catch (e) {}
      };
      setSocket(ws);
    }

    connect();

    return () => {
      isUnmounted = true;
      clearTimeout(reconnectTimeout);
      if (ws) ws.close();
    }
  }, [isOpen]);

  const allMessages = useMemo(() => {
    const map = new Map<number, ChatMessageEntry>();
    recent?.forEach(m => map.set(m.id, m));
    liveMessages.forEach(m => map.set(m.id, m));
    return Array.from(map.values()).sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
  }, [recent, liveMessages]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [allMessages]);

  if (!isOpen) return null;

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !socket || !connected || !handle) return;
    socket.send(JSON.stringify({ handle, message: input.trim() }));
    setInput("");
  };

  return (
    <div className="fixed inset-y-0 right-0 w-full sm:w-[450px] bg-background/95 backdrop-blur-xl border-l border-primary/30 shadow-[-10px_0_30px_rgba(57,255,20,0.05)] z-50 flex flex-col transform transition-transform duration-300 animate-in slide-in-from-right">
      {/* Header */}
      <div className="h-14 border-b border-primary/30 flex items-center justify-between px-4 bg-card/80 shrink-0">
        <div className="flex items-center gap-2 text-primary font-bold tracking-widest uppercase font-sans">
          <Radio className={`w-5 h-5 ${connected ? 'pulse-amber text-accent' : 'text-muted-foreground'}`} />
          <span>Tower Frequency</span>
          {connected ? (
             <Wifi className="w-4 h-4 text-primary ml-2" />
          ) : (
             <WifiOff className="w-4 h-4 text-destructive ml-2" />
          )}
        </div>
        <button onClick={onClose} className="text-muted-foreground hover:text-primary transition-colors">
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="flex-1 overflow-hidden relative flex flex-col">
        <CallsignGate description="Register callsign to tune into the tower frequency.">
          {/* Messages */}
          <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4 font-mono text-sm w-full">
            {isLoading && <div className="text-primary animate-pulse text-center mt-4">SCANNING FREQUENCY...</div>}
            {!isLoading && allMessages.length === 0 && (
              <div className="text-muted-foreground text-center mt-4 opacity-50">FREQUENCY CLEAR</div>
            )}
            {allMessages.map((msg, i) => {
              const isMe = msg.handle === handle;
              return (
                <div key={msg.id || `live-${i}`} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'} animate-in fade-in slide-in-from-bottom-2`}>
                  <span className={`text-xs mb-1 font-bold ${isMe ? 'text-primary' : 'text-accent'}`}>
                    {msg.handle} <span className="text-muted-foreground font-normal">// {new Date(msg.createdAt).toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' })}</span>
                  </span>
                  <div className={`px-3 py-2 rounded max-w-[85%] break-words ${isMe ? 'bg-primary/10 border border-primary/30 text-primary-foreground' : 'bg-card border border-border text-foreground'}`}>
                    {msg.message}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Input */}
          <div className="p-4 border-t border-primary/30 bg-card/80 shrink-0 w-full">
            <form onSubmit={handleSend} className="flex gap-2">
              <input
                type="text"
                value={input}
                onChange={e => setInput(e.target.value)}
                maxLength={280}
                placeholder={connected ? "TRANSMIT..." : "NO SIGNAL..."}
                disabled={!connected}
                className="flex-1 bg-background border border-border px-3 py-2 font-mono text-sm text-primary focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary transition-colors disabled:opacity-50"
              />
              <button 
                type="submit" 
                disabled={!connected || !input.trim()}
                className="bg-primary text-primary-foreground px-4 py-2 font-bold hover:bg-primary/80 disabled:opacity-50 transition-colors flex items-center justify-center rounded-sm"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </CallsignGate>
      </div>
    </div>
  );
}
