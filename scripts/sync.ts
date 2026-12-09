import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { courseDocuments, coursePath, loadContent, replaceSection, root, validateUrl } from './content.ts';
import type { Reference } from './content.ts';

const { curriculum, courses, references } = loadContent();
const check = process.argv.includes('--check');
const escapeCell = (value: string) => value.replaceAll('|', '\\|');

function sync(path: string, update: (previous: string) => string) {
  const file = join(root, path);
  const previous = readFileSync(file, 'utf8');
  const next = update(previous);
  if (previous === next) return;
  if (check) throw new Error(`${path} is out of date. Run npm run sync.`);
  writeFileSync(file, next);
}

function entry(number: number, ref: Reference) {
  const source = [ref.publication, ref.volume && `vol. ${ref.volume}`,
    ref.pages && `pp. ${ref.pages}`, ref.article && `art. ${ref.article}`, ref.year]
    .filter(Boolean).join(', ');
  const year = source ? `, ${source}` : '';
  const author = ref.author.endsWith('.') ? ref.author.slice(0, -1) : ref.author;
  return `<a name="ref-${number}"></a>` + '\n' +
    `**[${number}]** ${author}, “[${ref.title}](${ref.url})”${year}.`;
}

for (const ref of Object.values(references)) validateUrl(ref.url);

for (const course of courses.values()) {
  for (const doc of courseDocuments(course)) {
    const entries = doc.references.map((id, index) => {
      const ref = references[id];
      if (!ref) throw new Error(`${doc.path} cites unknown source ${id}`);
      return entry(index + 1, ref);
    });
    sync(doc.path, (body) => replaceSection(body, 'references', entries.join('\n\n')));
  }
}

const tableOfContents = curriculum.stages.map((stage) => {
  const rows = stage.courses.map((id) => {
    const course = courses.get(id)!;
    return `| ${course.code} | [${course.title}](${coursePath(id)}) |`;
  });
  return [`### ${stage.title}`, '', '| UF code | Course |', '| --- | --- |', ...rows].join('\n');
}).join('\n\n');

const sortedResources = Object.values(references).sort((left, right) =>
  left.author.localeCompare(right.author) || left.title.localeCompare(right.title));
const resources = [
  '| Resource | Author or institution | Type |',
  '| --- | --- | --- |',
  ...sortedResources.map((ref) =>
    `| [${escapeCell(ref.title)}](${ref.url}) | ${escapeCell(ref.author)} | ${ref.type} |`),
].join('\n');

sync('README.md', (body) => replaceSection(replaceSection(body, 'courses', tableOfContents), 'resources', resources));
