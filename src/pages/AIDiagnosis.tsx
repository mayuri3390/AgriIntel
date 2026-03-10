import { useState, useRef, useEffect } from "react";
import { useAuth } from "@/lib/auth-context";
import { diagnoseSymptoms } from "@/lib/knowledge-base";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Send, Bot, User, Upload, AlertTriangle, CheckCircle, TrendingUp, Brain, Sparkles } from "lucide-react";

interface Message {
  id: string;
  role: "user" | "ai";
  content: string;
  diagnosis?: {
    problem: string;
    cause: string;
    treatment: string;
    yieldImpact: string;
    confidence: number;
  };
}

const suggestions = [
  "Tomato leaves turning yellow",
  "Rice has brown spots",
  "Leaves curling on my plants",
  "White powder on leaves",
  "Plants are wilting despite watering",
  "Holes appearing in leaves",
];

export default function AIDiagnosis() {
  const { user } = useAuth();
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      role: "ai",
      content: `Hello ${user?.name || "there"}! 🌱 I'm your AI agronomist. Describe your crop symptoms and I'll help diagnose the problem. You can also try one of the suggested questions below.`,
    },
  ]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = (text?: string) => {
    const msg = text || input.trim();
    if (!msg) return;

    const userMsg: Message = { id: Date.now().toString(), role: "user", content: msg };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsTyping(true);

    const crop = user?.role === "farmer" ? (user as any).primaryCrop : undefined;

    setTimeout(() => {
      const result = diagnoseSymptoms(msg, crop);
      let aiMsg: Message;

      if (result) {
        aiMsg = {
          id: (Date.now() + 1).toString(),
          role: "ai",
          content: `Based on your description, I've identified a potential issue:`,
          diagnosis: {
            problem: result.problem,
            cause: result.cause,
            treatment: result.treatment,
            yieldImpact: result.yieldImpact,
            confidence: result.confidence,
          },
        };
      } else {
        aiMsg = {
          id: (Date.now() + 1).toString(),
          role: "ai",
          content: "I couldn't find a specific match for those symptoms in my knowledge base. Could you provide more details about:\n\n• Which crop is affected?\n• What specific symptoms do you see?\n• When did symptoms first appear?\n\nOr try consulting with one of our agriculture experts for a more thorough analysis.",
        };
      }

      setMessages((prev) => [...prev, aiMsg]);
      setIsTyping(false);
    }, 1200);
  };

  const getConfidenceColor = (c: number) => {
    if (c >= 0.9) return "text-success";
    if (c >= 0.8) return "text-warning";
    return "text-destructive";
  };

  return (
    <div className="flex flex-col h-[calc(100vh-3.5rem)]">
      {/* Chat area */}
      <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-4">
        {messages.map((msg) => (
          <div key={msg.id} className={`flex gap-3 animate-fade-in ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
            {msg.role === "ai" && (
              <div className="h-8 w-8 rounded-lg gradient-primary flex items-center justify-center shrink-0 mt-1">
                <Bot className="h-4 w-4 text-primary-foreground" />
              </div>
            )}
            <div className={`max-w-[75%] ${msg.role === "user" ? "order-first" : ""}`}>
              <div className={`rounded-2xl px-4 py-3 ${msg.role === "user" ? "gradient-primary text-primary-foreground rounded-br-md" : "bg-card border border-border text-foreground rounded-bl-md"}`}>
                <p className="text-sm whitespace-pre-line">{msg.content}</p>
              </div>

              {msg.diagnosis && (
                <div className="mt-3 space-y-2">
                  <Card className="border-destructive/30 bg-destructive/5">
                    <CardContent className="p-3 flex items-start gap-2">
                      <AlertTriangle className="h-4 w-4 text-destructive mt-0.5 shrink-0" />
                      <div>
                        <p className="text-xs font-medium text-destructive">Problem Detected</p>
                        <p className="text-sm font-semibold text-foreground">{msg.diagnosis.problem}</p>
                      </div>
                    </CardContent>
                  </Card>
                  <Card className="border-info/30 bg-info/5">
                    <CardContent className="p-3 flex items-start gap-2">
                      <Brain className="h-4 w-4 text-info mt-0.5 shrink-0" />
                      <div>
                        <p className="text-xs font-medium text-info">Cause</p>
                        <p className="text-sm text-foreground">{msg.diagnosis.cause}</p>
                      </div>
                    </CardContent>
                  </Card>
                  <Card className="border-success/30 bg-success/5">
                    <CardContent className="p-3 flex items-start gap-2">
                      <CheckCircle className="h-4 w-4 text-success mt-0.5 shrink-0" />
                      <div>
                        <p className="text-xs font-medium text-success">Treatment</p>
                        <p className="text-sm text-foreground">{msg.diagnosis.treatment}</p>
                      </div>
                    </CardContent>
                  </Card>
                  <Card className="border-warning/30 bg-warning/5">
                    <CardContent className="p-3 flex items-start gap-2">
                      <TrendingUp className="h-4 w-4 text-warning mt-0.5 shrink-0" />
                      <div>
                        <p className="text-xs font-medium text-warning">Yield Impact</p>
                        <p className="text-sm text-foreground">{msg.diagnosis.yieldImpact}</p>
                      </div>
                    </CardContent>
                  </Card>
                  <div className="flex items-center gap-2 px-1">
                    <Sparkles className={`h-4 w-4 ${getConfidenceColor(msg.diagnosis.confidence)}`} />
                    <span className="text-xs text-muted-foreground">
                      Confidence: <span className={`font-semibold ${getConfidenceColor(msg.diagnosis.confidence)}`}>{Math.round(msg.diagnosis.confidence * 100)}%</span>
                    </span>
                  </div>
                </div>
              )}
            </div>
            {msg.role === "user" && (
              <div className="h-8 w-8 rounded-lg bg-secondary flex items-center justify-center shrink-0 mt-1">
                <User className="h-4 w-4 text-secondary-foreground" />
              </div>
            )}
          </div>
        ))}

        {isTyping && (
          <div className="flex gap-3 animate-fade-in">
            <div className="h-8 w-8 rounded-lg gradient-primary flex items-center justify-center shrink-0">
              <Bot className="h-4 w-4 text-primary-foreground" />
            </div>
            <div className="bg-card border border-border rounded-2xl rounded-bl-md px-4 py-3">
              <div className="flex gap-1">
                <span className="w-2 h-2 rounded-full bg-muted-foreground animate-bounce" style={{ animationDelay: "0ms" }} />
                <span className="w-2 h-2 rounded-full bg-muted-foreground animate-bounce" style={{ animationDelay: "150ms" }} />
                <span className="w-2 h-2 rounded-full bg-muted-foreground animate-bounce" style={{ animationDelay: "300ms" }} />
              </div>
            </div>
          </div>
        )}
        <div ref={chatEndRef} />
      </div>

      {/* Suggestions */}
      {messages.length <= 1 && (
        <div className="px-4 md:px-6 pb-2">
          <p className="text-xs text-muted-foreground mb-2">Try asking:</p>
          <div className="flex flex-wrap gap-2">
            {suggestions.map((s) => (
              <button key={s} onClick={() => handleSend(s)} className="text-xs px-3 py-1.5 rounded-full border border-border bg-card text-foreground hover:bg-secondary transition-colors">
                {s}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input */}
      <div className="p-4 md:p-6 border-t border-border bg-card">
        <form onSubmit={(e) => { e.preventDefault(); handleSend(); }} className="flex gap-2 max-w-3xl mx-auto">
          <Button type="button" variant="outline" size="icon" className="shrink-0">
            <Upload className="h-4 w-4" />
          </Button>
          <Input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Describe your crop symptoms..." className="flex-1" disabled={isTyping} />
          <Button type="submit" size="icon" className="gradient-primary text-primary-foreground shrink-0" disabled={!input.trim() || isTyping}>
            <Send className="h-4 w-4" />
          </Button>
        </form>
      </div>
    </div>
  );
}
