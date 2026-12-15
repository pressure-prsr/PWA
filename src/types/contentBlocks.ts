export const CONTENT_SCHEMA_VERSION = 1;

export type ContentBlockType =
  | 'heading'
  | 'paragraph'
  | 'image'
  | 'video'
  | 'audio'
  | 'table'
  | 'formula'
  | 'code'
  | 'example'
  | 'note'
  | 'warning'
  | 'quote'
  | 'list'
  | 'exercise'
  | 'summary'
  | 'divider';

export interface BaseBlock {
  id: string;
  type: ContentBlockType;
}

export interface HeadingBlock extends BaseBlock {
  type: 'heading';
  level: 1 | 2 | 3;
  text: string;
}

export interface ParagraphBlock extends BaseBlock {
  type: 'paragraph';
  text: string;
}

export interface ImageBlock extends BaseBlock {
  type: 'image';
  url: string;
  alt: string;
  caption?: string;
}

export interface VideoBlock extends BaseBlock {
  type: 'video';
  url: string;
  title?: string;
}

export interface AudioBlock extends BaseBlock {
  type: 'audio';
  url: string;
  title?: string;
}

export interface TableBlock extends BaseBlock {
  type: 'table';
  headers: string[];
  rows: string[][];
}

export interface FormulaBlock extends BaseBlock {
  type: 'formula';
  expression: string;
  caption?: string;
}

export interface CodeBlock extends BaseBlock {
  type: 'code';
  language: string;
  code: string;
  filename?: string;
}

export interface ExampleBlock extends BaseBlock {
  type: 'example';
  title?: string;
  body: string;
}

export interface NoteBlock extends BaseBlock {
  type: 'note';
  title?: string;
  body: string;
}

export interface WarningBlock extends BaseBlock {
  type: 'warning';
  title?: string;
  body: string;
}

export interface QuoteBlock extends BaseBlock {
  type: 'quote';
  text: string;
  author?: string;
}

export interface ListBlock extends BaseBlock {
  type: 'list';
  ordered: boolean;
  items: string[];
}

export interface ExerciseBlock extends BaseBlock {
  type: 'exercise';
  prompt: string;
  hint?: string;
}

export interface SummaryBlock extends BaseBlock {
  type: 'summary';
  title?: string;
  points: string[];
}

export interface DividerBlock extends BaseBlock {
  type: 'divider';
}

export type ContentBlock =
  | HeadingBlock
  | ParagraphBlock
  | ImageBlock
  | VideoBlock
  | AudioBlock
  | TableBlock
  | FormulaBlock
  | CodeBlock
  | ExampleBlock
  | NoteBlock
  | WarningBlock
  | QuoteBlock
  | ListBlock
  | ExerciseBlock
  | SummaryBlock
  | DividerBlock;
