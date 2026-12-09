import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import ts from 'typescript';
import { chapterPath, coursePath, loadContent, relations, root } from './content.ts';
import type { Chapter, Course } from './content.ts';
import { anchor, escape, pagePath, render } from './markdown.ts';
import type { GraphData, GraphNode, TopicGroup } from '../src/model.ts';

const { curriculum, courses, references } = loadContent();
const ordered = [...courses.values()];
const dist = join(root, 'dist');
const repoUrl = 'https://github.com/OzPol/mastering-neuroscience';
const read = (path: string) => readFileSync(join(root, path), 'utf8');
const courseUrl = (id: string) => pagePath(coursePath(id));
const chapterUrl = (course: string, chapter: string) => pagePath(chapterPath(course, chapter));
const courseLabel = (course: Course) => `${course.code} ${course.title}`;
const firstCourse = courses.get('gms-6007-fundamentals-of-neuroscience')!;

function write(file: string, content: string) {
  const path = join(dist, file);
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, content);
}

function copy(source: string, target: string) {
  const path = join(dist, target);
  mkdirSync(dirname(path), { recursive: true });
  copyFileSync(join(root, source), path);
}

function assetScript(file: string) {
  const result = ts.transpileModule(read(`src/${file}.ts`), {
    compilerOptions: { target: ts.ScriptTarget.ES2023, module: ts.ModuleKind.ESNext },
  });
  write(`assets/${file}.js`, result.outputText);
}

const icons = {
  brand: '<path d="M6 5v14M18 5v14M6 7l12 10M6 17l12-10"/><circle cx="6" cy="5" r="2"/><circle cx="18" cy="5" r="2"/><circle cx="6" cy="19" r="2"/><circle cx="18" cy="19" r="2"/>',
  moon: '<path d="M20.8 14.2A8.7 8.7 0 0 1 9.8 3.2 8.8 8.8 0 1 0 20.8 14.2Z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4 19 5"/>',
  search: '<circle cx="10.5" cy="10.5" r="5.5"/><path d="m15 15 4.5 4.5"/>',
};

function icon(name: keyof typeof icons) {
  return `<svg class="icon ${name}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round" stroke-linecap="round">${icons[name]}</svg>`;
}

