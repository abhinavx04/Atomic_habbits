"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Bot, X, Send, Sparkles, PlusCircle, CheckCircle2, ArrowUp, ArrowDown, Edit2, Save } from "lucide-react";
import { chatWithArchitect, type ChatMessage, type SuggestedHabit } from "@/actions/chat";
import { createHabit } from "@/lib/firebase/firestore";
import { useAuth } from "@/providers/auth-provider";
import { SPRING_SNAPPY } from "@/animations/springs";
import { cn } from "@/lib/utils";

function StagingHabitCard({ 
  habit, 
  index,
  total,
  onMoveUp,
  onMoveDown,
  onUpdate
}: { 
  habit: SuggestedHabit;
  index: number;
  total: number;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onUpdate: (updated: SuggestedHabit) => void;
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [localHabit, setLocalHabit] = useState(habit);

  const handleSave = () => {
    onUpdate(localHabit);
    setIsEditing(false);
  };

  return (
    <div className="flex flex-col p-3 bg-surface border border-border rounded-[var(--radius-md)] relative gap-2">
      <div className="flex justify-between items-start gap-2">
        <div className="flex flex-col flex-1 min-w-0">
          {isEditing ? (
            <input 
              value={localHabit.title}
              onChange={(e) => setLocalHabit({...localHabit, title: e.target.value})}
              className="text-[13px] font-bold text-text-primary bg-bg border border-border rounded px-2 py-1 mb-1 focus:outline-none focus:ring-1 focus:ring-accent"
              placeholder="Habit Title"
            />
          ) : (
            <span className="text-[13px] font-bold text-text-primary truncate">{habit.title}</span>
          )}
          
          <span className={cn(
            "text-[10px] font-bold px-1.5 py-0.5 rounded-full uppercase w-fit mb-1 mt-1",
            habit.type === "good" ? "text-success bg-success/10" : "text-danger bg-danger/10"
          )}>
            {habit.type}
          </span>
        </div>
        
        {/* Actions */}
        <div className="flex flex-col gap-1 items-center bg-bg rounded p-1">
          <button 
            onClick={onMoveUp} 
            disabled={index === 0}
            className="p-1 hover:bg-surface-hover rounded text-text-tertiary disabled:opacity-30"
          >
            <ArrowUp className="w-3 h-3" />
          </button>
          <button 
            onClick={onMoveDown} 
            disabled={index === total - 1}
            className="p-1 hover:bg-surface-hover rounded text-text-tertiary disabled:opacity-30"
          >
            <ArrowDown className="w-3 h-3" />
          </button>
        </div>
      </div>

      {isEditing ? (
        <div className="flex flex-col gap-2 mt-2 pt-2 border-t border-border/50">
          <div className="flex flex-col gap-1">
            <span className="text-[10px] text-text-tertiary uppercase font-bold">Cue</span>
            <input value={localHabit.cue} onChange={(e) => setLocalHabit({...localHabit, cue: e.target.value})} className="text-[11px] bg-bg border border-border rounded px-2 py-1 focus:outline-accent" />
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-[10px] text-text-tertiary uppercase font-bold">Minimum Version</span>
            <input value={localHabit.minimumVersion} onChange={(e) => setLocalHabit({...localHabit, minimumVersion: e.target.value})} className="text-[11px] bg-bg border border-border rounded px-2 py-1 focus:outline-accent" />
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-[10px] text-text-tertiary uppercase font-bold">Reward</span>
            <input value={localHabit.reward} onChange={(e) => setLocalHabit({...localHabit, reward: e.target.value})} className="text-[11px] bg-bg border border-border rounded px-2 py-1 focus:outline-accent" />
          </div>
          <button onClick={handleSave} className="flex items-center justify-center gap-1 mt-1 bg-accent/10 text-accent py-1.5 rounded text-[11px] font-bold hover:bg-accent/20">
            <Save className="w-3 h-3" /> Save Changes
          </button>
        </div>
      ) : (
        <div className="flex items-center justify-between mt-1 pt-2 border-t border-border/50">
          <span className="text-[11px] text-text-secondary line-clamp-1 flex-1 pr-2">
            <span className="font-semibold">Cue:</span> {habit.cue}
          </span>
          <button onClick={() => setIsEditing(true)} className="p-1.5 bg-bg hover:bg-surface-hover border border-border rounded text-text-secondary">
            <Edit2 className="w-3 h-3" />
          </button>
        </div>
      )}
    </div>
  );
}

export function HabitArchitect() {
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "model",
      content: "Hello! I'm your AI Habit Architect. Tell me a bit about your goals, or the type of routine you want to build, and I'll help you design the perfect set of habits.",
    },
  ]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  
  // Staging state
  const [stagedHabits, setStagedHabits] = useState<SuggestedHabit[] | null>(null);
  const [injectedCount, setInjectedCount] = useState(0);
  const [isInjecting, setIsInjecting] = useState(false);
  const [isInjected, setIsInjected] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, stagedHabits, isTyping, isInjected]);

  const handleSend = async () => {
    if (!input.trim() || !user || isTyping) return;

    const userMessage: ChatMessage = { role: "user", content: input.trim() };
    const newHistory = [...messages, userMessage];
    setMessages(newHistory);
    setInput("");
    setIsTyping(true);
    setStagedHabits(null);
    setIsInjected(false);
    setInjectedCount(0);

    try {
      const response = await chatWithArchitect(messages, userMessage.content);
      
      const aiMessage: ChatMessage = { role: "model", content: response.reply };
      setMessages((prev) => [...prev, aiMessage]);

      if (response.suggestedHabits && response.suggestedHabits.length > 0) {
        setStagedHabits(response.suggestedHabits);
      }
    } catch (error: any) {
      setMessages((prev) => [
        ...prev,
        { role: "model", content: "Error: " + (error.message || "Failed to communicate.") },
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleMoveUp = (index: number) => {
    if (!stagedHabits || index === 0) return;
    const newHabits = [...stagedHabits];
    [newHabits[index - 1], newHabits[index]] = [newHabits[index], newHabits[index - 1]];
    setStagedHabits(newHabits);
  };

  const handleMoveDown = (index: number) => {
    if (!stagedHabits || index === stagedHabits.length - 1) return;
    const newHabits = [...stagedHabits];
    [newHabits[index + 1], newHabits[index]] = [newHabits[index], newHabits[index + 1]];
    setStagedHabits(newHabits);
  };

  const handleUpdate = (index: number, updated: SuggestedHabit) => {
    if (!stagedHabits) return;
    const newHabits = [...stagedHabits];
    newHabits[index] = updated;
    setStagedHabits(newHabits);
  };

  const handleInjectHabits = async () => {
    if (!user || !stagedHabits || stagedHabits.length === 0) return;
    
    setIsInjecting(true);
    let count = 0;
    try {
      for (const habit of stagedHabits) {
        await createHabit(user.uid, {
          title: habit.title,
          identity: habit.identity || "I am someone who builds good habits",
          reward: habit.reward || "A feeling of accomplishment",
          cue: habit.cue || "Right after waking up",
          minimumVersion: habit.minimumVersion || "Just start for 1 minute",
          type: habit.type,
        });
        count++;
        setInjectedCount(count);
        await new Promise(resolve => setTimeout(resolve, 300));
      }
      setIsInjected(true);
    } catch (error) {
      console.error("Failed to inject habits:", error);
      alert("Something went wrong while injecting habits.");
    } finally {
      setIsInjecting(false);
    }
  };

  return (
    <>
      {/* Floating Action Button */}
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsOpen(true)}
        className={cn(
          "fixed bottom-6 right-6 z-40 flex h-14 w-14 items-center justify-center rounded-full shadow-2xl transition-colors",
          isOpen ? "bg-surface text-text-secondary opacity-0 pointer-events-none" : "bg-accent text-white"
        )}
      >
        <Sparkles className="w-6 h-6" />
      </motion.button>

      {/* Chat Interface Modal / Sidebar */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ type: "spring", ...SPRING_SNAPPY }}
            className="fixed bottom-6 right-6 z-50 w-[420px] max-w-[calc(100vw-2rem)] h-[650px] max-h-[calc(100vh-4rem)] flex flex-col bg-surface border border-border shadow-2xl rounded-2xl overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-border/50 bg-bg/50 backdrop-blur-md">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-accent/20 flex items-center justify-center">
                  <Bot className="w-4 h-4 text-accent" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-text-primary">AI Architect</h3>
                  <p className="text-[10px] text-text-tertiary">Powered by Gemini</p>
                </div>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-surface-hover text-text-secondary"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Chat Area */}
            <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4 scrollbar-thin">
              {messages.map((msg, idx) => (
                <div
                  key={idx}
                  className={cn(
                    "flex flex-col max-w-[85%]",
                    msg.role === "user" ? "self-end items-end" : "self-start items-start"
                  )}
                >
                  <div
                    className={cn(
                      "px-4 py-2.5 text-[13px] leading-relaxed shadow-sm",
                      msg.role === "user"
                        ? "bg-accent/20 border border-accent/30 text-text-primary rounded-2xl rounded-br-sm font-medium"
                        : "bg-bg border border-border text-text-primary rounded-2xl rounded-bl-sm"
                    )}
                  >
                    {msg.content}
                  </div>
                </div>
              ))}

              {/* Typing Indicator */}
              {isTyping && (
                <div className="self-start items-start flex flex-col max-w-[85%]">
                  <div className="px-4 py-3 rounded-2xl bg-bg border border-border rounded-bl-sm flex items-center gap-1">
                    <motion.div animate={{ opacity: [0.3, 1, 0.3] }} transition={{ repeat: Infinity, duration: 1.2 }} className="w-1.5 h-1.5 rounded-full bg-text-tertiary" />
                    <motion.div animate={{ opacity: [0.3, 1, 0.3] }} transition={{ repeat: Infinity, duration: 1.2, delay: 0.2 }} className="w-1.5 h-1.5 rounded-full bg-text-tertiary" />
                    <motion.div animate={{ opacity: [0.3, 1, 0.3] }} transition={{ repeat: Infinity, duration: 1.2, delay: 0.4 }} className="w-1.5 h-1.5 rounded-full bg-text-tertiary" />
                  </div>
                </div>
              )}

              {/* Staging Area Render */}
              {stagedHabits && !isTyping && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-2 p-3 bg-bg border border-accent/30 rounded-[var(--radius-lg)] shadow-[0_0_15px_var(--color-accent)] shadow-accent/5 flex flex-col gap-3"
                >
                  <div className="flex items-center gap-2 px-1 mb-1">
                    <Sparkles className="w-4 h-4 text-accent" />
                    <span className="text-xs font-bold text-text-primary uppercase tracking-wider">
                      Staging Area
                    </span>
                  </div>
                  
                  <div className="flex flex-col gap-3">
                    {stagedHabits.map((habit, idx) => (
                      <StagingHabitCard 
                        key={`${habit.title}-${idx}`} 
                        habit={habit} 
                        index={idx}
                        total={stagedHabits.length}
                        onMoveUp={() => handleMoveUp(idx)}
                        onMoveDown={() => handleMoveDown(idx)}
                        onUpdate={(updated) => handleUpdate(idx, updated)}
                      />
                    ))}
                  </div>

                  {isInjected ? (
                    <div className="flex items-center justify-center gap-2 py-3 bg-success/10 border border-success/30 rounded-[var(--radius-md)] text-success mt-2">
                      <CheckCircle2 className="w-5 h-5" />
                      <span className="text-sm font-bold">Successfully Injected!</span>
                    </div>
                  ) : (
                    <button
                      onClick={handleInjectHabits}
                      disabled={isInjecting}
                      className="mt-3 flex items-center justify-center gap-2 w-full py-3 bg-accent text-white text-[14px] font-bold rounded-[var(--radius-md)] hover:bg-accent/90 transition-colors disabled:opacity-50 shadow-md"
                    >
                      {isInjecting ? `Injecting (${injectedCount}/${stagedHabits.length})...` : "Confirm & Inject Ecosystem"}
                      {!isInjecting && <PlusCircle className="w-4 h-4" />}
                    </button>
                  )}
                </motion.div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div className="p-3 bg-bg/50 backdrop-blur-md border-t border-border/50">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSend();
                }}
                className="flex items-center gap-2 relative"
              >
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="E.g. I want to read more..."
                  disabled={isTyping || isInjecting}
                  className="flex-1 bg-surface border border-border rounded-full pl-4 pr-10 py-3 text-[13px] text-text-primary placeholder:text-text-tertiary focus:outline-none focus:ring-1 focus:ring-accent disabled:opacity-50"
                />
                <button
                  type="submit"
                  disabled={!input.trim() || isTyping || isInjecting}
                  className="absolute right-1.5 w-8 h-8 flex items-center justify-center rounded-full bg-accent text-white disabled:opacity-50 disabled:bg-surface-hover hover:bg-accent-glow transition-colors"
                >
                  <Send className="w-4 h-4 -ml-0.5" />
                </button>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
