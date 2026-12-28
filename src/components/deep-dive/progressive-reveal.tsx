"use client";

import { useState, useTransition } from "react";
import { Eye, Lightbulb } from "lucide-react";
import { Button } from "@/components/ui";
import { markDeepDiveRevealed } from "@/app/deep-dive-actions";
import { CodeBlock, Prose } from "./prose";
import type { CodeBlock as CodeBlockType } from "@/data/deep-dive/types";

/**
 * Hint, then answer, each only when asked for.
 *
 * The staging is the point: reading the answer before trying to structure one
 * yourself is the fastest way to feel prepared without being prepared.
 */
export function ProgressiveReveal({
  contentId,
  hint,
  interviewAnswer,
  detailedExplanation,
  code,
  alreadyRevealed,
  answerIsOurs,
}: {
  contentId: string;
  hint?: string | null;
  interviewAnswer?: string | null;
  detailedExplanation?: string | null;
  code: CodeBlockType[];
  alreadyRevealed: boolean;
  /** True when no source supplied an official answer, so ours must be labelled. */
  answerIsOurs: boolean;
}) {
  const [showHint, setShowHint] = useState(false);
  const [showAnswer, setShowAnswer] = useState(alreadyRevealed);
  const [, startTransition] = useTransition();
  const hasAnswer = Boolean(interviewAnswer || detailedExplanation);

  function toggleAnswer() {
    if (!showAnswer) {
      // Not worth holding up the answer for.
      startTransition(() => {
        void markDeepDiveRevealed(contentId);
      });
    }
    setShowAnswer(!showAnswer);
  }

  return (
    <div className="space-y-4">
      {!showAnswer && (
        <p className="text-sm text-muted-foreground">
          Answer it out loud first, then compare.
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        {hint && (
          <Button size="sm" variant="outline" aria-expanded={showHint} onClick={() => setShowHint(!showHint)}>
            <Lightbulb className="size-4" />
            {showHint ? "Hide hint" : "Hint"}
          </Button>
        )}
        {hasAnswer && (
          <Button
            size="sm"
            variant={showAnswer ? "outline" : "default"}
            aria-expanded={showAnswer}
            onClick={toggleAnswer}
          >
            <Eye className="size-4" />
            {showAnswer ? "Hide answer" : "Show answer"}
          </Button>
        )}
      </div>

      {showHint && (
        <p className="animate-fade-in rounded-md border border-medium/30 bg-medium/10 p-3 text-sm leading-relaxed">
          {hint}
        </p>
      )}

      {showAnswer && (
        <div className="animate-fade-in space-y-6 border-t border-border pt-5">
          {interviewAnswer && (
            <section>
              <h2 className="text-lg font-semibold tracking-tight">What to say</h2>
              <p className="mt-2 whitespace-pre-wrap text-[15px] leading-7">{interviewAnswer}</p>
              {answerIsOurs && (
                <p className="mt-2 text-xs text-muted-foreground">
                  This answer is ours, not an official one from the source.
                </p>
              )}
            </section>
          )}
          {code.map((c, i) => (
            <CodeBlock key={i} lang={c.lang} label={c.label} code={c.code} />
          ))}
          {detailedExplanation && (
            <section>
              <h2 className="text-lg font-semibold tracking-tight">Why</h2>
              <Prose className="mt-2 text-[15px] leading-7">{detailedExplanation}</Prose>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