function layout(title: string, base: string, active: 'book' | 'graph', body: string, graph = false) {
  const current = (value: string) => active === value ? ' aria-current="page"' : '';
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="description" content="A linked neuroscience curriculum from prerequisites through graduate research.">
<title>${escape(title)}</title>
<script src="${base}assets/theme.js"></script>
<link rel="stylesheet" href="${base}assets/styles.css">
</head>
<body>
<a href="#main" class="skip-link">Skip to content</a>
<header class="site-header">
  <div class="shell topbar">
    <a class="brand" href="${base}index.html"><span class="brand-icon">${icon('brand')}</span>Mastering Neuroscience</a>
    <nav aria-label="Primary navigation">
      <a href="${base}index.html#courses"${current('book')}>Curriculum</a>
      <a href="${base}graph/index.html"${current('graph')}>Graph</a>
      <a href="${base}index.html#resources">Resources</a>
    </nav>
    <button type="button" id="theme-toggle" class="theme-toggle" aria-label="Switch to dark mode">${icon('moon')}${icon('sun')}</button>
  </div>
</header>
<main id="main" class="shell">${body}</main>
<footer class="shell site-footer"><a href="${repoUrl}">GitHub repository</a><a href="${base}index.html#resources">Source index</a></footer>
<script type="module" src="${base}assets/site.js"></script>
${graph ? `<script type="module" src="${base}assets/graph.js"></script>` : ''}
</body>
</html>
`;
}

function book() {
  const readme = read('README.md');
  const readingGuide = readme.slice(readme.indexOf('## Reading paths'), readme.indexOf('## Courses'));
  const resources = readme.slice(readme.indexOf('## Resources') + '## Resources'.length, readme.indexOf('## Developing the curriculum'));
  const stages = curriculum.stages.map((stage) => `<section class="book-stage" id="${stage.id}" data-stage>
    <h3>${escape(stage.title)}</h3>
    <div class="course-grid">${stage.courses.map((id) => {
      const course = courses.get(id)!;
      const topics = course.chapters.map((chapter) => chapter.title).join(' ');
      const searchable = `${courseLabel(course)} ${stage.title} ${topics}`;
      return `<a class="course-card" href="${courseUrl(id)}" data-course data-search="${escape(searchable)}">
        <span class="course-code">${escape(course.code)}</span><strong>${escape(course.title)}</strong><span class="course-arrow" aria-hidden="true">→</span></a>`;
    }).join('')}</div>
  </section>`).join('');

  const paths = [
    ['Molecules and cells', '#foundations', 'Circuits and systems', '#graduate-core'],
    ['Signals and models', '#measurement', 'Behavior and disease', '#neural-disease'],
    ['Study design and inference', '#biostatistics', 'Research and capstone', '#research'],
  ].map(([left, leftPath, right, rightPath]) => `<div class="path-row"><a href="${leftPath}">${left}</a><span aria-hidden="true">→</span><a href="${rightPath}">${right}</a></div>`).join('');

  return `<section class="hero" aria-labelledby="title">
  <div><h1 id="title">Mastering <em>Neuroscience</em></h1>
    <p>Study the nervous system from molecular mechanisms to circuits, behavior, disease, and current research.</p>
    <div class="actions"><a class="button primary" href="${chapterUrl(firstCourse.id, firstCourse.chapters[0].id)}">Start neuroscience</a><a class="button" href="#courses">Browse all courses</a></div>
  </div>
  <div class="map-panel"><div class="panel-heading"><h2>Curriculum pathways</h2><span class="mono">${courses.size} courses</span></div>
    <div class="pathways">${paths}</div>
    <div class="panel-footer"><a href="#reading-paths">Reading paths and assessments →</a></div>
  </div>
</section>
<section id="courses" aria-labelledby="courses-heading">
  <div class="section-heading"><h2 id="courses-heading">Courses</h2><span id="course-count" class="mono" aria-live="polite">${courses.size} courses</span></div>
  <div class="book-layout">
    <nav class="stage-nav" aria-label="Curriculum stages">${curriculum.stages.map((stage) => `<a href="#${stage.id}">${escape(stage.title)}</a>`).join('')}</nav>
    <div><label class="search-box" for="course-search">${icon('search')}<span class="sr-only">Search courses</span>
      <input type="search" id="course-search" placeholder="Search course code, title, or topic" autocomplete="off"></label>
      <p class="empty" id="course-empty" hidden>No courses match this search.</p>${stages}
    </div>
  </div>
</section>
<section class="prose bottom-section" aria-label="Study guide">${render(readingGuide)}</section>
<section id="resources" class="prose bottom-section"><h2>Resources</h2>${render(resources)}</section>`;
}

function coursePage(course: Course, index: number) {
  const cleaned = course.body.replace(/^# .+\n\n\[Curriculum\][^\n]+\n\n/, '');
  const next = ordered[index + 1];
  const previous = ordered[index - 1];
  const graphPath = `../../graph/index.html?node=${course.id}`;
  const headings = Array.from(cleaned.matchAll(/^## (.+)$/gm), ([, label]) => `<a href="#${anchor(label)}">${escape(label)}</a>`).join('');
  const dependent = ordered.filter((candidate) => candidate.prerequisites?.includes(course.id));
  const backlinks = dependent.length
    ? `<section aria-labelledby="backlinks"><h2 id="backlinks">Builds on this course</h2><ul>${dependent.map((link) =>
      `<li><a href="../../${courseUrl(link.id)}">${escape(courseLabel(link))}</a></li>`).join('')}</ul></section>`
    : '';
  const navigation = [
    previous && `<a href="../../${courseUrl(previous.id)}" rel="prev"><span>Previous course</span>${escape(courseLabel(previous))}</a>`,
    next && `<a href="../../${courseUrl(next.id)}" rel="next"><span>Next course</span>${escape(courseLabel(next))}</a>`,
  ].filter(Boolean).join('');

  return `<div class="course-heading">
    <a class="text-action" href="../../index.html#${course.stage.id}">← ${escape(course.stage.title)}</a>
    <p class="course-code">${escape(course.code)}</p><h1>${escape(course.title)}</h1>
    <div class="actions"><a class="button primary" href="../../${chapterUrl(course.id, course.chapters[0].id)}">Open first chapter</a><a class="button" href="#modules">See all chapters</a></div>
  </div>
  <div class="course-layout">
    <aside class="course-nav"><nav aria-label="On this page">${headings}<a href="${graphPath}">Course graph →</a></nav></aside>
    <article class="prose">${render(cleaned, coursePath(course.id))}${backlinks}</article>
  </div>
  <nav class="chapter-navigation" aria-label="Course sequence">${navigation}</nav>`;
}

function chapterPage(course: Course, chapter: Chapter, index: number) {
  const previous = course.chapters[index - 1];
  const next = course.chapters[index + 1];
  const chapterLink = (other: Chapter) => `../${other.id}/index.html`;
  const nav = course.chapters.map((item) =>
    `<a href="${chapterLink(item)}"${item.id === chapter.id ? ' aria-current="page"' : ''}>${escape(item.title)}</a>`)
    .join('');
  const navigation = [
    previous && `<a href="${chapterLink(previous)}" rel="prev"><span>Previous chapter</span>${escape(previous.title)}</a>`,
    next && `<a href="${chapterLink(next)}" rel="next"><span>Next chapter</span>${escape(next.title)}</a>`,
  ].filter(Boolean).join('');
  const cleaned = chapter.body.replace(/^# .+\n\n/, '');
  return `<div class="course-heading">
    <a class="text-action" href="../../index.html#modules">← ${escape(courseLabel(course))}</a>
    <p class="course-code">Chapter ${index + 1} of ${course.chapters.length}${chapter.status === 'study-guide' ? ' · Study guide' : ''}</p>
    <h1>${escape(chapter.title)}</h1>
  </div>
  <div class="course-layout lesson-layout">
    <aside class="course-nav"><nav aria-label="Course chapters">${nav}</nav></aside>
    <article class="prose lesson">${render(cleaned, chapterPath(course.id, chapter.id))}</article>
  </div>
  <nav class="chapter-navigation" aria-label="Chapter sequence">${navigation || '<a href="../../index.html#modules">Back to course modules</a>'}</nav>`;
}

function graphData(): GraphData {
  const nodes: GraphNode[] = [];
  const edges: GraphData['edges'] = [];
  const edge = (from: string, to: string, label: string) => edges.push({ from, to, label });
  const survey = courses.get(curriculum.researchCourse)!;
  const research = courseUrl(survey.id);
  Object.entries(curriculum.areas).forEach(([id, label], index) => {
    nodes.push({ id: `area-${id}`, label, type: 'Research area', path: chapterUrl(survey.id, survey.chapters[index].id) });
  });
  for (const [id, label] of Object.entries(curriculum.diseases)) {
    nodes.push({ id: `disease-${id}`, label, type: 'Disease focus', path: `${research}#disease-${id}` });
  }
  for (const [id, ref] of Object.entries(references)) {
    nodes.push({ id: `source-${id}`, label: ref.title, type: 'Resource', path: ref.url });
  }
  for (const course of ordered) {
    const path = courseUrl(course.id);
    nodes.push({ id: course.id, label: courseLabel(course), type: 'Course', path });
    for (const [kind, label] of relations) for (const id of course[kind] ?? []) edge(course.id, id, label);
    for (const id of course.areas ?? []) edge(course.id, `area-${id}`, 'Research area');
    for (const id of course.diseases ?? []) edge(course.id, `disease-${id}`, 'Disease focus');
    for (const id of course.references) edge(course.id, `source-${id}`, 'Cites');
    course.chapters.forEach((chapter, index) => {
      const key = `${course.id}-${chapter.id}`;
      nodes.push({ id: key, label: chapter.title, type: 'Module', path: chapterUrl(course.id, chapter.id) });
      edge(course.id, key, 'Module');
      for (const ref of chapter.references) edge(key, `source-${ref}`, 'Cites');
      if (course.id === curriculum.researchCourse) {
        const area = Object.keys(curriculum.areas)[index];
        if (area) edge(`area-${area}`, key, 'Research module');
      }
    });
  }
  const diseaseLinks = courses.get(curriculum.researchCourse)!.body.matchAll(/name="(disease-[a-z-]+)"[^|]+\| \[[^\]]+\]\(#(area-[a-z-]+)\)/g);
  for (const [, disease, area] of diseaseLinks) edge(area, disease, 'Disease focus');
  const topics = JSON.parse(read('topics.json')) as TopicGroup[];
  const knownNodes = new Set(nodes.map(({ id }) => id));
  for (const topic of topics) {
    const key = `topic-${topic.id}`;
    nodes.push({ id: key, label: topic.label, type: 'Topic', path: `graph/index.html?topic=${topic.id}` });
    for (const subtopic of topic.subtopics) {
      const child = `subtopic-${subtopic.id}`;
      nodes.push({ id: child, label: subtopic.label, type: 'Subtopic', path: `graph/index.html?topic=${topic.id}&subtopic=${subtopic.id}` });
      edge(key, child, 'Subtopic');
      for (const chapter of subtopic.chapters) {
        const id = chapter.replace('/', '-');
        if (!knownNodes.has(id)) throw new Error(`Topic ${subtopic.id} links to a missing chapter ${chapter}`);
        edge(child, id, 'Chapter');
      }
    }
  }
  return { nodes, edges, topics, stages: curriculum.stages };
}

