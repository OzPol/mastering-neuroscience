import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse } from 'yaml';

export const root = fileURLToPath(new URL('../', import.meta.url));
export const coursePath = (id: string) => `courses/${id}/README.md`;
export const chapterPath = (course: string, chapter: string) => `courses/${course}/modules/${chapter}.md`;

export interface Reference {
  author: string;
  year: string;
  type: string;
  url: string;
  title: string;
  publication?: string;
  volume?: string;
  pages?: string;
  article?: string;
}

interface Stage {
  id: string;
  title: string;
  courses: string[];
}

interface Curriculum {
  stages: Stage[];
  areas: Record<string, string>;
  diseases: Record<string, string>;
  researchCourse: string;
}

export interface Course {
  id: string;
  stage: Stage;
  code: string;
  title: string;
  origin: 'attachment' | 'original' | 'prerequisite' | 'research';
  references: string[];
  prerequisites?: string[];
  corequisites?: string[];
  ufPrerequisites?: string[];
  ufSuggested?: string[];
  related?: string[];
  areas?: string[];
  diseases?: string[];
  modules: string[];
  chapters: Chapter[];
  body: string;
}

export interface Chapter {
  id: string;
  title: string;
  status: 'lesson' | 'study-guide';
  references: string[];
  body: string;
}

export const relations = [
  ['prerequisites', 'Study first'],
  ['corequisites', 'Study alongside'],
  ['ufPrerequisites', 'UF prerequisite'],
  ['ufSuggested', 'UF suggested'],
  ['related', 'Related course'],
] as const;

const jsonFile = <T>(name: string): T => JSON.parse(readFileSync(join(root, name), 'utf8')) as T;

function readDocument<T>(path: string) {
  const source = readFileSync(join(root, path), 'utf8');
  const frontMatter = /^---\r?\n([\s\S]*?)\r?\n---\r?\n/.exec(source);
  if (!frontMatter) throw new Error(`Missing metadata in ${path}`);
  return {
    metadata: parse(frontMatter[1]) as T,
    body: source.slice(frontMatter[0].length).trimStart(),
  };
}

export function loadContent() {
  const curriculum = jsonFile<Curriculum>('curriculum.json');
  const references = jsonFile<Record<string, Reference>>('references.json');
  const courses = new Map<string, Course>();
  for (const stage of curriculum.stages) {
    for (const id of stage.courses) {
      if (!/^[a-z0-9-]+$/.test(id) || courses.has(id)) {
        throw new Error(`Invalid or repeated course ID ${id}`);
      }

      const { metadata, body } = readDocument<Omit<Course, 'id' | 'stage' | 'body' | 'chapters'>>(coursePath(id));
      const codeSlug = metadata.code?.toLowerCase().replace(/\s+/g, '-');
      if (!codeSlug || !id.startsWith(`${codeSlug}-`) || !body.startsWith(`# ${metadata.code} — ${metadata.title}\n`)) {
        throw new Error(`The directory and heading must identify ${id}`);
      }
      if (/^(?:intro(?:duction)? to)\b/i.test(metadata.title)) {
        throw new Error(`Use a concise display title in ${id}`);
      }
      const chapters = metadata.modules.map((chapter): Chapter => {
        if (!/^[a-z0-9-]+$/.test(chapter)) throw new Error(`Invalid chapter ID in ${id}: ${chapter}`);
        const { metadata: lesson, body: text } = readDocument<Omit<Chapter, 'id' | 'body'>>(chapterPath(id, chapter));
        if (!text.startsWith(`# ${lesson.title}\n`)) throw new Error(`Mismatched title for ${id}/${chapter}`);
        return { ...lesson, id: chapter, body: text };
      });
      courses.set(id, { ...metadata, id, stage, body, chapters });
    }
  }

  const directories = readdirSync(join(root, 'courses'), { withFileTypes: true })
    .filter((entry) => entry.isDirectory());
  for (const directory of directories) {
    if (!courses.has(directory.name)) throw new Error(`Add ${directory.name} to curriculum.json`);
  }
  if (!courses.has(curriculum.researchCourse)) throw new Error('Missing research survey course');

  return { curriculum, courses, references };
}

export function courseDocuments(course: Course) {
  return [
    { path: coursePath(course.id), body: course.body, references: course.references },
    ...course.chapters.map((chapter) => ({ ...chapter, path: chapterPath(course.id, chapter.id) })),
  ];
}

export function replaceSection(body: string, key: string, content: string) {
  const start = `<!-- ${key}:start -->`;
  const end = `<!-- ${key}:end -->`;
  const from = body.indexOf(start);
  const to = body.indexOf(end, from + start.length);
  if (from < 0 || to < 0) throw new Error(`Missing ${key} markers`);
  return body.slice(0, from + start.length) + '\n\n' + content + '\n\n' + body.slice(to);
}

export function validateUrl(raw: string) {
  const url = new URL(raw);
  if (url.username || url.password || (url.protocol !== 'https:' && url.hostname !== 'localhost')) {
    throw new Error(`Use a public HTTPS resource URL: ${raw}`);
  }
  for (const field of url.searchParams.keys()) {
    if (/^(?:utm_|ref_|pk_|mtm_)/i.test(field) ||
        /^(?:src|source|ref|trk|tracking|fbclid|gclid|dclid|igshid|mc_cid|mc_eid)$/i.test(field)) {
      throw new Error(`Remove the ${field} tracking parameter: ${raw}`);
    }
  }
}
