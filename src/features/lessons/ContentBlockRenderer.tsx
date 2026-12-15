import { AlertTriangle, BookOpen, CheckCircle2, Info, Lightbulb, Quote } from 'lucide-react';
import { ContentBlock } from '@/types/contentBlocks';

interface ContentBlockRendererProps {
  blocks: ContentBlock[];
}

export function ContentBlockRenderer({ blocks }: ContentBlockRendererProps) {
  if (!blocks || blocks.length === 0) {
    return (
      <p className="text-sm text-muted">Materi belum memiliki blok konten.</p>
    );
  }

  return (
    <div className="space-y-5">
      {blocks.map((block) => {
        switch (block.type) {
          case 'heading': {
            if (block.level === 1) {
              return (
                <h2 key={block.id} className="text-2xl font-bold tracking-tight text-foreground">
                  {block.text}
                </h2>
              );
            }
            if (block.level === 2) {
              return (
                <h3 key={block.id} className="text-xl font-semibold text-foreground">
                  {block.text}
                </h3>
              );
            }
            return (
              <h4 key={block.id} className="text-lg font-semibold text-foreground">
                {block.text}
              </h4>
            );
          }

          case 'paragraph':
            return (
              <p key={block.id} className="leading-relaxed text-foreground">
                {block.text}
              </p>
            );

          case 'image':
            return (
              <figure key={block.id} className="space-y-2">
                <img
                  src={block.url}
                  alt={block.alt}
                  className="max-h-96 w-full rounded-xl border border-border object-contain bg-surface"
                  loading="lazy"
                />
                {block.caption && (
                  <figcaption className="text-center text-xs text-muted">{block.caption}</figcaption>
                )}
              </figure>
            );

          case 'video':
            return (
              <div key={block.id} className="space-y-2">
                {block.title && <p className="text-sm font-medium text-foreground">{block.title}</p>}
                <video
                  controls
                  src={block.url}
                  className="w-full rounded-xl border border-border bg-black"
                />
              </div>
            );

          case 'audio':
            return (
              <div key={block.id} className="rounded-xl border border-border bg-surface p-4 space-y-2">
                {block.title && <p className="text-sm font-medium text-foreground">{block.title}</p>}
                <audio controls src={block.url} className="w-full" />
              </div>
            );

          case 'table':
            return (
              <div key={block.id} className="overflow-x-auto rounded-xl border border-border">
                <table className="w-full border-collapse text-left text-sm">
                  <thead className="bg-background text-foreground">
                    <tr>
                      {block.headers.map((header, i) => (
                        <th key={i} className="border-b border-border px-4 py-2.5 font-semibold">
                          {header}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="bg-surface">
                    {block.rows.map((row, rIdx) => (
                      <tr key={rIdx} className="border-b border-border last:border-b-0">
                        {row.map((cell, cIdx) => (
                          <td key={cIdx} className="px-4 py-2.5 text-foreground">
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );

          case 'formula':
            return (
              <div
                key={block.id}
                className="rounded-xl border border-border bg-surface p-4 text-center"
              >
                <code className="font-mono text-base font-medium text-primary">
                  {block.expression}
                </code>
                {block.caption && <p className="mt-1.5 text-xs text-muted">{block.caption}</p>}
              </div>
            );

          case 'code':
            return (
              <div
                key={block.id}
                className="overflow-hidden rounded-xl border border-border bg-slate-950 text-slate-100"
              >
                <div className="flex items-center justify-between border-b border-slate-800 px-4 py-2 text-xs text-slate-400">
                  <span>{block.filename || block.language}</span>
                  <span className="uppercase">{block.language}</span>
                </div>
                <pre className="overflow-x-auto p-4 text-sm leading-relaxed">
                  <code>{block.code}</code>
                </pre>
              </div>
            );

          case 'example':
            return (
              <div
                key={block.id}
                className="rounded-xl border border-primary/30 bg-primary/5 p-4 space-y-1.5"
              >
                <div className="flex items-center gap-2 text-sm font-semibold text-primary">
                  <Lightbulb className="h-4 w-4" />
                  <span>{block.title || 'Contoh'}</span>
                </div>
                <p className="text-sm leading-relaxed text-foreground whitespace-pre-line">
                  {block.body}
                </p>
              </div>
            );

          case 'note':
            return (
              <div
                key={block.id}
                className="rounded-xl border border-border bg-surface p-4 space-y-1.5"
              >
                <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
                  <Info className="h-4 w-4 text-primary" />
                  <span>{block.title || 'Catatan'}</span>
                </div>
                <p className="text-sm leading-relaxed text-muted">{block.body}</p>
              </div>
            );

          case 'warning':
            return (
              <div
                key={block.id}
                className="rounded-xl border border-warning/40 bg-warning/10 p-4 space-y-1.5"
              >
                <div className="flex items-center gap-2 text-sm font-semibold text-warning">
                  <AlertTriangle className="h-4 w-4" />
                  <span>{block.title || 'Peringatan'}</span>
                </div>
                <p className="text-sm leading-relaxed text-foreground">{block.body}</p>
              </div>
            );

          case 'quote':
            return (
              <blockquote
                key={block.id}
                className="border-l-4 border-primary pl-4 py-1 italic text-foreground"
              >
                <div className="flex items-start gap-2">
                  <Quote className="mt-1 h-4 w-4 shrink-0 text-primary" />
                  <div>
                    <p className="text-sm leading-relaxed">{block.text}</p>
                    {block.author && (
                      <footer className="mt-1 text-xs not-italic text-muted">
                        — {block.author}
                      </footer>
                    )}
                  </div>
                </div>
              </blockquote>
            );

          case 'list': {
            const ListTag = block.ordered ? 'ol' : 'ul';
            return (
              <ListTag
                key={block.id}
                className={`space-y-1.5 pl-6 text-foreground ${
                  block.ordered ? 'list-decimal' : 'list-disc'
                }`}
              >
                {block.items.map((item, idx) => (
                  <li key={idx} className="leading-relaxed">
                    {item}
                  </li>
                ))}
              </ListTag>
            );
          }

          case 'exercise':
            return (
              <div
                key={block.id}
                className="rounded-xl border border-primary/30 bg-surface p-4 space-y-2"
              >
                <div className="flex items-center gap-2 text-sm font-semibold text-primary">
                  <BookOpen className="h-4 w-4" />
                  <span>Latihan Singkat</span>
                </div>
                <p className="text-sm text-foreground">{block.prompt}</p>
                {block.hint && <p className="text-xs text-muted">Petunjuk: {block.hint}</p>}
              </div>
            );

          case 'summary':
            return (
              <div
                key={block.id}
                className="rounded-xl border border-success/30 bg-success/5 p-4 space-y-2"
              >
                <div className="flex items-center gap-2 text-sm font-semibold text-success">
                  <CheckCircle2 className="h-4 w-4" />
                  <span>{block.title || 'Ringkasan'}</span>
                </div>
                <ul className="list-disc space-y-1 pl-5 text-sm text-foreground">
                  {block.points.map((pt, idx) => (
                    <li key={idx}>{pt}</li>
                  ))}
                </ul>
              </div>
            );

          case 'divider':
            return <hr key={block.id} className="border-border my-2" />;

          default:
            return null;
        }
      })}
    </div>
  );
}