function graphPage() {
  return `<div class="course-heading"><h1>Curriculum graph</h1><p>See the full subject map and trace prerequisite paths across the courses.</p></div>
  <nav class="actions graph-tabs" aria-label="Graph views">
    <a class="button" id="show-overview" href="index.html">Full map</a>
    <a class="button" id="show-topics" href="index.html?view=topic">Topic map</a>
    <a class="button" id="show-connections" href="index.html?view=connections">Course connections</a>
  </nav>
  <section class="map-panel" id="overview-panel" aria-label="Full curriculum map">
    <div class="overview-controls">
      <div class="overview-field"><label for="overview-layer">Show</label><select id="overview-layer">
        <option value="topics">All topics and subtopics</option>
        <option value="courses">All courses and prerequisites</option>
      </select></div>
      <div class="overview-field"><label for="overview-jump">Find a node</label><select id="overview-jump"></select></div>
      <div class="map-zoom" role="group" aria-label="Map zoom">
        <button type="button" class="button" id="overview-zoom-out" aria-label="Zoom out">−</button>
        <button type="button" class="button" id="overview-reset">Fit map</button>
        <button type="button" class="button" id="overview-zoom-in" aria-label="Zoom in">+</button>
      </div>
    </div>
    <p class="overview-key" id="overview-key"></p>
    <div class="overview-canvas" id="overview-canvas"><p>Loading the full map…</p></div>
    <div class="topic-reading overview-reading" id="overview-reading" aria-live="polite"></div>
    <noscript><p class="empty"><a href="../index.html#courses">Open the curriculum index</a></p></noscript>
  </section>
  <section class="map-panel" id="topic-panel" aria-label="Topic map" hidden>
    <div class="graph-controls"><label for="topic-selection">Topic<select id="topic-selection"></select></label></div>
    <div class="topic-canvas" id="topic-canvas"><p>Loading the topic map…</p></div>
    <div class="topic-reading" id="topic-reading" aria-live="polite"></div>
  </section>
  <section class="map-panel graph-panel" id="graph-panel" data-graph="../graph-data.json" hidden>
    <div class="graph-controls">
      <label for="graph-search">Find a node<input type="search" id="graph-search" placeholder="Course code, topic, or source" autocomplete="off"></label>
      <label for="graph-kind">Connections<select id="graph-kind"><option value="">All connections</option></select></label>
    </div>
    <ul id="graph-results" class="graph-results" aria-label="Matching nodes" hidden></ul>
    <div id="graph-stage" class="graph-stage" aria-live="polite"><p>Loading the curriculum graph…</p></div>
    <noscript><p class="empty">The graph needs JavaScript. Use the <a href="../index.html#courses">curriculum index</a> to follow the same course links.</p></noscript>
  </section>`;
}

