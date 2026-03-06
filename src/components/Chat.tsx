"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { FiCamera, FiClock, FiSend, FiTrendingUp } from "react-icons/fi";
import { FaRegFrown, FaRegLaugh, FaRegMeh } from "react-icons/fa";
import ImageUploader from "./ImageUploader";
import MicButton from "./MicButton";

interface Message {
  id: string;
  type: "user" | "assistant";
  content: string;
  timestamp: Date;
  attachments?: string[];
  sentiment?: "positive" | "neutral" | "negative";
}

type LanguagePreference = "rw" | "en" | "both";

const quickChips = ["Indwara z'ibirayi", "Ifumbire y'ibigori", "Igihe cyo gutera", "Weather advice"];

export default function Chat() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      type: "assistant",
      content:
        "Muraho! Hitamo ururimi ushaka gukoresha: Ikinyarwanda, English, cyangwa byombi.\n\nHello! Choose your preferred language: Kinyarwanda, English, or both.",
      timestamp: new Date(),
      sentiment: "positive",
    },
  ]);
  const [input, setInput] = useState("");
  const [language, setLanguage] = useState<LanguagePreference>("both");
  const [loading, setLoading] = useState(false);
  const [typingIndicator, setTypingIndicator] = useState(false);
  const [image, setImage] = useState<string | null>(null);
  const [showImageUpload, setShowImageUpload] = useState(false);

  const inputRef = useRef<HTMLTextAreaElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, typingIndicator]);

  useEffect(() => {
    if (!inputRef.current) return;
    inputRef.current.style.height = "auto";
    inputRef.current.style.height = `${inputRef.current.scrollHeight}px`;
  }, [input]);

  const analyzeSentiment = (text: string): "positive" | "neutral" | "negative" => {
    const lower = text.toLowerCase();
    if (["thanks", "murakoze", "good", "neza", "great"].some((w) => lower.includes(w))) return "positive";
    if (["problem", "error", "indwara", "failed", "difficult"].some((w) => lower.includes(w))) return "negative";
    return "neutral";
  };

  const formatTime = (date: Date) => date.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });

  const getSentimentIcon = (sentiment?: "positive" | "neutral" | "negative") => {
    if (sentiment === "positive") return <FaRegLaugh className="text-green-500" />;
    if (sentiment === "negative") return <FaRegFrown className="text-red-500" />;
    return <FaRegMeh className="text-yellow-500" />;
  };

  const languagePlaceholder =
    language === "rw"
      ? "Andika ikibazo cyawe hano..."
      : language === "en"
        ? "Type your farming question..."
        : "Andika ikibazo cyawe / Type your farming question...";

  const sendMessage = async () => {
    if (!input.trim() && !image) return;

    const currentInput = input;
    const currentImage = image;

    const userMessage: Message = {
      id: Date.now().toString(),
      type: "user",
      content: currentInput || "[image]",
      timestamp: new Date(),
      attachments: currentImage ? [currentImage] : undefined,
      sentiment: analyzeSentiment(currentInput),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setImage(null);
    setLoading(true);
    setTypingIndicator(true);

    try {
      let reply = "";

      if (currentImage) {
        const res = await fetch("/api/image", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ imageBase64: currentImage, question: currentInput || undefined, language }),
        });
        const data = await res.json();
        reply = data.diagnosis || data.error || "Could not analyze image.";
      } else {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ message: currentInput, language }),
        });
        const data = await res.json();
        reply = data.reply || data.error || "No response received.";
      }

      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          type: "assistant",
          content: reply,
          timestamp: new Date(),
          sentiment: analyzeSentiment(reply),
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          type: "assistant",
          content:
            language === "rw"
              ? "Hari ikibazo cyabayeho. Ongera ugerageze."
              : language === "en"
                ? "Something went wrong. Please try again."
                : "Hari ikibazo cyabayeho. Ongera ugerageze.\n\nSomething went wrong. Please try again.",
          timestamp: new Date(),
          sentiment: "negative",
        },
      ]);
    } finally {
      setTypingIndicator(false);
      setLoading(false);
    }
  };

  const handleVoiceCapture = async (audioBase64: string) => {
    setLoading(true);
    setTypingIndicator(true);

    try {
      const res = await fetch("/api/voice", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ audioBase64, language }),
      });
      const data = await res.json();

      setMessages((prev) => [
        ...prev,
        {
          id: Date.now().toString(),
          type: "assistant",
          content: data.text || "Voice processed.",
          timestamp: new Date(),
          sentiment: "positive",
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now().toString(),
          type: "assistant",
          content: "Voice processing failed. Please type instead.",
          timestamp: new Date(),
          sentiment: "negative",
        },
      ]);
    } finally {
      setTypingIndicator(false);
      setLoading(false);
    }
  };

  return (
    <div className="relative flex h-[800px] flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-2xl">
      <div className="flex items-center justify-between bg-gradient-to-r from-green-600 to-green-700 p-4 text-white">
        <div>
          <h3 className="font-semibold">Nova AgriSense Assistant</h3>
          <p className="text-xs text-green-100">Online - Ready to help farmers</p>
        </div>
        <div className="flex gap-2">
          <button className="rounded-lg p-2 transition hover:bg-white/10"><FiTrendingUp /></button>
          <button className="rounded-lg p-2 transition hover:bg-white/10"><FiClock /></button>
        </div>
      </div>

      <div className="border-b border-gray-200 bg-gray-50 px-4 py-2">
        <div className="flex items-center gap-2 text-sm">
          <label htmlFor="language-select" className="font-medium text-gray-700">Language:</label>
          <select
            id="language-select"
            value={language}
            onChange={(e) => setLanguage(e.target.value as LanguagePreference)}
            className="rounded-md border border-gray-300 bg-white px-2 py-1 text-sm text-gray-700"
          >
            <option value="both">Kinyarwanda + English</option>
            <option value="rw">Kinyarwanda</option>
            <option value="en">English</option>
          </select>
        </div>
      </div>

      <div className="flex-1 space-y-4 overflow-y-auto p-4">
        <AnimatePresence>
          {messages.map((message) => (
            <motion.div
              key={message.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex ${message.type === "user" ? "justify-end" : "justify-start"}`}
            >
              <div className={`max-w-[80%] rounded-2xl p-3 text-sm ${message.type === "user" ? "rounded-br-none bg-blue-600 text-white" : "rounded-bl-none bg-gray-100 text-gray-800"}`}>
                {message.type === "assistant" && (
                  <div className="mb-1 flex items-center gap-1 text-xs">{getSentimentIcon(message.sentiment)}</div>
                )}
                <div className="whitespace-pre-wrap">{message.content}</div>
                {message.attachments?.[0] && (
                  <img src={message.attachments[0]} alt="attachment" className="mt-2 max-h-48 w-full rounded-lg object-cover" />
                )}
                <div className={`mt-1 text-xs ${message.type === "user" ? "text-blue-100" : "text-gray-500"}`}>{formatTime(message.timestamp)}</div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {typingIndicator && (
          <div className="inline-flex rounded-2xl rounded-bl-none bg-gray-100 p-3">
            <div className="flex gap-1">
              <span className="h-2 w-2 animate-bounce rounded-full bg-gray-500" />
              <span className="h-2 w-2 animate-bounce rounded-full bg-gray-500" style={{ animationDelay: "0.15s" }} />
              <span className="h-2 w-2 animate-bounce rounded-full bg-gray-500" style={{ animationDelay: "0.3s" }} />
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      <AnimatePresence>
        {showImageUpload && (
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 40 }}
            className="absolute bottom-24 left-4 right-4 z-10 rounded-xl border border-gray-200 bg-white p-4 shadow-2xl"
          >
            <ImageUploader
              onImageUploaded={(img) => {
                setImage(img);
                setShowImageUpload(false);
              }}
            />
            <button onClick={() => setShowImageUpload(false)} className="absolute right-2 top-2 text-gray-500">x</button>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="border-t border-gray-200 p-4">
        {image && (
          <div className="mb-2 inline-flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 p-2 text-xs text-green-700">
            <span>Image attached</span>
            <button onClick={() => setImage(null)} className="rounded bg-red-500 px-1.5 py-0.5 text-white">x</button>
          </div>
        )}

        <div className="rounded-2xl bg-gray-100 p-2">
          <textarea
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                void sendMessage();
              }
            }}
            placeholder={languagePlaceholder}
            rows={1}
            className="max-h-32 w-full resize-none bg-transparent px-2 py-1 text-sm outline-none"
          />

          <div className="flex items-center justify-between px-2 pb-1">
            <div className="flex gap-1">
              <button onClick={() => setShowImageUpload(true)} className="rounded-lg p-1.5 text-gray-600 transition hover:bg-gray-200">
                <FiCamera size={18} />
              </button>
              <MicButton onVoiceCapture={handleVoiceCapture} />
            </div>
            <button
              onClick={() => void sendMessage()}
              disabled={!input.trim() && !image}
              className={`rounded-lg p-1.5 transition ${!input.trim() && !image ? "cursor-not-allowed bg-gray-300 text-gray-500" : "bg-green-600 text-white hover:bg-green-700"}`}
            >
              <FiSend size={18} />
            </button>
          </div>
        </div>

        <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
          {quickChips.map((chip) => (
            <button
              key={chip}
              onClick={() => setInput(chip)}
              className="whitespace-nowrap rounded-full bg-gray-100 px-3 py-1.5 text-xs text-gray-700 transition hover:bg-gray-200"
            >
              {chip}
            </button>
          ))}
        </div>
      </div>

      <AnimatePresence>
        {loading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 flex items-center justify-center bg-black/5 backdrop-blur-[1px]"
          >
            <div className="rounded-2xl bg-white p-6 text-center shadow-2xl">
              <p className="font-medium text-gray-800">Nova is thinking...</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
