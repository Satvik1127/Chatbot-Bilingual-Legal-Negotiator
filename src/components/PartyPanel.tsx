import { useState, useRef, useEffect } from "react";
import { Send } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { LanguageSelector } from "@/components/LanguageSelector";
import { ChatBubble } from "@/components/ChatBubble";
import { cn } from "@/lib/utils";
import type { ChatMessage } from "@/lib/stream-chat";

interface Props {
  party: "A" | "B";
  lang: string;
  onLangChange: (v: string) => void;
  messages: ChatMessage[];
  onSend: (text: string) => void;
  isLoading: boolean;
}

export function PartyPanel({ party, lang, onLangChange, messages, onSend, isLoading }: Props) {
  const [input, setInput] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  const isA = party === "A";

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = () => {
    const trimmed = input.trim();
    if (!trimmed || isLoading) return;
    onSend(trimmed);
    setInput("");
  };

  const partyMessages = messages.filter(
    m => m.role === "assistant" || m.party === party
  );

  return (
    <div className={cn(
      "flex flex-col h-full border-r last:border-r-0",
      isA ? "border-[hsl(var(--party-a)/0.15)]" : "border-[hsl(var(--party-b)/0.15)]"
    )}>
      {/* Header */}
      <div className={cn(
        "flex items-center justify-between px-4 py-3 border-b",
        isA ? "bg-[hsl(var(--party-a-light))]" : "bg-[hsl(var(--party-b-light))]"
      )}>
        <div className="flex items-center gap-2">
          <div className={cn(
            "w-3 h-3 rounded-full",
            isA ? "bg-[hsl(var(--party-a))]" : "bg-[hsl(var(--party-b))]"
          )} />
          <h3 className="text-sm font-semibold tracking-wide">
            Party {party}
          </h3>
        </div>
        <LanguageSelector value={lang} onChange={onLangChange} label="Lang" />
      </div>

      {/* Messages */}
      <ScrollArea className="flex-1 px-4 py-3" ref={scrollRef}>
        <div className="flex flex-col gap-3 min-h-full">
          <AnimatePresence>
            {partyMessages.length === 0 && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex-1 flex items-center justify-center text-muted-foreground text-sm text-center py-20"
              >
                <div>
                  <p className="text-2xl mb-2">⚖️</p>
                  <p>Send a message to begin the negotiation</p>
                </div>
              </motion.div>
            )}
            {partyMessages.map((msg, i) => (
              <ChatBubble key={i} message={msg} />
            ))}
          </AnimatePresence>
          {isLoading && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex items-center gap-1 text-muted-foreground text-xs px-2"
            >
              <span className="animate-pulse">●</span>
              <span className="animate-pulse delay-100">●</span>
              <span className="animate-pulse delay-200">●</span>
              <span className="ml-1">Mediator is responding...</span>
            </motion.div>
          )}
        </div>
      </ScrollArea>

      {/* Input */}
      <div className="p-3 border-t bg-card/50">
        <div className="flex gap-2">
          <Textarea
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            placeholder={`Type your message as Party ${party}...`}
            className="min-h-[44px] max-h-[120px] resize-none text-sm"
            rows={1}
          />
          <Button
            onClick={handleSend}
            disabled={!input.trim() || isLoading}
            size="icon"
            className={cn(
              "shrink-0 self-end",
              isA
                ? "bg-[hsl(var(--party-a))] hover:bg-[hsl(var(--party-a)/0.9)]"
                : "bg-[hsl(var(--party-b))] hover:bg-[hsl(var(--party-b)/0.9)]"
            )}
          >
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
