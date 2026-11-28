import type { Publication } from './schema';

// ACS-style citation rendering. Returns structured parts so the component can
// bold his name and attach superscript markers, plus a plain-text form for
// metadata and JSON-LD.

export interface CitationAuthorPart {
  text: string; // "Zhang, J. G."
  isSelf: boolean;
  markers: string; // superscript markers, e.g. "†" or "*"
}

function initials(given: string): string {
  return given
    .split(/\s+/)
    .filter(Boolean)
    .map((part) =>
      part
        .split('-')
        .map((seg) => (seg[0] ? seg[0].toUpperCase() + '.' : ''))
        .join('-')
    )
    .join(' ');
}

export function authorName(given: string, family: string): string {
  return `${family}, ${initials(given)}`;
}

/** Markers: † equal contribution, * corresponding author. */
export function authorMarkers(a: Publication['authors'][number]): string {
  let m = '';
  if (a.equalContribution) m += '†';
  if (a.corresponding) m += '*';
  return m;
}

export function citationAuthors(pub: Publication): CitationAuthorPart[] {
  return pub.authors.map((a) => ({
    text: authorName(a.given, a.family),
    isSelf: Boolean(a.isSelf),
    markers: authorMarkers(a),
  }));
}

export interface CitationParts {
  authors: CitationAuthorPart[];
  title: string;
  venue: string; // journal short (or book title)
  year: number;
  volume?: string | null;
  pages?: string | null;
  doi: string;
  plain: string;
}

export function citationParts(pub: Publication): CitationParts {
  const authors = citationAuthors(pub);
  const venue = pub.type === 'book-chapter' && pub.bookTitle ? pub.journalShort : pub.journalShort;
  const plainAuthors = authors.map((a) => a.text).join('; ');
  const volPages = [pub.volume ? pub.volume : null, pub.pages ? pub.pages : null]
    .filter(Boolean)
    .join(', ');
  const plain =
    `${plainAuthors}. ${pub.title}. ${venue} ${pub.year}` +
    (volPages ? `, ${volPages}` : '') +
    `. https://doi.org/${pub.doi}`;
  return {
    authors,
    title: pub.title,
    venue,
    year: pub.year,
    volume: pub.volume ?? null,
    pages: pub.pages ?? null,
    doi: pub.doi,
    plain,
  };
}

export const markerLegend = [
  { symbol: '†', meaning: 'Equal contribution / co-first author' },
  { symbol: '*', meaning: 'Corresponding author' },
];
