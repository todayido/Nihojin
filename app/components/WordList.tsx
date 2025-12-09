"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { InputHTMLAttributes } from "react";
import { Volume2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "./ui/button";
import type { WordItem } from "../types";

interface WordListProps {
  words: WordItem[];
  selectedId?: string;
  onSelect: (id: string) => void;
  filter?: string;
  onFilterChange?: (value: string) => void;
  course?: string;
  courseOptions?: { value: string; label: string }[];
  onCourseChange?: (value: string) => void;
  lesson?: number | string | "all";
  lessonOptions?: { value: number | string; label: string }[];
  onLessonChange?: (value: number | string | "all") => void;
}

export function WordList({
  words,
  selectedId,
  onSelect,
  filter = "",
  onFilterChange,
  course,
  courseOptions = [],
  onCourseChange,
  lesson,
  lessonOptions = [],
  onLessonChange
}: WordListProps) {
  const [canSpeak, setCanSpeak] = useState(false);
  const itemRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const listRef = useRef<HTMLDivElement | null>(null);

  const filtered = useMemo(() => {
    if (!filter) return words;
    const f = filter.toLowerCase();
    return words.filter(
      (w) =>
        w.term.includes(filter) ||
        w.romaji.toLowerCase().includes(f) ||
        w.meaning.toLowerCase().includes(f)
    );
  }, [filter, words]);

  useEffect(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      setCanSpeak(true);
    }
  }, []);

  const speak = (term: string) => {
    if (!canSpeak || !term) return;
    const utter = new SpeechSynthesisUtterance(term);
    utter.lang = "ja-JP";
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utter);
  };

  useEffect(() => {
    if (!selectedId) return;
    const el = itemRefs.current[selectedId];
    const container = listRef.current;
    if (el && container) {
      const offset =
        el.offsetTop - container.clientHeight / 2 + el.clientHeight / 2;
      container.scrollTo({
        top: Math.max(0, offset),
        behavior: "smooth"
      });
    }
  }, [selectedId, filtered]);

  return (
    <div className="flex flex-col gap-4">
      <SearchInput
        value={filter}
        onChange={(e) => onFilterChange?.(e.target.value)}
      />
      <CourseSelect
        course={course}
        courseOptions={courseOptions}
        onCourseChange={onCourseChange}
      />
      <LessonSelect
        lesson={lesson}
        lessonOptions={lessonOptions}
        onLessonChange={onLessonChange}
      />
      <div
        ref={listRef}
        className="flex flex-col gap-2 max-h-[70vh] overflow-y-auto pr-1"
      >
        {filtered.map((word) => (
          <Button
            key={word.id}
            variant={word.id === selectedId ? "default" : "outline"}
            className={cn(
              "w-full px-3 py-3 min-h-[72px]",
              "hover:translate-x-0.5 transition-transform",
              "flex items-center justify-between gap-2"
            )}
            onClick={() => onSelect(word.id)}
            ref={(el) => {
              itemRefs.current[word.id] = el;
            }}
          >
            <div className="flex flex-col gap-0.5 overflow-hidden text-left">
              <p className="font-semibold text-base leading-tight">
                {word.term}
                <span className="ml-2 text-xs text-slate-500">{word.romaji}</span>
              </p>
              <p className="text-xs text-slate-600 leading-tight break-words">
                {word.meaning}
              </p>
            </div>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              className="px-2 text-primary shrink-0"
              disabled={!canSpeak}
              onClick={(e) => {
                e.stopPropagation();
                onSelect(word.id);
                speak(word.term);
              }}
              aria-label={`播放 ${word.term}`}
            >
              <Volume2 className="h-4 w-4" />
            </Button>
          </Button>
        ))}
      </div>
    </div>
  );
}

function CourseSelect({
  course,
  courseOptions,
  onCourseChange
}: {
  course?: string;
  courseOptions: { value: string; label: string }[];
  onCourseChange?: (value: string) => void;
}) {
  if (!courseOptions.length) return null;
  return (
    <div className="flex flex-col gap-1 text-sm">
      <p className="text-slate-600 text-xs">选择课程</p>
      <select
        className="w-full rounded-lg border border-primary/30 bg-white px-4 py-2 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
        value={course ?? ""}
        onChange={(e) => onCourseChange?.(e.target.value)}
      >
        {courseOptions.map((c) => (
          <option key={c.value} value={c.value}>
            {c.label}
          </option>
        ))}
      </select>
    </div>
  );
}

function SearchInput(props: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      placeholder="搜索词或罗马音..."
      className={cn(
        "w-full rounded-lg border border-primary/20 bg-white px-4 py-2",
        "text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
      )}
    />
  );
}

function LessonSelect({
  lesson,
  lessonOptions,
  onLessonChange
}: {
  lesson?: number | string | "all";
  lessonOptions: { value: number | string; label: string }[];
  onLessonChange?: (value: number | string | "all") => void;
}) {
  if (!lessonOptions.length) return null;
  const fallbackValue = lessonOptions[0]?.value ?? "";
  return (
    <div className="flex flex-col gap-1 text-sm">
      <p className="text-slate-600 text-xs">选择课次</p>
      <select
        className="w-full rounded-lg border border-primary/30 bg-white px-4 py-2 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
        value={lesson ?? fallbackValue}
        onChange={(e) => {
          const val = e.target.value;
          const parsed =
            isNaN(Number(val))
              ? val
              : Number(val);
          onLessonChange?.(parsed);
        }}
      >
        {lessonOptions.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
}