rmSync(dist, { recursive: true, force: true });
write('index.html', layout('Mastering Neuroscience', './', 'book', book()));
write('graph/index.html', layout('Curriculum graph | Mastering Neuroscience', '../', 'graph', graphPage(), true));
write('graph-data.json', JSON.stringify(graphData()));
write('.nojekyll', '');
ordered.forEach((course, index) => {
  write(courseUrl(course.id), layout(`${courseLabel(course)} | Mastering Neuroscience`, '../../', 'book', coursePage(course, index)));
  const assets = `courses/${course.id}/assets`;
  if (existsSync(join(root, assets))) {
    for (const asset of readdirSync(join(root, assets), { withFileTypes: true })) {
      if (!asset.isFile() || !/\.(svg|png|jpe?g|webp)$/i.test(asset.name)) continue;
      const path = `${assets}/${asset.name}`;
      copy(path, path);
    }
  }
  course.chapters.forEach((chapter, chapterIndex) => {
    write(chapterUrl(course.id, chapter.id), layout(
      `${chapter.title} | ${course.code} | Mastering Neuroscience`, '../../../../', 'book',
      chapterPage(course, chapter, chapterIndex),
    ));
  });
});
copy('src/styles.css', 'assets/styles.css');
const fonts = [
  ['@fontsource-variable/instrument-sans', 'instrument-sans-latin-wght-normal.woff2'],
  ['@fontsource/instrument-serif', 'instrument-serif-latin-400-italic.woff2'],
  ['@fontsource/ibm-plex-mono', 'ibm-plex-mono-latin-400-normal.woff2'],
];
for (const [packageName, file] of fonts) {
  copy(`node_modules/${packageName}/files/${file}`, `assets/fonts/${file}`);
  copy(`node_modules/${packageName}/LICENSE`, `assets/fonts/${packageName.split('/').at(-1)}-LICENSE.txt`);
}
for (const name of ['theme', 'site', 'graph', 'topic-map', 'overview-map', 'graph-svg']) assetScript(name);
const chapterCount = ordered.reduce((sum, course) => sum + course.chapters.length, 0);
console.log(`Built ${ordered.length} courses, ${chapterCount} chapter pages, and the curriculum graph.`);
