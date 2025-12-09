"use client";

import { BookOpen } from "lucide-react";
import type { Example } from "../types";
import { Card } from "./ui/card";

interface ExampleListProps {
  examples?: Example[];
}

export function ExampleList({ examples }: ExampleListProps) {
  const items =
    examples && examples.length > 0
      ? examples
      : [
          {
            jp: "例：ここに例句を入れてください。",
            zh: "示例：这里可以放例句与翻译。"
          }
        ];

  return (
    <Card className="space-y-3">
      <div className="flex items-center gap-2">
        <BookOpen className="h-5 w-5 text-primary" />
        <p className="font-semibold text-slate-800">例句</p>
      </div>
      <div className="space-y-2">
        {items.map((ex, idx) => (
          <div
            key={idx}
            className="rounded-lg border border-slate-200 bg-white/90 p-3"
          >
            <p className="font-semibold text-slate-900">{ex.jp}</p>
            {ex.romaji && (
              <p className="text-xs text-slate-500 mt-0.5">{ex.romaji}</p>
            )}
            {ex.zh && (
              <p className="text-sm text-slate-700 mt-1 leading-tight">
                {ex.zh}
              </p>
            )}
          </div>
        ))}
      </div>
    </Card>
  );
}

