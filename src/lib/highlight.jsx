// src/lib/highlight.jsx
// Marks the words the CV confirmed, the way a recruiter would with a highlighter.
import React from 'react';
import { tokenize } from '../chat/agent.js';

const WORD = /[A-Za-zÀ-ÖØ-öø-ÿ0-9+#](?:[A-Za-zÀ-ÖØ-öø-ÿ0-9+#.\-/]*[A-Za-zÀ-ÖØ-öø-ÿ0-9+#])?/g;

// Splits text into plain and marked segments, joining neighbouring marked words into one mark.
const segment = (text, strong, soft) => {
  const segments = [];
  const push = (value, kind) => {
    const last = segments[segments.length - 1];
    if (last && last.kind === kind) last.value += value;
    else segments.push({ value, kind });
  };

  let cursor = 0;
  for (const match of text.matchAll(WORD)) {
    const word = match[0];
    const start = match.index;
    const tokens = tokenize(word);
    const kind = tokens.some((token) => strong.has(token)) ? 'strong' : tokens.some((token) => soft.has(token)) ? 'near' : 'plain';
    const gap = text.slice(cursor, start);
    if (gap) {
      const previous = segments[segments.length - 1];
      // A plain space between two marks of the same kind stays inside the mark.
      push(gap, previous && previous.kind === kind && /^\s+$/.test(gap) ? kind : 'plain');
    }
    push(word, kind);
    cursor = start + word.length;
  }
  if (cursor < text.length) push(text.slice(cursor), 'plain');
  return segments;
};

export function Highlighted({ text, stems = [], near = [] }) {
  const strong = new Set(stems);
  const soft = new Set(near);
  if (!text || (strong.size === 0 && soft.size === 0)) return text ?? null;

  return segment(text, strong, soft).map((part, index) => {
    if (part.kind === 'strong') return <mark key={index}>{part.value}</mark>;
    if (part.kind === 'near') return <mark key={index} className="mark-near">{part.value}</mark>;
    return <React.Fragment key={index}>{part.value}</React.Fragment>;
  });
}
