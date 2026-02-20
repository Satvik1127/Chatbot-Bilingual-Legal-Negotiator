import { useState, useCallback } from "react";
import { motion } from "framer-motion";
import { Scale } from "lucide-react";
import { PartyPanel } from "@/components/PartyPanel";
import { getLanguageLabel } from "@/lib/languages";
import { streamMediate, type ChatMessage } from "@/lib/stream-chat";
import { toast } from "sonner";

const Index = () => {
  const [partyALang, setPartyALang] = useState("en");
  const [partyBLang, setPartyBLang] = useState("es");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const handleSend = useCallback(
    async (text: string, party: "A" | "B") => {
      const userMsg: ChatMessage = { role: "user", content: text, party };
      const newMessages = [...messages, userMsg];
      setMessages(newMessages);
      setIsLoading(true);

      let assistantSoFar = "";

      const upsert = (chunk: string) => {
        assistantSoFar += chunk;
        setMessages(prev => {
          const last = prev[prev.length - 1];
          if (last?.role === "assistant") {
            return prev.map((m, i) =>
              i === prev.length - 1 ? { ...m, content: assistantSoFar } : m
            );
          }
          return [...prev, { role: "assistant", content: assistantSoFar }];
        });
      };

      try {
        await streamMediate({
          messages: newMessages,
          partyALang: getLanguageLabel(partyALang),
          partyBLang: getLanguageLabel(partyBLang),
          onDelta: upsert,
          onDone: () => setIsLoading(false),
          onError: (err) => {
            toast.error(err);
            setIsLoading(false);
          },
        });
      } catch (e) {
        console.error(e);
        toast.error("Failed to connect to the mediator.");
        setIsLoading(false);
      }
    },
    [messages, partyALang, partyBLang]
  );

  return (
    <div className="flex flex-col h-screen bg-background">
      {/* Top Bar */}
      <header className="flex items-center justify-center gap-3 px-6 py-3 border-b bg-card shadow-sm">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", delay: 0.1 }}
        >
          <Scale className="h-6 w-6 text-[hsl(var(--accent))]" />
        </motion.div>
        <h1 className="text-xl font-bold tracking-tight text-foreground">
          Legal Settlement Mediator
        </h1>
      </header>

      {/* Split panels */}
      <div className="flex-1 grid grid-cols-1 md:grid-cols-2 min-h-0">
        <PartyPanel
          party="A"
          lang={partyALang}
          onLangChange={setPartyALang}
          messages={messages}
          onSend={(text) => handleSend(text, "A")}
          isLoading={isLoading}
        />
        <PartyPanel
          party="B"
          lang={partyBLang}
          onLangChange={setPartyBLang}
          messages={messages}
          onSend={(text) => handleSend(text, "B")}
          isLoading={isLoading}
        />
      </div>
    </div>
  );
};

export default Index;
