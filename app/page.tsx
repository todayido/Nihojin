"use client";

import { useEffect, useMemo, useState } from "react";
import wordsData from "@/data/words.json";
import type { WordItem } from "./types";
import { WordList } from "./components/WordList";
import { WordCard } from "./components/WordCard";
import { AnswerCard } from "./components/AnswerCard";
import { ExampleList } from "./components/ExampleList";
import { Button } from "./components/ui/button";
import { Separator } from "./components/ui/separator";
import { useRef } from "react";

const fallbackWords: WordItem[] = wordsData as WordItem[];

export default function HomePage() {
  const [words, setWords] = useState<WordItem[]>(fallbackWords);
  const [selectedId, setSelectedId] = useState(fallbackWords[0]?.id);
  const [filter, setFilter] = useState("");
  const [course, setCourse] = useState<string>("shinnihon-1");
  const [lesson, setLesson] = useState<number | string | "all">(1);
  const canSpeakRef = useRef<boolean | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch("/api/lessons");
        if (!res.ok) return;
        const data = await res.json();
        const lessons = data.lessons as { lesson: number; words: WordItem[] }[];
        const merged = lessons.flatMap((l) => l.words);
        if (merged.length) {
          setWords(merged);
          setLesson(lessons[0]?.lesson ?? "all");
          setSelectedId(merged[0].id);
        }
      } catch (e) {
        console.warn("fallback to local words", e);
      }
    };
    load();
  }, []);

  useEffect(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      canSpeakRef.current = true;
    } else {
      canSpeakRef.current = false;
    }
  }, []);

  const courseOptions = [
    { value: "shinnihon-1", label: "新标日初级第一册" },
    { value: "shinnihon-2", label: "新标日初级第二册" },
    { value: "cet4", label: "英语四级" },
    { value: "cet6", label: "英语六级" }
  ];

  const lessonOptions = useMemo(() => {
    if (course === "shinnihon-1") {
      return Array.from({ length: 24 }, (_, i) => ({
        value: i + 1,
        label: `第 ${i + 1} 课`
      }));
    }
    if (course === "shinnihon-2") {
      return Array.from({ length: 24 }, (_, i) => ({
        value: 25 + i,
        label: `第 ${25 + i} 课`
      }));
    }
    const freqOpts = [
      { value: "freq", label: "高频词汇" },
      { value: "shuffle", label: "乱序词汇" },
      { value: "alpha", label: "按字母表顺序" }
    ];
    return freqOpts;
  }, [course]);

  useEffect(() => {
    if (lessonOptions.length) {
      setLesson(lessonOptions[0].value);
    }
  }, [course, lessonOptions]);

  const filteredWords = useMemo(() => {
    const byCourse =
      course === "all" || !course
        ? words
        : words.filter((w) => w.course === course);

    const base =
      lesson === undefined || lesson === null
        ? byCourse
        : typeof lesson === "number"
        ? byCourse.filter((w) => w.lesson === lesson)
        : byCourse;
    if (!filter) return base;
    const f = filter.toLowerCase();
    return base.filter(
      (w) =>
        w.term.includes(filter) ||
        w.romaji.toLowerCase().includes(f) ||
        w.meaning.toLowerCase().includes(f)
    );
  }, [filter, lesson, words]);

  useEffect(() => {
    if (!filteredWords.length) return;
    if (!filteredWords.find((w) => w.id === selectedId)) {
      setSelectedId(filteredWords[0].id);
    }
  }, [filteredWords, selectedId]);

  const activeWord = useMemo(
    () => filteredWords.find((w) => w.id === selectedId) ?? filteredWords[0],
    [filteredWords, selectedId]
  );

  const currentIndex = useMemo(
    () => filteredWords.findIndex((w) => w.id === activeWord?.id),
    [activeWord?.id, filteredWords]
  );

  const goPrev = () => {
    if (currentIndex > 0) setSelectedId(filteredWords[currentIndex - 1].id);
  };
  const goNext = () => {
    if (currentIndex < filteredWords.length - 1)
      setSelectedId(filteredWords[currentIndex + 1].id);
  };

  useEffect(() => {
    if (!activeWord) return;
    if (!canSpeakRef.current) return;
    const utter = new SpeechSynthesisUtterance(activeWord.term);
    utter.lang = "ja-JP";
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utter);
  }, [activeWord]);

  return (
    <main className="min-h-screen bg-gradient-to-br from-soft via-white to-soft/60 px-4 py-6 md:px-10">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">
        <header className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-col gap-2 md:flex-row md:items-center md:gap-4">
            <h1 className="text-3xl font-bold text-slate-900">
              日语单词多表达学习站
            </h1>
          </div>
          <div className="flex gap-2">
            <Button variant="outline">反馈想要的功能</Button>
          </div>
        </header>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[320px_1fr]">
          <section className="glass fade-border rounded-2xl p-4 min-h-[78vh]">
            <WordList
              words={filteredWords}
              selectedId={activeWord?.id}
              onSelect={setSelectedId}
              filter={filter}
              onFilterChange={setFilter}
              course={course}
              courseOptions={courseOptions}
              onCourseChange={(v) => {
                setCourse(v);
                setLesson("all");
              }}
              lesson={lesson}
              lessonOptions={lessonOptions}
              onLessonChange={setLesson}
            />
          </section>

          <section className="flex flex-col gap-4">
            {activeWord && (
              <>
                <div className="flex items-center justify-between gap-3">
                  <WordCard word={activeWord} />
                  <div className="hidden lg:flex flex-col gap-2 min-w-[140px]">
                    <Button
                      variant="outline"
                      onClick={goPrev}
                      disabled={currentIndex <= 0}
                    >
                      上一个
                    </Button>
                    <Button
                      variant="outline"
                      onClick={goNext}
                      disabled={currentIndex === filteredWords.length - 1}
                    >
                      下一个
                    </Button>
                  </div>
                </div>
                <div className="flex lg:hidden gap-2">
                  <Button
                    className="flex-1"
                    variant="outline"
                    onClick={goPrev}
                    disabled={currentIndex <= 0}
                  >
                    上一个
                  </Button>
                  <Button
                    className="flex-1"
                    variant="outline"
                    onClick={goNext}
                    disabled={currentIndex === filteredWords.length - 1}
                  >
                    下一个
                  </Button>
                </div>
                <div className="flex flex-col gap-4">
                  <AnswerCard answers={activeWord.answers} />
                  <ExampleList examples={activeWord.examples} />
                </div>
                <Separator />
                <div className="flex flex-wrap gap-3">
                  <Button className="gap-2">添加新表达</Button>
                  <Button variant="outline" className="gap-2">
                    我来纠错
                  </Button>
                </div>
              </>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}

