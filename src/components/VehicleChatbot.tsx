import React, { useEffect, useRef, useState } from 'react';
import { Bot, MessageCircle, Send, Sparkles, X } from 'lucide-react';
import { featuredCars, isFeaturedCar } from '../data/featuredCars';
import { inventoryApi } from '../services/inventoryApi';
import type { Car } from '../types/inventory';

type ChatMessage = {
  id: string;
  role: 'user' | 'assistant';
  content: string;
};

const quickQuestions = [
  'Which Ford is good for a family?',
  'Show me electric options',
  'I need a truck for work',
];

const VehicleChatbot: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [draft, setDraft] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [vehicles, setVehicles] = useState<Car[]>(featuredCars);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content: 'Hi! I can help you find a Ford for your needs, compare models, or answer questions about features and specs. What are you looking for?',
    },
  ]);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let active = true;
    inventoryApi.getCars()
      .then((cars) => {
        if (active) setVehicles(cars.length > 0 ? cars : featuredCars);
      })
      .catch(() => {
        if (active) setVehicles(featuredCars);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (isOpen) messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [isOpen, isSending, messages]);

  useEffect(() => {
    if (isOpen) inputRef.current?.focus();
  }, [isOpen]);

  const sendMessage = async (content: string) => {
    const text = content.trim();
    if (!text || isSending) return;

    const conversationHistory = messages
      .filter((message) => message.id !== 'welcome')
      .slice(-10)
      .map((message) => ({
        role: message.role === 'assistant' ? 'model' : 'user',
        text: message.content,
      }));
    setMessages((current) => [...current, { id: `user-${Date.now()}`, role: 'user', content: text }]);
    setDraft('');
    setIsSending(true);

    try {
      const catalog = vehicles.slice(0, 30).map((car) => ({
        name: car.name,
        model: car.model,
        year: car.year,
        price: car.price,
        offerPrice: car.offerPrice,
        description: car.description.slice(0, 400),
        stock: car.stock,
        status: car.status,
        isSample: isFeaturedCar(car),
      }));
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text, history: conversationHistory, vehicles: catalog }),
      });
      const result = await response.json() as { reply?: unknown; error?: unknown };
      if (!response.ok) {
        throw new Error(typeof result.error === 'string' ? result.error : 'The assistant could not answer right now. Please try again.');
      }
      const reply = result.reply;
      if (typeof reply !== 'string' || !reply.trim()) {
        throw new Error('The assistant returned an empty answer. Please try asking another way.');
      }

      setMessages((current) => [...current, {
        id: `assistant-${Date.now()}`,
        role: 'assistant',
        content: reply,
      }]);
    } catch (requestError) {
      setMessages((current) => [...current, {
        id: `assistant-error-${Date.now()}`,
        role: 'assistant',
        content: requestError instanceof Error ? requestError.message : 'The assistant could not answer right now. Please try again.',
      }]);
    } finally {
      setIsSending(false);
    }
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    void sendMessage(draft);
  };

  return (
    <>
      {isOpen && (
        <section
          role="dialog"
          aria-label="Ford vehicle assistant"
          className="fixed bottom-24 right-4 z-[80] flex h-[min(620px,calc(100vh-8rem))] w-[calc(100vw-2rem)] max-w-[390px] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-white/10 dark:bg-slate-900 sm:right-6"
        >
          <header className="flex items-center justify-between bg-slate-950 px-4 py-4 text-white">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-500/20 text-blue-300">
                <Bot className="h-5 w-5" />
              </span>
              <div>
                <h2 className="font-semibold">Ford Assistant</h2>
                <p className="text-xs text-slate-300">Vehicle advice, powered by Gemini</p>
              </div>
            </div>
            <button type="button" onClick={() => setIsOpen(false)} aria-label="Close chat" className="rounded-full p-2 text-slate-300 transition hover:bg-white/10 hover:text-white">
              <X className="h-5 w-5" />
            </button>
          </header>

          <div className="min-h-0 flex-1 space-y-4 overflow-y-auto bg-slate-50 p-4 dark:bg-slate-950" aria-live="polite">
            {messages.map((message) => (
              <div key={message.id} className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <p className={`max-w-[88%] whitespace-pre-wrap break-words rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                  message.role === 'user'
                    ? 'rounded-br-md bg-blue-600 text-white'
                    : 'rounded-bl-md border border-slate-200 bg-white text-slate-800 dark:border-white/10 dark:bg-slate-900 dark:text-slate-100'
                }`}>
                  {message.content}
                </p>
              </div>
            ))}

            {messages.length === 1 && (
              <div className="flex flex-wrap gap-2">
                {quickQuestions.map((question) => (
                  <button
                    key={question}
                    type="button"
                    onClick={() => void sendMessage(question)}
                    disabled={isSending}
                    className="rounded-full border border-blue-200 bg-white px-3 py-2 text-left text-xs text-blue-800 transition hover:bg-blue-50 disabled:opacity-50 dark:border-blue-900 dark:bg-slate-900 dark:text-blue-200 dark:hover:bg-slate-800"
                  >
                    {question}
                  </button>
                ))}
              </div>
            )}

            {isSending && (
              <div className="flex justify-start">
                <p className="flex items-center gap-2 rounded-2xl rounded-bl-md border border-slate-200 bg-white px-4 py-3 text-sm text-slate-500 dark:border-white/10 dark:bg-slate-900 dark:text-slate-300">
                  <Sparkles className="h-4 w-4 text-blue-500" /> Thinking…
                </p>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <form onSubmit={handleSubmit} className="border-t border-slate-200 bg-white p-3 dark:border-white/10 dark:bg-slate-900">
            <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 p-1.5 focus-within:border-blue-400 dark:border-white/10 dark:bg-slate-950">
              <input
                ref={inputRef}
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                maxLength={1000}
                placeholder="Ask about Ford vehicles..."
                aria-label="Your message"
                className="min-w-0 flex-1 bg-transparent px-3 py-2 text-sm text-slate-900 outline-none placeholder:text-slate-400 dark:text-white"
              />
              <button
                type="submit"
                disabled={!draft.trim() || isSending}
                aria-label="Send message"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-600 text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Send className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-2 text-center text-[10px] text-slate-400">Messages are sent to Gemini. Don't share sensitive info; confirm specs and availability with a Ford dealer.</p>
          </form>
        </section>
      )}

      <button
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        aria-label={isOpen ? 'Close Ford assistant' : 'Open Ford assistant'}
        aria-expanded={isOpen}
        className="fixed bottom-6 right-4 z-[80] flex h-14 w-14 items-center justify-center rounded-full bg-blue-600 text-white shadow-xl transition hover:scale-105 hover:bg-blue-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400 sm:right-6"
      >
        {isOpen ? <X className="h-6 w-6" /> : <MessageCircle className="h-6 w-6" />}
      </button>
    </>
  );
};

export default VehicleChatbot;
