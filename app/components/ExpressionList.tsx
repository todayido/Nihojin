"use client";

import { useEffect, useMemo, useState } from "react";
import { Volume2, Sparkles } from "lucide-react";
import type { Expression } from "../types";
import { Card } from "./ui/card";
import { Button } from "./ui/button";

type VoiceGender = "female" | "male";

interface ExpressionListProps {
  expressions: Expression[];
}

export function ExpressionList({ expressions }: ExpressionListProps) {
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [speaking, setSpeaking] = useState<{ idx: number; gender: VoiceGender } | null>(null);
  const canSpeak = typeof window !== "undefined" && "speechSynthesis" in window;

  useEffect(() => {
    if (!canSpeak) return;
    const loadVoices = () => {
      const jaVoices = window.speechSynthesis
        .getVoices()
        .filter((v) => v.lang?.toLowerCase().startsWith("ja"));
      setVoices(jaVoices);
    };
    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
    return () => {
      window.speechSynthesis.onvoiceschanged = null;
    };
  }, [canSpeak]);

  const femaleVoice = useMemo(
    () => pickVoice(voices, "female"),
    [voices]
  );
  const maleVoice = useMemo(
    () => pickVoice(voices, "male"),
    [voices]
  );

  const speak = (text: string, idx: number, gender: VoiceGender) => {
    if (!canSpeak || !text) return;
    const synth = window.speechSynthesis;
    synth.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "ja-JP";
    const targetVoice = gender === "female" ? femaleVoice : maleVoice;
    if (targetVoice) utterance.voice = targetVoice;
    setSpeaking({ idx, gender });
    const clear = () =>
      setSpeaking((prev) =>
        prev && prev.idx === idx && prev.gender === gender ? null : prev
      );
    utterance.onend = clear;
    utterance.onerror = clear;
    synth.speak(utterance);
  };

  return (
    <Card className="space-y-2">
      <div className="grid grid-cols-1 gap-2">
        {expressions.map((exp, idx) => (
          <div
            key={idx}
            className="flex items-start justify-between rounded-lg border border-primary/10 bg-white/80 px-3 py-2"
          >
            <div className="flex flex-col">
              <p className="font-semibold text-slate-800 leading-tight">
                {exp.label}
              </p>
              <p className="text-xs text-slate-500 leading-tight">
                {exp.note || exp.register}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button
                size="sm"
                variant="ghost"
                className="text-primary px-2"
                aria-label={`女声播放 ${exp.label}`}
                disabled={!femaleVoice}
                onClick={() => speak(exp.label, idx, "female")}
              >
                <Volume2
                  className={`h-4 w-4 ${
                    speaking?.idx === idx && speaking.gender === "female"
                      ? "animate-pulse text-primary"
                      : ""
                  }`}
                />
                <span className="text-xs">女声</span>
              </Button>
              <Button
                size="sm"
                variant="ghost"
                className="text-primary px-2"
                aria-label={`男声播放 ${exp.label}`}
                disabled={!maleVoice}
                onClick={() => speak(exp.label, idx, "male")}
              >
                <Volume2
                  className={`h-4 w-4 ${
                    speaking?.idx === idx && speaking.gender === "male"
                      ? "animate-pulse text-primary"
                      : ""
                  }`}
                />
                <span className="text-xs">男声</span>
              </Button>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}

function pickVoice(voices: SpeechSynthesisVoice[], gender: VoiceGender) {
  const byName = (needle: string) =>
    voices.find((v) => v.name.toLowerCase().includes(needle));
  // Common Japanese voice names in browsers
  const femalePreferred = ["kyoko", "female", "hikari", "mizuki", "nanami"];
  const malePreferred = ["otoya", "male", "takumi", "ichiro"];

  if (gender === "female") {
    for (const key of femalePreferred) {
      const hit = byName(key);
      if (hit) return hit;
    }
  } else {
    for (const key of malePreferred) {
      const hit = byName(key);
      if (hit) return hit;
    }
  }

  // Fallback: first ja voice
  return voices[0];
}

