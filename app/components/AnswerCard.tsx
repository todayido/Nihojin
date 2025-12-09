"use client";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { MessageCircle } from "lucide-react";
import type { Answer } from "../types";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";

interface AnswerCardProps {
  answers: Answer[];
}

export function AnswerCard({ answers }: AnswerCardProps) {
  const items =
    answers.length > 0
      ? answers
      : [
          {
            author: "提示",
            content:
              "暂未提供释义，可根据上方简明释义理解。示例：这里可以写日语解释、用法提示或中日双语例句。"
          }
        ];

  return (
    <Card className="space-y-3">
      <CardHeader className="flex flex-row items-center gap-2">
        <MessageCircle className="h-5 w-5 text-primary" />
        <CardTitle>释义</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {items.map((ans, idx) => (
          <div
            key={idx}
            className="rounded-lg border border-slate-200 bg-white/90 p-3"
          >
            <p className="text-sm font-semibold text-slate-800 mb-1">
              {ans.author}
            </p>
            <div className="answer-markdown text-sm">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {ans.content}
              </ReactMarkdown>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

