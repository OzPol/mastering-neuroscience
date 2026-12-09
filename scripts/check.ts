import { existsSync, readFileSync } from 'node:fs';
import { join, posix } from 'node:path';
import { courseDocuments, coursePath, loadContent, relations, root, validateUrl } from './content.ts';
import { markdown, pagePath, render } from './markdown.ts';
import type { GraphData } from '../src/model.ts';

const { curriculum, courses, references } = loadContent();
const read = (file: string) => readFileSync(join(root, file), 'utf8');
const names = (html: string) => new Set(Array.from(html.matchAll(/\s(?:id|name)="([^"]+)"/g), ([, name]) => name));
const documents = new Map([...courses.values()].flatMap(courseDocuments).map((doc) => [doc.path, doc.body]));
documents.set('README.md', read('README.md'));
const documentPaths = [...documents.keys()];
const markdownAnchors = new Map([...documents].map(([file, body]) => [file, names(render(body, file))]));

function assert(condition: unknown, error: string): asserts condition {
  if (!condition) throw new Error(error);
}

function checkAbsolute(url: string) {
  if (/^https?:/.test(url)) {
    validateUrl(url);
    return true;
  }
  assert(!/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(url), `Unsupported link scheme: ${url}`);
  return false;
}

let markdownLinks = 0;
for (const [file, body] of documents) {
  const parsed = markdown.parse(body, {});
  for (const block of parsed) for (const token of block.children ?? []) {
    if (token.type !== 'link_open') continue;
    const href = String(token.attrGet('href'));
    markdownLinks++;
    if (checkAbsolute(href)) continue;
    const [relative, hash] = href.split('#', 2);
    const path = relative ? posix.normalize(posix.join(posix.dirname(file), relative)) : file;
    assert(documents.has(path) || existsSync(join(root, path)), `${file} links to missing ${href}`);
    if (hash) assert(markdownAnchors.get(path)?.has(decodeURIComponent(hash)), `${file} links to missing heading ${href}`);
  }
}

function checkGraph() {
  const active = new Set<string>();
  const checked = new Set<string>();
  function visit(id: string) {
    if (checked.has(id)) return;
    assert(!active.has(id), `Prerequisite cycle: ${[...active, id].join(' → ')}`);
    active.add(id);
    const course = courses.get(id)!;
    for (const kind of ['prerequisites', 'ufPrerequisites'] as const) for (const other of course[kind] ?? []) visit(other);
    active.delete(id);
    checked.add(id);
  }
  for (const course of courses.values()) visit(course.id);
}

let moduleCount = 0;
const usedReferences = new Set<string>();
for (const course of courses.values()) {
  for (const [kind] of relations) for (const target of course[kind] ?? []) {
    assert(courses.has(target) && target !== course.id, `Invalid ${kind} entry in ${course.id}: ${target}`);
  }
  for (const area of course.areas ?? []) assert(area in curriculum.areas, `Unknown research area: ${area}`);
  for (const disease of course.diseases ?? []) assert(disease in curriculum.diseases, `Unknown disease focus: ${disease}`);

  for (const doc of courseDocuments(course)) {
    const seen = new Set<number>();
    for (const [, number] of doc.body.matchAll(/\]\(#ref-(\d+)\)/g)) seen.add(Number(number));
    assert(doc.references.length > 0 && new Set(doc.references).size === doc.references.length,
      `Missing or repeated reference IDs in ${doc.path}`);
    assert([...seen].join(',') === doc.references.map((_, index) => index + 1).join(','),
      `Check that IEEE citations in ${doc.path} follow the order of first use`);
    for (const id of doc.references) {
      assert(references[id], `Unknown source ${id} in ${doc.path}`);
      usedReferences.add(id);
    }
  }

  assert(course.chapters.length > 0, `No chapters in ${course.id}`);
  assert(new Set(course.modules).size === course.modules.length, `Repeated chapter IDs in ${course.id}`);
  for (const chapter of course.chapters) {
    assert(course.body.includes(`](modules/${chapter.id}.md)`), `Missing chapter link in ${course.id}: ${chapter.id}`);
    assert(/^## Learning objective/m.test(chapter.body), `Missing chapter objective in ${course.id}: ${chapter.id}`);
  }
  moduleCount += course.chapters.length;
}
checkGraph();

const survey = courses.get(curriculum.researchCourse)!;
for (const id of Object.keys(curriculum.areas)) {
  assert(markdownAnchors.get(coursePath(survey.id))?.has(`area-${id}`), `Missing research area ${id}`);
}
for (const id of Object.keys(curriculum.diseases)) {
  assert(markdownAnchors.get(coursePath(survey.id))?.has(`disease-${id}`), `Missing disease focus ${id}`);
}

const distFiles = [...documentPaths.map(pagePath), 'graph/index.html'];
const html = new Map(distFiles.map((file) => [file, read(`dist/${file}`)]));
const htmlAnchors = new Map([...html].map(([file, value]) => [file, names(value)]));
function checkSiteLink(file: string, href: string) {
  if (checkAbsolute(href)) return;
  const [relative, hash] = href.split('#', 2);
  const target = relative.split('?', 1)[0];
  const path = target ? posix.normalize(posix.join(posix.dirname(file), target)) : file;
  assert(existsSync(join(root, 'dist', path)), `${file} links to missing site file ${href}`);
  if (hash) assert(htmlAnchors.get(path)?.has(decodeURIComponent(hash)), `${file} links to missing site heading ${href}`);
}

for (const [file, body] of html) {
  for (const [, href] of body.matchAll(/\s(?:href|src)="([^"]+)"/g)) {
    checkSiteLink(file, href.replaceAll('&amp;', '&'));
  }
}
const graph = JSON.parse(read('dist/graph-data.json')) as GraphData;
const nodeIds = new Set(graph.nodes.map(({ id }) => id));
assert(nodeIds.size === graph.nodes.length, 'Graph node IDs must be unique');
const mapCourseIds = graph.stages.flatMap((stage) => stage.courses);
assert(mapCourseIds.length === courses.size && new Set(mapCourseIds).size === courses.size &&
  mapCourseIds.every((id) => courses.has(id)), 'The full map must include each course once');
for (const { path } of graph.nodes) checkSiteLink('index.html', path);
for (const { from, to } of graph.edges) assert(nodeIds.has(from) && nodeIds.has(to), `Missing graph node: ${from} → ${to}`);
console.log(`Validated ${courses.size} courses, ${moduleCount} cited modules, ${usedReferences.size} cited sources, and ${markdownLinks} Markdown links.`);
