import { useEffect, useState, type FormEvent } from 'react';
import { X } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { cn } from '../../lib/cn';
import type { SpeakingCard, SpeakingPart } from '../../types';

export interface CardModalProps {
  isOpen: boolean;
  defaultPart: SpeakingPart;
  onClose: () => void;
  onSave: (card: Omit<SpeakingCard, 'id'>) => void;
}

const PARTS: SpeakingPart[] = [1, 2, 3];

export function CardModal({
  isOpen,
  defaultPart,
  onClose,
  onSave,
}: CardModalProps) {
  const [part, setPart] = useState<SpeakingPart>(defaultPart);
  const [topic, setTopic] = useState('');
  const [questionsText, setQuestionsText] = useState('');

  useEffect(() => {
    if (isOpen) {
      setPart(defaultPart);
      setTopic('');
      setQuestionsText('');
    }
  }, [isOpen, defaultPart]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  const parsedQuestions = questionsText
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
  const canSave = topic.trim().length > 0 && parsedQuestions.length > 0;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!canSave) {
      return;
    }

    onSave({
      part,
      topic: topic.trim(),
      questions: parsedQuestions,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        onClick={onClose}
        className="animate-modal-backdrop fixed inset-0 bg-black/40 backdrop-blur-[1px]"
        aria-hidden="true"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-speaking-card-title"
        className="animate-modal-panel relative z-10 w-full max-w-lg rounded-2xl border border-slate-200 bg-white"
      >
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <h2
            id="add-speaking-card-title"
            className="text-lg font-semibold tracking-[-0.015em] text-slate-900"
          >
            Add speaking card
          </h2>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors duration-150 hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="space-y-4 px-6 py-5">
            <div className="space-y-1.5">
              <span className="block text-sm font-medium text-slate-700">
                Speaking part
              </span>
              <div
                role="radiogroup"
                aria-label="Speaking part"
                className="grid grid-cols-3 gap-0.5 rounded-full bg-slate-100 p-0.5"
              >
                {PARTS.map((value) => {
                  const isSelected = part === value;
                  return (
                    <button
                      key={value}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      onClick={() => setPart(value)}
                      className={cn(
                        'rounded-full py-1.5 text-[13px] font-medium transition-colors duration-150 ease-out',
                        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40',
                        isSelected
                          ? 'bg-white text-slate-900 border border-slate-200/80'
                          : 'text-slate-600 hover:text-slate-900',
                      )}
                    >
                      Part {value}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="speaking-card-topic"
                className="block text-sm font-medium text-slate-700"
              >
                Topic
              </label>
              <input
                id="speaking-card-topic"
                type="text"
                required
                value={topic}
                onChange={(event) => setTopic(event.target.value)}
                placeholder="e.g. Describe a book that changed your perspective"
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 transition-colors duration-150 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="speaking-card-questions"
                className="block text-sm font-medium text-slate-700"
              >
                {part === 2 ? 'Cue points' : 'Questions'}
              </label>
              <textarea
                id="speaking-card-questions"
                required
                rows={4}
                value={questionsText}
                onChange={(event) => setQuestionsText(event.target.value)}
                placeholder={
                  part === 2
                    ? 'What the book is about\nWhen and why you read it\nWhat you learned from it'
                    : 'Enter one question per line...'
                }
                className="w-full resize-y rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 transition-colors duration-150 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
              <p className="text-[13px] text-slate-500">
                Enter one question or cue point per line.
              </p>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 px-6 py-4">
            <Button variant="secondary" size="sm" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm" disabled={!canSave}>
              Save card
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
