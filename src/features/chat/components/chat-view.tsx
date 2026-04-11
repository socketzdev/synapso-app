"use client";

import { useState } from "react";
import { Preloaded, usePreloadedQuery, useMutation } from "convex/react";
import {
  useUIMessages,
  useSmoothText,
  optimisticallySendMessage,
} from "@convex-dev/agent/react";
import { CheckIcon } from "lucide-react";
import { api } from "../../../../convex/_generated/api";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "motion/react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Conversation,
  ConversationContent,
  ConversationScrollButton,
} from "@/components/ai-elements/conversation";
import {
  Message,
  MessageContent,
  MessageResponse,
} from "@/components/ai-elements/message";
import {
  PromptInput,
  PromptInputFooter,
  PromptInputSubmit,
  PromptInputTools,
  PromptInputTextarea,
  PromptInputButton,
  type PromptInputMessage,
} from "@/components/ai-elements/prompt-input";
import {
  ModelSelector,
  ModelSelectorContent,
  ModelSelectorEmpty,
  ModelSelectorGroup,
  ModelSelectorInput,
  ModelSelectorItem,
  ModelSelectorList,
  ModelSelectorLogo,
  ModelSelectorLogoGroup,
  ModelSelectorName,
  ModelSelectorTrigger,
} from "@/components/ai-elements/model-selector";
import { InfiniteScroll } from "@/components/infinite-scroll";
import { PER_PAGE } from "@/lib/constants";
import { models } from "@/lib/models";
import type { UIMessage } from "@convex-dev/agent/react";
import { Reasoning, ReasoningContent, ReasoningTrigger } from "@/components/ai-elements/reasoning";
import { VoiceInputButton } from "@/components/ai-elements/voice-input-button";
import { TTSButton } from "@/components/ai-elements/tts-button";
import { toast } from "sonner";

type ChatViewProps = {
  preloadedChatThread: Preloaded<typeof api.chat.getThread>;
};

export function ChatView({ preloadedChatThread }: ChatViewProps) {
  const chatThread = usePreloadedQuery(preloadedChatThread);
  const agent = chatThread.agent;
  const [message, setMessage] = useState("");
  const [model, setModel] = useState<string>(models[0].id);
  const [modelSelectorOpen, setModelSelectorOpen] = useState(false);

  const selectedModelData = models.find((m) => m.id === model);

  const {
    results: messages,
    isLoading,
    status,
    loadMore,
  } = useUIMessages(
    api.chat.listMessages,
    { threadId: chatThread.threadId },
    { initialNumItems: PER_PAGE, stream: true },
  );

  const sendMessageMutation = useMutation(
    api.chat.sendMessage,
  ).withOptimisticUpdate(optimisticallySendMessage(api.chat.listMessages));

  const handleVoiceFinalTranscript = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    setMessage(trimmed);
  };

  const handleSubmit = (
    promptMessage: PromptInputMessage,
    _event: React.FormEvent<HTMLFormElement>,
  ) => {
    const trimmed = promptMessage.text.trim();
    if (!trimmed) return;
    sendMessageMutation({
      threadId: chatThread.threadId,
      prompt: trimmed,
    });
    setMessage("");
  };

  return (
    <div className="flex h-full w-full flex-1 flex-col overflow-hidden">
      <header className="flex h-14 shrink-0 items-center gap-3 border-b bg-background px-4">
        <Avatar className="size-9 shrink-0">
          <AvatarImage src={agent.avatar} alt="" />
          <AvatarFallback className="bg-muted text-sm">
            {agent.name.slice(0, 2).toUpperCase()}
          </AvatarFallback>
        </Avatar>
        <h1 className="truncate font-semibold text-foreground">{agent.name}</h1>
      </header>
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
        <Conversation className="size-full">
          <ConversationContent className="px-4 py-6 space-y-6">
            <AnimatePresence initial={false}>
              {messages.map((msg, index) => (
                <ChatMessage 
                  key={msg.id} 
                  message={msg} 
                  agent={agent} 
                  isLast={index === messages.length - 1} 
                />
              ))}
            </AnimatePresence>
          </ConversationContent>
          <ConversationScrollButton />
          <InfiniteScroll
            status={status}
            isLoading={isLoading}
            loadMore={() => loadMore(PER_PAGE)}
            numItems={PER_PAGE}
          />
        </Conversation>
      </div>
      <div className="px-4 py-3">
        <PromptInput onSubmit={handleSubmit} className="w-full rounded-2xl p-1">
          <PromptInputTextarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder={`Write to ${agent.name}...`}
            className="min-h-5"
          />
          <PromptInputFooter className="pt-2">
            <PromptInputTools>
              <ModelSelector
                onOpenChange={setModelSelectorOpen}
                open={modelSelectorOpen}
              >
                <ModelSelectorTrigger asChild>
                  <PromptInputButton>
                    {selectedModelData?.chefSlug && (
                      <ModelSelectorLogo
                        provider={selectedModelData.chefSlug}
                      />
                    )}
                    {selectedModelData?.name && (
                      <ModelSelectorName>
                        {selectedModelData.name}
                      </ModelSelectorName>
                    )}
                  </PromptInputButton>
                </ModelSelectorTrigger>
                <ModelSelectorContent>
                  <ModelSelectorInput placeholder="Search models..." />
                  <ModelSelectorList>
                    <ModelSelectorEmpty>No models found.</ModelSelectorEmpty>
                    <ModelSelectorGroup
                      heading={selectedModelData?.chef || "Models"}
                    >
                      {models.map((m) => (
                        <ModelSelectorItem
                          key={m.id}
                          onSelect={() => {
                            setModel(m.id);
                            setModelSelectorOpen(false);
                          }}
                          value={m.id}
                        >
                          <ModelSelectorLogo provider={m.chefSlug} />
                          <ModelSelectorName>{m.name}</ModelSelectorName>
                          <ModelSelectorLogoGroup>
                            {m.providers.map((provider) => (
                              <ModelSelectorLogo
                                key={provider}
                                provider={provider}
                              />
                            ))}
                          </ModelSelectorLogoGroup>
                          {model === m.id ? (
                            <CheckIcon className="ml-auto size-4" />
                          ) : (
                            <div className="ml-auto size-4" />
                          )}
                        </ModelSelectorItem>
                      ))}
                    </ModelSelectorGroup>
                  </ModelSelectorList>
                </ModelSelectorContent>
              </ModelSelector>
            </PromptInputTools>
            <div className="flex items-center gap-1 mb-0.5">
              <VoiceInputButton 
                currentValue={message}
                onTranscript={(text) => setMessage(text)}
                onFinalTranscript={handleVoiceFinalTranscript}
              />
              <PromptInputSubmit
                disabled={!message.trim()}
                className="size-8 rounded-full"
              />
            </div>
          </PromptInputFooter>
        </PromptInput>
      </div>
    </div>
  );
}

