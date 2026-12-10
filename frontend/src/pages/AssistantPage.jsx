import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AlertTriangle, Bot, Send, Sparkles, User } from 'lucide-react';
import api, { getErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const STARTER_PROMPTS = [
  'What is the difference between Mechanical and Electrical Engineering?',
  'What can I do after studying Commerce?',
  'What careers involve Biology apart from becoming a doctor?',
  'What skills are needed to become a Journalist?',
  'What is the difference between Research and Engineering?',
];

export default function AssistantPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [searchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') || '';

  const [aiConfigured, setAiConfigured] = useState(true);
  const [input, setInput] = useState(initialQuery);
  const [sending, setSending] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: `Hi ${user?.name?.split(' ')[0] || 'there'}! I'm Compass AI. Ask me anything about careers, school subjects, skills, or how different fields compare. Remember, I'm here to help you explore possibilities—always verify official admission rules and talk things over with parents, teachers, or counselors.`,
    },
  ]);

  const bottomRef = useRef(null);

  useEffect(() => {
    api
      .get('/ai/status')
      .then(({ data }) => setAiConfigured(Boolean(data.configured)))
      .catch(() => {});
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sending]);

  const sendMessage = async (textToSend) => {
    const trimmed = (textToSend ?? input).trim();
    if (!trimmed || sending) return;

    const userMessage = { role: 'user', content: trimmed };
    const nextHistory = [...messages, userMessage];
    setMessages(nextHistory);
    setInput('');
    setSending(true);

    try {
      const { data } = await api.post('/ai/chat', {
        message: trimmed,
        history: messages.slice(-8),
      });

      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: data.reply,
          status: data.status,
        },
      ]);
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: 'Sorry, I ran into a connection issue. Please try asking again.',
          status: 'error',
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage();
  };

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-8 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-purple-700">
            <Sparkles className="h-4 w-4" />
            <span>Powered by Google Gemini + Career Catalog</span>
          </div>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-slate-900">
            AI Career Assistant
          </h1>
        </div>
        <span className="rounded-full bg-brand-50 border border-brand-200 px-3 py-1 text-xs font-semibold text-brand-800 self-start">
          Class {user?.classLevel} Context Active
        </span>
      </div>

      {!aiConfigured && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 flex items-start gap-3 text-sm text-amber-900">
          <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold">Gemini API Key Not Configured</p>
            <p className="text-xs text-amber-800 mt-0.5">
              Set <code className="font-mono bg-amber-100 px-1 rounded">GEMINI_API_KEY</code> in{' '}
              <code className="font-mono bg-amber-100 px-1 rounded">backend/.env</code> and restart
              the server to enable live AI replies.
            </p>
          </div>
        </div>
      )}

      {/* Starter Prompt Chips */}
      <div className="space-y-2">
        <p className="text-xs font-semibold text-slate-500">Try asking:</p>
        <div className="flex flex-wrap gap-2">
          {STARTER_PROMPTS.map((prompt) => (
            <button
              key={prompt}
              type="button"
              disabled={sending}
              onClick={() => sendMessage(prompt)}
              className="rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-700 hover:border-brand-300 hover:bg-brand-50/60 hover:text-brand-800 transition text-left"
            >
              {prompt}
            </button>
          ))}
        </div>
      </div>

      {/* Chat Container */}
      <div className="card-surface flex flex-col h-[520px] overflow-hidden">
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {messages.map((msg, idx) => {
            const isUser = msg.role === 'user';
            return (
              <div
                key={idx}
                className={`flex items-start gap-3 ${isUser ? 'flex-row-reverse' : ''}`}
              >
                <div
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
                    isUser
                      ? 'bg-brand-700 text-white'
                      : 'bg-purple-100 text-purple-700'
                  }`}
                >
                  {isUser ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
                </div>
                <div
                  className={`max-w-[82%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-line ${
                    isUser
                      ? 'bg-brand-700 text-white rounded-tr-sm'
                      : 'bg-slate-100 text-slate-800 rounded-tl-sm'
                  }`}
                >
                  {msg.content}
                </div>
              </div>
            );
          })}

          {sending && (
            <div className="flex items-start gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-purple-100 text-purple-700">
                <Bot className="h-4 w-4" />
              </div>
              <div className="rounded-2xl rounded-tl-sm bg-slate-100 px-4 py-3 text-sm text-slate-500">
                Thinking...
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        <form
          onSubmit={handleSubmit}
          className="border-t border-slate-200 bg-white p-3.5 flex items-center gap-2.5"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about careers, subjects, or skills..."
            className="input-field flex-1"
            disabled={sending}
          />
          <button
            type="submit"
            disabled={sending || !input.trim()}
            className="btn-primary px-4 py-2.5 shrink-0"
            aria-label="Send message"
          >
            <Send className="h-4 w-4" />
            <span className="hidden sm:inline">Send</span>
          </button>
        </form>
      </div>

      <p className="text-center text-xs text-slate-500">
        Compass AI provides educational guidance—it does not predict your future or replace school
        counselors and official admission portals.
      </p>
    </div>
  );
}
