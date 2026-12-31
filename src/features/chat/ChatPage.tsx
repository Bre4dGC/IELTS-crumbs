import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from 'react';
import {
  Check,
  Copy,
  Send,
  Trash2,
} from 'lucide-react';
import { AiErrorAlert } from '../../components/ui/AiErrorAlert';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { RichText } from '../../components/ui/RichText';
import { useLocalStorage } from '../../hooks/useLocalStorage';
import { sendTutorChatMessage } from '../../services/aiClient';
import type { ChatMessageItem } from '../../types';

const STARTER_PROMPTS = [
  "Compare 'despite' vs 'although' with bold examples and a short table",
  'Give me 5 Band 8 idioms for IELTS Speaking Part 2',
  'Explain when to use Present Perfect vs Past Simple in Task 1',
  'Upgrade this sentence: "Many people think cars are bad for the environment"',
];

function createMessageId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `msg-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function ChatPage() {
  const [messages, setMessages] = useLocalStorage<ChatMessageItem[]>(
    'ielts_chat_history',
    [],
  );
  const [draft, setDraft] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [chatError, setChatError] = useState<unknown>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);

  const endRef = useRef<HTMLDivElement | null>(null);
  const copiedTimerRef = useRef<number | null>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages.length, isSending]);

  useEffect(() => {
    if (!confirmClear) return;
    const t = window.setTimeout(() => setConfirmClear(false), 3000);
    return () => window.clearTimeout(t);
  }, [confirmClear]);

  useEffect(() => {
    return () => {
      if (copiedTimerRef.current !== null) {
        window.clearTimeout(copiedTimerRef.current);
      }
    };
  }, []);

  const handleSendText = async (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed || isSending) return;

    const userMessage: ChatMessageItem = {
      id: createMessageId(),
      role: 'user',
      content: trimmed,
      createdAt: new Date().toISOString(),
    };

    const nextHistory = [...messages, userMessage];
    setMessages(nextHistory);
    setDraft('');
    setChatError(null);
    setIsSending(true);

    try {
      const reply = await sendTutorChatMessage(
        nextHistory.map((item) => ({
          role: item.role,
          content: item.content,
        })),
      );
      const assistantMessage: ChatMessageItem = {
        id: createMessageId(),
        role: 'assistant',
        content: reply,
        createdAt: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, assistantMessage]);
    } catch (err) {
      setChatError(err);
    } finally {
      setIsSending(false);
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void handleSendText(draft);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      void handleSendText(draft);
    }
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      if (copiedTimerRef.current !== null) {
        window.clearTimeout(copiedTimerRef.current);
      }
      copiedTimerRef.current = window.setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  const handleClearChat = () => {
    if (!confirmClear) {
      setConfirmClear(true);
      return;
    }
    setMessages([]);
    setChatError(null);
    setConfirmClear(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0 space-y-1.5">
          <h1 className="font-serif text-[34px] font-normal tracking-[-0.02em] text-slate-900 sm:text-[40px]">
            AI Chat
          </h1>
          <p className="max-w-[60ch] text-[15px] leading-relaxed text-slate-600">
            Ask about grammar rules, collocations, idioms, or sentence upgrades with formatted explanations.
          </p>
        </div>

        {messages.length > 0 && (
          <Button
            variant={confirmClear ? 'danger' : 'secondary'}
            size="sm"
            onClick={handleClearChat}
            className="shrink-0"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            {confirmClear ? 'Confirm clear' : 'Clear chat'}
          </Button>
        )}
      </div>

      <Card className="flex flex-col overflow-hidden">
        <div className="min-h-[420px] max-h-[580px] flex-1 space-y-6 overflow-y-auto px-5 py-6 sm:px-7">
          {messages.length === 0 && !isSending ? (
            <div className="flex h-full min-h-[340px] flex-col items-center justify-center gap-6 text-center">
              <div className="space-y-1.5">
                <h2 className="font-serif text-[22px] font-normal text-slate-900">
                  Your IELTS study companion
                </h2>
                <p className="max-w-[46ch] text-sm leading-relaxed text-slate-600">
                  Ask in English or Russian. Responses include bold rules, highlights, phrase chips, example sentences, and comparison tables.
                </p>
              </div>

              <div className="grid w-full max-w-2xl grid-cols-1 gap-2 sm:grid-cols-2">
                {STARTER_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => void handleSendText(prompt)}
                    className="rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-left text-[13px] leading-snug text-slate-700 transition-colors duration-150 hover:border-slate-300 hover:bg-slate-100 hover:text-slate-900"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((message) =>
              message.role === 'user' ? (
                <div key={message.id} className="animate-reveal flex justify-end">
                  <div className="max-w-[85%] rounded-2xl border border-slate-200 bg-slate-100 px-4 py-2.5 text-[15px] leading-relaxed whitespace-pre-wrap text-slate-900 sm:max-w-[72%]">
                    {message.content}
                  </div>
                </div>
              ) : (
                <div key={message.id} className="animate-reveal space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[13px] font-medium text-slate-500">
                      IELTS Tutor
                    </span>
                    <button
                      type="button"
                      onClick={() => void handleCopy(message.id, message.content)}
                      className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[13px] text-slate-500 transition-colors duration-150 hover:bg-slate-100 hover:text-slate-900"
                    >
                      {copiedId === message.id ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                          Copy
                        </>
                      )}
                    </button>
                  </div>

                  <div className="rounded-2xl border border-slate-200/80 bg-slate-50/50 px-5 py-4">
                    <RichText content={message.content} />
                  </div>
                </div>
              ),
            )
          )}

          {isSending && (
            <div
              className="animate-reveal inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-[13px] text-slate-600"
              role="status"
              aria-label="IELTS Tutor is thinking"
            >
              <span className="inline-flex items-center gap-1" aria-hidden="true">
                <span
                  className="animate-typing-dot h-1.5 w-1.5 rounded-full bg-slate-500"
                  style={{ animationDelay: '0ms' }}
                />
                <span
                  className="animate-typing-dot h-1.5 w-1.5 rounded-full bg-slate-500"
                  style={{ animationDelay: '160ms' }}
                />
                <span
                  className="animate-typing-dot h-1.5 w-1.5 rounded-full bg-slate-500"
                  style={{ animationDelay: '320ms' }}
                />
              </span>
              Thinking
            </div>
          )}

          {chatError !== null && <AiErrorAlert error={chatError} />}

          <div ref={endRef} />
        </div>

        <form
          onSubmit={handleSubmit}
          className="border-t border-slate-200/80 bg-slate-50/40 p-4"
        >
          <div className="flex items-end gap-2.5">
            <textarea
              rows={2}
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask a grammar or vocabulary question..."
              aria-label="Message for IELTS AI tutor"
              className="flex-1 resize-none rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-[15px] leading-relaxed text-slate-900 placeholder:text-slate-400 transition-colors duration-150 focus:border-slate-300 focus:outline-none focus:ring-2 focus:ring-[var(--c-accent)]/15"
            />
            <Button
              type="submit"
              variant="primary"
              size="md"
              disabled={!draft.trim() || isSending}
              className="shrink-0"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
              Send
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
