"use client";

import { useEffect, useState } from "react";
import { Volume2, BookmarkCheck } from "lucide-react";
import { Badge } from "./ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import type { WordItem } from "../types";

interface WordCardProps {
  word: WordItem;
}

export function WordCard({ word }: WordCardProps) {
  const [canSpeak, setCanSpeak] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      setCanSpeak(true);
    }
  }, []);

  const speak = () => {
    if (!canSpeak || !word.term) return;
    const utter = new SpeechSynthesisUtterance(word.term);
    utter.lang = "ja-JP";
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utter);
  };

  return (
    <Card className="space-y-4">
      <CardHeader>
        <div className="flex flex-wrap items-center gap-3">
          <CardTitle className="text-2xl md:text-3xl text-slate-900">
            {word.term}
          </CardTitle>
          <Badge tone="info" className="text-sm">
            {word.romaji}
          </Badge>
          {word.level && <Badge tone="muted">{word.level}</Badge>}
        </div>
        {word.context && (
          <p className="text-slate-600 text-sm md:text-base">{word.context}</p>
        )}
        <p className="text-primary font-semibold">{word.meaning}</p>
      </CardHeader>
      <CardContent className="flex flex-wrap gap-3">
        <Button
          variant="ghost"
          size="sm"
          className="gap-2 text-primary"
          aria-label="播放发音"
          disabled={!canSpeak}
          onClick={speak}
        >
          <Volume2 className="h-4 w-4" />
        </Button>
        <Button variant="ghost" size="sm" className="gap-2">
          <BookmarkCheck className="h-4 w-4" />
          收藏单词
        </Button>
      </CardContent>
    </Card>
  );
}

