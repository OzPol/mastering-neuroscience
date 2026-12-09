import type { GraphData, GraphNode } from './model.js';
import { labelLines, svgElement } from './graph-svg.js';

type MapLayer = 'topics' | 'courses';

interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

interface MapNode extends Box {
  id: string;
  label: string;
  type: GraphNode['type'] | 'Root';
}

interface MapLink {
  from: string;
  to: string;
}

interface Scene {
  width: number;
  height: number;
  nodes: MapNode[];
  lines: MapLink[];
  stages?: (Box & { label: string })[];
}

const bounded = (value: number, maximum: number) => Math.max(0, Math.min(value, maximum));

function topicScene(data: GraphData): Scene {
  const width = 1440;
  const rowHeight = 238;
  const half = Math.ceil(data.topics.length / 2);
  const height = half * rowHeight + 20;
  const root: MapNode = { id: 'overview-root', label: 'Neuroscience', type: 'Root', x: width / 2, y: height / 2, width: 182, height: 48 };
  const nodes = [root];
  const lines: MapLink[] = [];
  data.topics.forEach((topic, i) => {
    const side = i < half ? -1 : 1;
    const row = i % half;
    const y = row * rowHeight + rowHeight / 2 + 10;
    const id = `topic-${topic.id}`;
    nodes.push({ id, label: topic.label, type: 'Topic', x: width / 2 + side * 303, y, width: 210, height: 49 });
    lines.push({ from: root.id, to: id });
    topic.subtopics.forEach((subtopic, index) => {
      const child = `subtopic-${subtopic.id}`;
      const childY = y + (index - (topic.subtopics.length - 1) / 2) * 37;
      nodes.push({ id: child, label: subtopic.label, type: 'Subtopic', x: width / 2 + side * 558, y: childY, width: 270, height: 32 });
      lines.push({ from: id, to: child });
    });
  });
  return { width, height, nodes, lines };
}

function courseScene(data: GraphData, graphNodes: Map<string, GraphNode>): Scene {
  const nodes: MapNode[] = [];
  const stages: NonNullable<Scene['stages']> = [];
  const groupWidth = 442;
  const gap = 20;
  const rowHeight = 53;
  const columns = 3;
  let y = gap;

  for (let start = 0; start < data.stages.length; start += columns) {
    const row = data.stages.slice(start, start + columns);
    const heights = row.map((stage) => 65 + Math.ceil(stage.courses.length / 2) * rowHeight);
    row.forEach((stage, col) => {
      const x = gap + col * (groupWidth + gap);
      stages.push({ x, y, width: groupWidth, height: heights[col], label: stage.title });
      stage.courses.forEach((id, index) => {
        const course = graphNodes.get(id)!;
        nodes.push({ id, label: course.label, type: 'Course', x: x + 113 + index % 2 * 216,
          y: y + 67 + Math.floor(index / 2) * rowHeight, width: 204, height: 41 });
      });
    });
    y += Math.max(...heights) + gap;
  }

  const lines = new Map<string, MapLink>();
  for (const edge of data.edges) {
    if (edge.label !== 'Study first' && edge.label !== 'UF prerequisite') continue;
    const from = edge.to;
    const to = edge.from;
    lines.set(`${from} ${to}`, { from, to });
  }
  return { width: columns * groupWidth + (columns + 1) * gap, height: y, nodes, lines: [...lines.values()], stages };
}

function route(from: MapNode, to: MapNode) {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  if (Math.abs(dx) < 125) {
    const direction = Math.sign(dy);
    const y1 = from.y + from.height / 2 * direction;
    const y2 = to.y - to.height / 2 * direction;
    const middle = (y1 + y2) / 2;
    return `M ${from.x} ${y1} C ${from.x} ${middle}, ${to.x} ${middle}, ${to.x} ${y2}`;
  }
  const direction = Math.sign(dx);
  const x1 = from.x + from.width / 2 * direction;
  const x2 = to.x - to.width / 2 * direction;
  const middle = (x1 + x2) / 2;
  return `M ${x1} ${from.y} C ${middle} ${from.y}, ${middle} ${to.y}, ${x2} ${to.y}`;
}