function ChatMessage({ 
  message, 
  agent,
  isLast
}: { 
  message: UIMessage, 
  agent: any,
  isLast?: boolean 
}) {
  const [visibleText] = useSmoothText(message.text, {
    startStreaming: message.status === "streaming",
  });
  
  const isStreaming = message.status === "streaming";
  const isAssistant = message.role === "assistant";

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.3, ease: [0.23, 1, 0.32, 1] }}
      className={cn(
        "flex w-full gap-3",
        isAssistant ? "flex-row" : "flex-row-reverse"
      )}
    >
      {isAssistant && (
        <div className="relative mt-1">
          {/* Neural Glow Effect behind Avatar */}
          <div className={cn(
            "absolute -inset-1 rounded-full bg-gradient-to-tr from-primary/30 to-purple-500/30 blur-[6px] opacity-0 transition-opacity duration-1000",
            isStreaming && "opacity-100 animate-pulse"
          )} />
          <Avatar className="relative size-9 shrink-0 border border-white/20 shadow-xl ring-1 ring-background">
            <AvatarImage src={agent.avatar} alt={agent.name} className="object-cover" />
            <AvatarFallback className="bg-primary/5 text-[10px] font-black text-primary/80">
              {agent.name.slice(0, 2).toUpperCase()}
            </AvatarFallback>
          </Avatar>
        </div>
      )}
      
      <Message from={message.role} className={cn("max-w-[85%]", !isAssistant && "items-end")}>
        <div className={cn(
          "relative overflow-hidden px-4 py-3 text-sm transition-all duration-500",
          isAssistant 
            ? "rounded-3xl rounded-tl-none bg-white/5 dark:bg-black/20 backdrop-blur-xl border border-white/10 dark:border-white/5 text-foreground shadow-2xl hover:bg-white/10 dark:hover:bg-black/30" 
            : "rounded-3xl rounded-tr-none bg-gradient-to-br from-indigo-600 via-indigo-500 to-purple-600 text-white shadow-xl border border-white/10 hover:shadow-indigo-500/20"
        )}>
          {/* Premium Glass Reflection (Inner Border) */}
          {isAssistant && (
            <div className="absolute inset-0 pointer-events-none rounded-3xl border-[0.5px] border-white/20 opacity-30" />
          )}
          {message.parts.some(p => p.type === "reasoning") && (
            <Reasoning
              className="mb-3 w-full border-b border-border/20 pb-2"
              isStreaming={isStreaming}
            >
              <ReasoningTrigger />
              <ReasoningContent>
                {message.parts.filter(p => p.type === "reasoning").map(p => p.text).join("\n")}
              </ReasoningContent>
            </Reasoning>
          )}
          
          <div className="flex flex-col gap-2">
            <MessageResponse 
              className={cn(
                "prose prose-sm max-w-none dark:prose-invert",
                isAssistant ? "text-foreground" : "text-white prose-p:text-white"
              )}
            >
              {visibleText}
            </MessageResponse>
            
            {isStreaming && isLast && (
              <div className="mt-4 flex items-center gap-3 border-t border-white/5 pt-3">
                <div className="flex items-center gap-1.5">
                  <div className="size-1.5 rounded-full bg-primary animate-bounce [animation-delay:-0.3s]" />
                  <div className="size-1.5 rounded-full bg-primary/60 animate-bounce [animation-delay:-0.15s]" />
                  <div className="size-1.5 rounded-full bg-primary/30 animate-bounce" />
                </div>
                <span className="text-[10px] font-bold uppercase tracking-widest text-primary/70">
                  Sintonizando
                </span>
              </div>
            )}
          </div>

          {/* Timestamp and TTS */}
          <div className={cn(
            "mt-1 flex items-center justify-between gap-4",
            isAssistant ? "text-muted-foreground" : "text-white"
          )}>
            <div className="flex items-center gap-2">
              {isAssistant && message.status === "exhausted" && (
                <TTSButton text={message.text} />
              )}
            </div>
            <div className="text-[10px] opacity-40 italic">
              {new Date(message._creationTime || Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </div>
          </div>
        </div>
      </Message>
    </motion.div>
  );
}

function TypingIndicator() {
  return (
    <div className="typing-indicator bg-transparent p-0 h-auto">
      <div className="typing-dot bg-primary/60" />
      <div className="typing-dot bg-primary/80" />
      <div className="typing-dot bg-primary" />
    </div>
  );
}
