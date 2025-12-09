export interface Expression {
  label: string;
  register: string;
  note?: string;
  audio?: string | null;
}

export interface Answer {
  author: string;
  content: string;
}

export interface Example {
  jp: string;
  zh?: string;
  romaji?: string;
}

export interface WordItem {
  id: string;
  term: string;
  romaji: string;
  meaning: string;
  level?: string;
  context?: string;
  lesson?: number;
  order?: number;
  course?: string;
  expressions: Expression[];
  answers: Answer[];
  examples?: Example[];
}

