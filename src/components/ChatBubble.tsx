import { motion } from "framer-motion";
import ReactMarkdown from "react-markdown";
import { cn } from "@/lib/utils";
import type { ChatMessage } from "@/lib/stream-chat";

interface Props {
  message: ChatMessage;
}

export function ChatBubble({ message }: Props) {
  const isUser = message.role === "user";
  const isPartyA = message.party === "A";
  const isPartyB = message.party === "B";

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className={cn(
        "flex w-full",
        isUser && isPartyA && "justify-end",
        isUser && isPartyB && "justify-end",
        !isUser && "justify-start"
      )}
    >
      <div
        className={cn(
          "max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-sm",
          isUser && isPartyA && "bg-[hsl(var(--party-a))] text-white rounded-br-md",
          isUser && isPartyB && "bg-[hsl(var(--party-b))] text-white rounded-br-md",
          !isUser && "bg-[hsl(var(--mediator-light))] border border-[hsl(var(--mediator)/0.3)] text-foreground rounded-bl-md"
        )}
      >
        {!isUser && (
          <div className="flex items-center gap-1.5 mb-1.5">
            <span className="text-[10px] font-semibold uppercase tracking-widest text-[hsl(var(--mediator))]">
              ⚖️ Mediator
            </span>
          </div>
        )}
        <div className="prose prose-sm max-w-none dark:prose-invert [&_p]:mb-1.5 [&_p:last-child]:mb-0 [&_strong]:font-semibold">
          <ReactMarkdown>{message.content}</ReactMarkdown>
        </div>
      </div>
    </motion.div>
  );
}
