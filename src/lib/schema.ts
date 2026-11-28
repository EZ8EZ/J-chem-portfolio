import { z } from 'zod';

// Single source of truth for the shape of every data file. The site imports the
// inferred types; `src/lib/data.ts` parses the JSON through these schemas at
// build time, so malformed data fails the build. The `validate:data` script adds
// cross-file and RDKit checks on top.

export const careerStage = z.enum(['pre-college', 'undergrad', 'phd', 'postdoc']);
export type CareerStage = z.infer<typeof careerStage>;

export const authorSchema = z.object({
  given: z.string(),
  family: z.string(),
  isSelf: z.boolean().optional(),
  equalContribution: z.boolean().optional(),
  corresponding: z.boolean().optional(),
});

export const publicationSchema = z.object({
  id: z.string(),
  title: z.string(),
  authors: z.array(authorSchema).min(1),
  selfPosition: z.number().int().positive(),
  authorCount: z.number().int().positive(),
  journal: z.string(),
  journalShort: z.string(),
  bookTitle: z.string().optional(),
  isbn: z.string().optional(),
  year: z.number().int(),
  volume: z.string().nullable().optional(),
  issue: z.string().nullable().optional(),
  pages: z.string().nullable().optional(),
  doi: z.string().min(3),
  careerStage,
  type: z.string().optional(),
  themes: z.array(z.string()),
  openAccess: z.object({
    status: z.enum(['green', 'gold', 'bronze', 'hybrid', 'closed']),
    url: z.url().nullable(),
  }),
  preprint: z
    .object({
      source: z.string(),
      doi: z.string(),
      license: z.string().nullable(),
    })
    .nullable()
    .optional(),
  pmcid: z.string().nullable().optional(),
  data: z
    .object({
      type: z.string(),
      id: z.string(),
      doi: z.string().optional(),
      url: z.url(),
    })
    .optional(),
  provenanceNote: z.string().optional(),
  links: z.record(z.string(), z.url()),
});
export type Publication = z.infer<typeof publicationSchema>;

export const moleculeSchema = z.object({
  id: z.string(),
  name: z.string(),
  iupac: z.string(),
  smiles: z.string().min(1),
  formula: z.string().min(1),
  source: z.object({
    db: z.string(),
    cid: z.number().int().positive(),
    url: z.url(),
  }),
  role: z.enum(['reagent', 'catalyst', 'substrate', 'product', 'ligand', 'probe']),
  description: z.string(),
  papers: z.array(z.string()),
  themes: z.array(z.string()),
  // Added by the renderer:
  exactMass: z.number(),
  altText: z.string(),
  svg: z.object({ light: z.string(), dark: z.string() }),
});
export type Molecule = z.infer<typeof moleculeSchema>;

export const themeSchema = z.object({
  id: z.string(),
  title: z.string(),
  question: z.string(),
  approach: z.string(),
  result: z.string(),
  papers: z.array(z.string()),
  techniques: z.array(z.string()),
});
export type Theme = z.infer<typeof themeSchema>;

export const experienceEntrySchema = z.object({
  id: z.string(),
  institution: z.string(),
  role: z.string(),
  advisor: z.string(),
  group: z.string(),
  location: z.string(),
  start: z.string(),
  end: z.string(),
  stage: careerStage,
  reagent: z.string(),
  condition: z.string(),
  summary: z.string(),
  startNote: z.string().optional(),
});
export type ExperienceEntry = z.infer<typeof experienceEntrySchema>;

export const experienceSchema = z.object({ timeline: z.array(experienceEntrySchema) });

export const skillsSchema = z.object({
  groups: z.array(
    z.object({
      id: z.string(),
      label: z.string(),
      skills: z.array(z.object({ name: z.string(), evidence: z.array(z.string()) })),
    })
  ),
});
export type Skills = z.infer<typeof skillsSchema>;

export const awardsSchema = z.object({
  awards: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      institution: z.string(),
      year: z.number().int(),
      evidence: z.string(),
    })
  ),
  patents: z.array(
    z.object({
      id: z.string(),
      title: z.string(),
      numbers: z.array(z.string()),
      inventors: z.array(z.string()),
      assignee: z.string(),
      priorityDate: z.string(),
      url: z.url(),
    })
  ),
});
export type Awards = z.infer<typeof awardsSchema>;

export const profileSchema = z.object({
  name: z.string(),
  displayName: z.string(),
  shortName: z.string(),
  role: z.string(),
  tagline: z.string(),
  heroStatement: z.string(),
  soWhat: z.string(),
  currentPosition: z.object({
    title: z.string(),
    lab: z.string(),
    institution: z.string(),
    department: z.string(),
    note: z.string().optional(),
  }),
  orcid: z.string(),
  googleScholar: z.url(),
  openAlexId: z.string(),
  links: z.object({ orcid: z.url(), scholar: z.url() }),
  contactEmailObfuscated: z.string().nullable(),
  cvPath: z.string().nullable(),
  headshotPath: z.string().nullable(),
  customDomain: z.string().nullable(),
});
export type Profile = z.infer<typeof profileSchema>;

export const citationsSchema = z.object({
  source: z.string(),
  fetchedAt: z.string(),
  note: z.string(),
  counts: z.record(z.string(), z.number().int().nonnegative()),
});
export type Citations = z.infer<typeof citationsSchema>;

export const enzymeSchema = z.object({
  id: z.string(),
  name: z.string(),
  abbrev: z.string(),
  organism: z.string(),
  metal: z.string(),
  pdbId: z.string(),
  resolution: z.string(),
  role: z.string(),
  papers: z.array(z.string()),
  citation: z.string(),
  pdbUrl: z.url(),
});
export type Enzyme = z.infer<typeof enzymeSchema>;