export function showOverview(data: GraphData) {
  const canvas = document.querySelector<HTMLElement>('#overview-canvas')!;
  const reading = document.querySelector<HTMLElement>('#overview-reading')!;
  const legend = document.querySelector<HTMLElement>('#overview-key')!;
  const layerInput = document.querySelector<HTMLSelectElement>('#overview-layer')!;
  const jump = document.querySelector<HTMLSelectElement>('#overview-jump')!;
  const plus = document.querySelector<HTMLButtonElement>('#overview-zoom-in')!;
  const minus = document.querySelector<HTMLButtonElement>('#overview-zoom-out')!;
  const fit = document.querySelector<HTMLButtonElement>('#overview-reset')!;
  const graphNodes = new Map(data.nodes.map((node) => [node.id, node]));
  const incoming = new Map<string, GraphData['edges']>();
  for (const edge of data.edges) {
    const edges = incoming.get(edge.from) ?? [];
    edges.push(edge);
    incoming.set(edge.from, edges);
  }
  const params = new URL(location.href).searchParams;
  let layer: MapLayer = params.get('layer') === 'courses' ? 'courses' : 'topics';
  let selected: string | undefined = params.get('focus') ?? undefined;
  let scene: Scene;
  let svg: SVGSVGElement;
  let viewport: Box;
  let pointById: Map<string, MapNode>;
  let nodeElements: Map<string, SVGGElement>;
  let lineElements: { line: MapLink; element: SVGPathElement }[];
  let drag: { pointer: number; startX: number; startY: number; x: number; y: number } | undefined;

  function showViewport() {
    viewport.x = bounded(viewport.x, scene.width - viewport.width);
    viewport.y = bounded(viewport.y, scene.height - viewport.height);
    svg.setAttribute('viewBox', `${viewport.x} ${viewport.y} ${viewport.width} ${viewport.height}`);
    const zoomed = viewport.width < scene.width - 1;
    svg.classList.toggle('overview-zoomed', zoomed);
    minus.disabled = !zoomed;
    fit.disabled = !zoomed;
    plus.disabled = viewport.width <= scene.width / 5 + 1;
  }

  function zoom(level: number, point?: MapNode) {
    const scale = Math.max(1, Math.min(5, level));
    const width = scene.width / scale;
    const height = scene.height / scale;
    const x = point?.x ?? viewport.x + viewport.width / 2;
    const y = point?.y ?? viewport.y + viewport.height / 2;
    viewport = { x: x - width / 2, y: y - height / 2, width, height };
    showViewport();
  }

  function addLinks(title: string, ids: string[]) {
    const linked = [...new Set(ids)].flatMap((id) => graphNodes.get(id) ?? []);
    if (!linked.length) return;
    const heading = document.createElement('h3');
    heading.textContent = title;
    const list = document.createElement('ul');
    for (const node of linked) {
      const item = document.createElement('li');
      const link = document.createElement('a');
      link.href = `../${node.path}`;
      link.textContent = node.label;
      item.append(link);
      list.append(item);
    }
    reading.append(heading, list);
  }

  function showSelection() {
    const connected = new Set<string>();
    for (const { line, element } of lineElements) {
      const linked = line.from === selected || line.to === selected;
      if (linked) {
        connected.add(line.from);
        connected.add(line.to);
      }
      element.classList.toggle('is-highlighted', linked);
    }
    svg.classList.toggle('has-selection', Boolean(selected));
    for (const [id, group] of nodeElements) {
      group.setAttribute('aria-pressed', String(selected === id));
      group.classList.toggle('is-connected', connected.has(id));
    }
    reading.replaceChildren();
    const node = selected && graphNodes.get(selected);
    if (!node) {
      reading.textContent = 'Select a node on the map or use Find a node to zoom to it.';
      return;
    }
    const title = document.createElement('h2');
    title.textContent = node.label;
    const open = document.createElement('a');
    open.className = 'text-action';
    open.href = `../${node.path}`;
    open.textContent = node.type === 'Course' ? 'Open course →' : 'Open topic map →';
    reading.append(title, open);
    if (node.type === 'Course') {
      addLinks('Prerequisites', scene.lines.filter((line) => line.to === node.id).map((line) => line.from));
      addLinks('Courses that build on this', scene.lines.filter((line) => line.from === node.id).map((line) => line.to));
    } else {
      const edges = incoming.get(node.id) ?? [];
      const labels = node.type === 'Topic' ? ['Subtopics', 'Subtopic'] : ['Chapters', 'Chapter'];
      addLinks(labels[0], edges.filter((edge) => edge.label === labels[1]).map((edge) => edge.to));
    }
  }

  function choose(id: string, center: boolean) {
    const point = pointById.get(id);
    if (!point) return;
    selected = id;
    jump.value = id;
    if (center) zoom(canvas.clientWidth < 680 ? 4 : 2, point);
    updateUrl();
    showSelection();
  }

  function updateUrl() {
    const url = new URL(location.href);
    if (layer === 'courses') url.searchParams.set('layer', layer);
    else url.searchParams.delete('layer');
    if (selected) url.searchParams.set('focus', selected);
    else url.searchParams.delete('focus');
    history.replaceState(null, '', url);
  }

  function renderScene() {
    scene = layer === 'topics' ? topicScene(data) : courseScene(data, graphNodes);
    pointById = new Map(scene.nodes.map((node) => [node.id, node]));
    if (selected && !pointById.has(selected)) selected = undefined;
    const options = scene.nodes.filter(({ type }) => type !== 'Root');
    jump.replaceChildren(new Option('Choose a node', ''), ...options.map(({ label, id }) => new Option(label, id)));
    jump.value = selected ?? '';
    layerInput.value = layer;
    legend.textContent = layer === 'topics'
      ? `${data.topics.length} topics · ${options.length - data.topics.length} subtopics`
      : `${options.length} courses · ${scene.lines.length} prerequisite links. Arrows point toward the course that uses the prerequisite.`;
    svg = svgElement('svg', {
      width: scene.width,
      height: scene.height,
      tabindex: 0,
      role: 'group',
      'aria-label': layer === 'topics' ? 'Full topic and subtopic map' : 'Full course prerequisite map',
    });
    canvas.replaceChildren(svg);
    if (scene.stages) {
      const groups = svgElement('g', { class: 'overview-stages', 'aria-hidden': 'true' });
      for (const { x, y, width, height, label } of scene.stages) {
        groups.append(svgElement('rect', { x, y, width, height, rx: 14 }));
        const text = svgElement('text', { x: x + 15, y: y + 29 });
        text.textContent = label;
        groups.append(text);
      }
      const defs = svgElement('defs', {});
      const arrow = svgElement('marker', { id: 'overview-arrow', viewBox: '0 0 8 8', markerWidth: 5, markerHeight: 5, refX: 7, refY: 4, orient: 'auto' });
      arrow.append(svgElement('path', { d: 'M 0 0 L 8 4 L 0 8 Z', class: 'overview-arrow' }));
      defs.append(arrow);
      svg.append(defs, groups);
    }
    const edgeLayer = svgElement('g', { class: `overview-edges ${layer}`, 'aria-hidden': 'true' });
    lineElements = scene.lines.map((line) => {
      const element = svgElement('path', { d: route(pointById.get(line.from)!, pointById.get(line.to)!) });
      if (layer === 'courses') element.setAttribute('marker-end', 'url(#overview-arrow)');
      edgeLayer.append(element);
      return { line, element };
    });
    svg.append(edgeLayer);
    nodeElements = new Map();
    for (const node of scene.nodes) {
      const group = svgElement('g', { transform: `translate(${node.x} ${node.y})`, class: `overview-node overview-${node.type.toLowerCase()}` });
      const label = svgElement('title', {});
      label.textContent = node.label;
      group.append(label, svgElement('rect', { x: -node.width / 2, y: -node.height / 2, width: node.width, height: node.height, rx: 8 }));
      const text = svgElement('text', { 'text-anchor': 'middle' });
      let lines = labelLines(node.label, node.type === 'Topic' ? 25 : 33);
      if (node.type === 'Course') {
        const [, code, title] = node.label.match(/^([A-Z]{3} \d{4}[A-Z]?) (.+)$/) ?? ['', node.label, ''];
        lines = [code, title.length > 29 ? title.slice(0, 27).trimEnd() + '…' : title];
      }
      lines.forEach((line, i) => {
        const span = svgElement('tspan', { x: 0, y: (i - (lines.length - 1) / 2) * 14 + 4 });
        if (node.type === 'Course' && i === 1) span.setAttribute('class', 'overview-course-title');
        span.textContent = line;
        text.append(span);
      });
      group.append(text);
      if (node.type !== 'Root') {
        group.setAttribute('role', 'button');
        group.setAttribute('tabindex', '0');
        group.setAttribute('aria-label', `${node.type} · ${node.label}`);
        group.addEventListener('click', () => choose(node.id, false));
        group.addEventListener('keydown', (event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            choose(node.id, false);
          }
        });
        nodeElements.set(node.id, group);
      }
      svg.append(group);
    }
    viewport = { x: 0, y: 0, width: scene.width, height: scene.height };
    if (selected) choose(selected, true);
    else {
      showViewport();
      showSelection();
    }

    svg.addEventListener('pointerdown', (event) => {
      const onNode = (event.target as Element).closest('[role="button"]');
      if (viewport.width >= scene.width || onNode || event.button !== 0) return;
      drag = { pointer: event.pointerId, startX: event.clientX, startY: event.clientY, x: viewport.x, y: viewport.y };
      svg.setPointerCapture(event.pointerId);
      svg.classList.add('overview-dragging');
    });
    svg.addEventListener('pointermove', (event) => {
      if (!drag || event.pointerId !== drag.pointer) return;
      const bounds = svg.getBoundingClientRect();
      const ratio = Math.max(viewport.width / bounds.width, viewport.height / bounds.height);
      viewport.x = drag.x - (event.clientX - drag.startX) * ratio;
      viewport.y = drag.y - (event.clientY - drag.startY) * ratio;
      showViewport();
    });
    svg.addEventListener('lostpointercapture', () => {
      drag = undefined;
      svg.classList.remove('overview-dragging');
    });
    svg.addEventListener('keydown', (event) => {
      if (event.target !== svg) return;
      const delta = viewport.width / 8;
      if (event.key === 'ArrowLeft') viewport.x -= delta;
      else if (event.key === 'ArrowRight') viewport.x += delta;
      else if (event.key === 'ArrowUp') viewport.y -= delta;
      else if (event.key === 'ArrowDown') viewport.y += delta;
      else return;
      event.preventDefault();
      showViewport();
    });
  }

  layerInput.addEventListener('change', () => {
    layer = layerInput.value === 'courses' ? 'courses' : 'topics';
    selected = undefined;
    updateUrl();
    renderScene();
  });
  jump.addEventListener('change', () => {
    if (jump.value) choose(jump.value, true);
    else {
      selected = undefined;
      updateUrl();
      showSelection();
    }
  });
  plus.addEventListener('click', () => zoom(scene.width / viewport.width * 1.4));
  minus.addEventListener('click', () => zoom(scene.width / viewport.width / 1.4));
  fit.addEventListener('click', () => zoom(1));
  renderScene();
}
