import { VERBATIM_PARAGRAPHS } from './verbatim';
import {
  ANNOTATIONS,
  EDITORIAL_SECTIONS,
  HEADING_INDICES,
  PROPOSITION_LIST,
  type Annotation,
  type ManuscriptSection,
} from './editorial';

export type { ManuscriptSection, Annotation };

export interface ManuscriptParagraph {
  index: number;
  xmlIndex: number;
  /** Verbatim original text. Never modified. */
  text: string;
  charCount: number;
  isHeading: boolean;
  propositionNumber?: number;
  annotation?: Annotation;
}

export const MANUSCRIPT_PARAGRAPHS: ManuscriptParagraph[] = VERBATIM_PARAGRAPHS.map((p, index) => ({
  index,
  xmlIndex: p.xmlIndex,
  text: p.text,
  charCount: Array.from(p.text).length,
  isHeading: HEADING_INDICES.has(index),
  propositionNumber: PROPOSITION_LIST[index],
  annotation: ANNOTATIONS[index],
}));

export const MANUSCRIPT_SECTIONS: ManuscriptSection[] = EDITORIAL_SECTIONS;

export const TOTAL_MANUSCRIPT_PARAS = MANUSCRIPT_PARAGRAPHS.length;
export const TOTAL_MANUSCRIPT_CHARS = MANUSCRIPT_PARAGRAPHS.reduce((n, p) => n + p.charCount, 0);
