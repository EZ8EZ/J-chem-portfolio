// Typed data access for the site. Every data file is parsed through its zod
// schema here, so the build fails on malformed data, and components get fully
// typed values. The enriched molecules come from src/generated (written by the
// prebuild structure renderer).
import {
  publicationSchema,
  moleculeSchema,
  themeSchema,
  experienceSchema,
  skillsSchema,
  awardsSchema,
  profileSchema,
  citationsSchema,
  enzymeSchema,
  type Publication,
  type Molecule,
} from './schema';

import publicationsRaw from '../../data/publications.json';
import themesRaw from '../../data/themes.json';
import experienceRaw from '../../data/experience.json';
import skillsRaw from '../../data/skills.json';
import awardsRaw from '../../data/awards.json';
import profileRaw from '../../data/profile.json';
import citationsRaw from '../../data/citations.json';
import enzymesRaw from '../../data/enzymes.json';
import moleculesRaw from '../generated/molecules.json';

export const publications = publicationSchema.array().parse(publicationsRaw);
export const molecules = moleculeSchema.array().parse(moleculesRaw);
export const themes = themeSchema.array().parse(themesRaw);
export const experience = experienceSchema.parse(experienceRaw);
export const skills = skillsSchema.parse(skillsRaw);
export const awards = awardsSchema.parse(awardsRaw);
export const profile = profileSchema.parse(profileRaw);
export const citations = citationsSchema.parse(citationsRaw);
export const enzymes = enzymeSchema.array().parse(enzymesRaw);

export const publicationsById = new Map(publications.map((p) => [p.id, p]));
export const moleculesById = new Map(molecules.map((m) => [m.id, m]));
export const themesById = new Map(themes.map((t) => [t.id, t]));

/** Publications sorted newest-first. */
export const publicationsByYear = [...publications].sort(
  (a, b) => b.year - a.year || b.selfPosition - a.selfPosition
);

export function citationCount(doi: string): number | null {
  return Object.prototype.hasOwnProperty.call(citations.counts, doi) ? citations.counts[doi] : null;
}

export function moleculesForPaper(paperId: string): Molecule[] {
  return molecules.filter((m) => m.papers.includes(paperId));
}

export function isFirstAuthor(p: Publication): boolean {
  return p.selfPosition === 1;
}

export type { Publication, Molecule };
