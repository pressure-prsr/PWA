import { useState } from 'react';
import { ArrowDown, ArrowUp } from 'lucide-react';
import { Badge, Button, Card, Input } from '@/components/ui';
import { QuestionPublic } from '@/types/quiz';

interface QuestionRendererProps {
  question: QuestionPublic;
  value: unknown;
  onChange: (value: unknown) => void;
}

export function QuestionRenderer({ question, value, onChange }: QuestionRendererProps) {
  const [flipped, setFlipped] = useState(false);
  const data = question.question_data ?? {};

  return (
    <Card className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Badge variant="primary">{question.question_type.replace(/_/g, ' ')}</Badge>
        <span className="text-xs font-medium text-muted">{question.points} poin</span>
      </div>

      <h2 className="text-lg font-semibold text-foreground">{question.question_text}</h2>

      {question.question_type === 'listening' && data.audio_url && (
        <audio controls src={data.audio_url} className="w-full" />
      )}

      {(question.question_type === 'multiple_choice' ||
        question.question_type === 'listening' ||
        question.question_type === 'image_selection') && (
        <div className="grid gap-2.5 sm:grid-cols-2">
          {(data.options ?? []).map((opt) => {
            const selected = value === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => onChange(opt.id)}
                className={`flex flex-col items-start gap-2 rounded-xl border p-3.5 text-left text-sm transition-colors ${
                  selected
                    ? 'border-primary bg-primary/10 text-foreground font-medium'
                    : 'border-border bg-surface text-foreground hover:border-primary/50'
                }`}
              >
                {opt.image_url && (
                  <img
                    src={opt.image_url}
                    alt={opt.label}
                    className="h-28 w-full rounded-lg object-cover"
                  />
                )}
                <span>{opt.label}</span>
              </button>
            );
          })}
        </div>
      )}

      {question.question_type === 'true_false' && (
        <div className="grid grid-cols-2 gap-3">
          {[
            { label: 'Benar', val: true },
            { label: 'Salah', val: false },
          ].map((item) => (
            <Button
              key={item.label}
              variant={value === item.val ? 'primary' : 'secondary'}
              onClick={() => onChange(item.val)}
            >
              {item.label}
            </Button>
          ))}
        </div>
      )}

      {(question.question_type === 'short_answer' || question.question_type === 'fill_in_blank') && (
        <Input
          aria-label="Jawaban Anda"
          placeholder="Ketik jawaban singkat..."
          value={typeof value === 'string' ? value : ''}
          onChange={(e) => onChange(e.target.value)}
        />
      )}

      {question.question_type === 'numerical' && (
        <div className="flex items-center gap-2">
          <Input
            aria-label="Jawaban angka"
            type="number"
            step="any"
            placeholder="Masukkan nilai numerik..."
            value={typeof value === 'string' || typeof value === 'number' ? String(value) : ''}
            onChange={(e) => onChange(e.target.value)}
          />
          {data.unit && <span className="text-sm font-medium text-muted">{data.unit}</span>}
        </div>
      )}

      {(question.question_type === 'ordering' || question.question_type === 'sentence_building') && (
        <div className="space-y-2">
          {((Array.isArray(value) ? value : data.items ?? []) as string[]).map((item, idx, arr) => (
            <div
              key={`${item}-${idx}`}
              className="flex items-center justify-between rounded-lg border border-border bg-background px-3 py-2 text-sm"
            >
              <span>
                {idx + 1}. {item}
              </span>
              <div className="flex items-center gap-1">
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={idx === 0}
                  onClick={() => {
                    const next = [...arr];
                    [next[idx - 1], next[idx]] = [next[idx], next[idx - 1]];
                    onChange(next);
                  }}
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={idx === arr.length - 1}
                  onClick={() => {
                    const next = [...arr];
                    [next[idx + 1], next[idx]] = [next[idx], next[idx + 1]];
                    onChange(next);
                  }}
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {question.question_type === 'matching' && (
        <div className="space-y-2.5">
          {(data.pairs ?? []).map((pair, idx) => {
            const currentMap = (typeof value === 'object' && value !== null ? value : {}) as Record<
              string,
              string
            >;
            return (
              <div key={idx} className="grid items-center gap-2 sm:grid-cols-2">
                <span className="rounded-lg border border-border bg-background px-3 py-2 text-sm">
                  {pair.left}
                </span>
                <select
                  aria-label={`Pasangan untuk ${pair.left}`}
                  value={currentMap[pair.left] ?? ''}
                  onChange={(e) => onChange({ ...currentMap, [pair.left]: e.target.value })}
                  className="h-10 rounded-lg border border-border bg-surface px-3 text-sm text-foreground"
                >
                  <option value="">Pilih pasangan...</option>
                  {(pair.rightOptions ?? []).map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
            );
          })}
        </div>
      )}

      {question.question_type === 'flashcard' && (
        <div className="space-y-3">
          <div
            onClick={() => setFlipped((f) => !f)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') setFlipped((f) => !f);
            }}
            className="cursor-pointer rounded-xl border border-primary/30 bg-background p-6 text-center"
          >
            <p className="text-xs uppercase text-muted">{flipped ? 'Jawaban' : 'Kartu Depan'}</p>
            <p className="mt-2 text-lg font-semibold text-foreground">
              {flipped ? data.back || '-' : data.front || question.question_text}
            </p>
          </div>
          <Button variant="secondary" fullWidth onClick={() => onChange(true)}>
            Tandai Sudah Dipahami
          </Button>
        </div>
      )}
    </Card>
  );
}
