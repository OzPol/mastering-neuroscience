import type { GraphData, TopicBranch } from './model.js';

const svgNS = 'http://www.w3.org/2000/svg';

function svgElement<K extends keyof SVGElementTagNameMap>(tag: K, attributes: Record<string, string | number>) {
  const node = document.createElementNS(svgNS, tag);
  for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, String(value));
  return node;
}

function labelLines(label: string, length: number) {
  const lines: string[] = [];
  let line = '';
  for (const word of label.split(' ')) {
    if (line.length + word.length + 1 > length && line) {
      lines.push(line);
      line = '';
    }
    line = line ? `${line} ${word}` : word;
  }
  if (line) lines.push(line);
  return lines;
}

export function showTopics(data: GraphData) {
  const select = document.querySelector<HTMLSelectElement>('#topic-selection')!;
  const canvas = document.querySelector<HTMLElement>('#topic-canvas')!;
  const reading = document.querySelector<HTMLElement>('#topic-reading')!;
  const nodes = new Map(data.nodes.map((node) => [node.id, node]));
  const params = new URL(location.href).searchParams;
  let activeTopic = data.topics.find((topic) => topic.id === params.get('topic')) ?? data.topics[0];
  let activeBranch = activeTopic.subtopics.find((branch) => branch.id === params.get('subtopic'));
  for (const topic of data.topics) select.add(new Option(topic.label, topic.id));
  select.value = activeTopic.id;

  function showReading(branch?: TopicBranch) {
    reading.replaceChildren();
    if (!branch) {
      const hint = document.createElement('p');
      hint.textContent = 'Select a subtopic node to see its chapters.';
      reading.append(hint);
      return;
    }
    const heading = document.createElement('h2');
    heading.textContent = branch.label;
    const list = document.createElement('ul');
    for (const key of branch.chapters) {
      const chapter = nodes.get(key.replace('/', '-'))!;
      const course = nodes.get(key.split('/')[0])!;
      const item = document.createElement('li');
      const link = document.createElement('a');
      link.href = `../${chapter.path}`;
      link.textContent = chapter.label;
      const note = document.createElement('span');
      note.textContent = course.label;
      item.append(link, note);
      list.append(item);
    }
    reading.append(heading, list);
  }

  function updateUrl() {
    const url = new URL(location.href);
    url.searchParams.set('topic', activeTopic.id);
    if (activeBranch) url.searchParams.set('subtopic', activeBranch.id);
    else url.searchParams.delete('subtopic');
    history.replaceState(null, '', url);
  }

  function draw() {
    const compact = canvas.clientWidth < 650;
    const width = compact ? 360 : 860;
    const columns = compact ? 2 : Math.min(activeTopic.subtopics.length, 3);
    const cell = width / columns;
    const nodeWidth = Math.min(cell - (compact ? 18 : 48), compact ? 155 : 220);
    const nodeHeight = compact ? 76 : 66;
    const rows = Math.ceil(activeTopic.subtopics.length / columns);
    const height = 151 + rows * (nodeHeight + 26);
    const svg = svgElement('svg', { viewBox: `0 0 ${width} ${height}`, role: 'group', 'aria-label': `${activeTopic.label} and its subtopics` });
    const parentX = width / 2;
    const parentY = 58;
    const nodesLayer = svgElement('g', {});
    const lines = svgElement('g', { class: 'topic-lines', 'aria-hidden': 'true' });
    svg.append(lines, nodesLayer);

    function drawNode(label: string, role: 'Topic' | 'Subtopic', x: number, y: number, branch?: TopicBranch) {
      const group = svgElement('g', { transform: `translate(${x} ${y})`, class: branch ? 'topic-child' : 'topic-parent' });
      if (branch) {
        group.setAttribute('role', 'button');
        group.setAttribute('tabindex', '0');
        group.setAttribute('aria-label', `Subtopic · ${label}`);
        group.setAttribute('aria-pressed', String(activeBranch?.id === branch.id));
        const open = () => {
          activeBranch = branch;
          updateUrl();
          for (const node of nodesLayer.querySelectorAll('[aria-pressed]')) node.setAttribute('aria-pressed', String(node === group));
          showReading(activeBranch);
        };
        group.addEventListener('click', open);
        group.addEventListener('keydown', (event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            open();
          }
        });
      }
      const boxWidth = branch ? nodeWidth : compact ? 244 : 290;
      const boxHeight = branch ? nodeHeight : 66;
      const box = svgElement('rect', { x: -boxWidth / 2, y: -boxHeight / 2, width: boxWidth, height: boxHeight, rx: 10 });
      const tag = svgElement('text', { x: 0, y: -boxHeight / 2 + 18, 'text-anchor': 'middle', class: 'topic-kind' });
      tag.textContent = role;
      const labelText = svgElement('text', { x: 0, y: -boxHeight / 2 + 38, 'text-anchor': 'middle', class: 'topic-label' });
      labelLines(label, branch ? (compact ? 19 : 28) : 31).forEach((line, index) => {
        const span = svgElement('tspan', { x: 0, dy: index ? 15 : 0 });
        span.textContent = line;
        labelText.append(span);
      });
      group.append(box, tag, labelText);
      nodesLayer.append(group);
    }

    drawNode(activeTopic.label, 'Topic', parentX, parentY);
    activeTopic.subtopics.forEach((branch, i) => {
      const row = Math.floor(i / columns);
      const remainder = activeTopic.subtopics.length - row * columns;
      const inRow = Math.min(columns, remainder);
      const x = width / 2 + ((i % columns) - (inRow - 1) / 2) * cell;
      const y = 151 + row * (nodeHeight + 26);
      const top = y - nodeHeight / 2;
      const line = svgElement('path', { d: `M ${parentX} ${parentY + 32} C ${parentX} ${parentY + 54}, ${x} ${top - 20}, ${x} ${top}` });
      lines.append(line);
      drawNode(branch.label, 'Subtopic', x, y, branch);
    });
    canvas.replaceChildren(svg);
  }

  select.addEventListener('change', () => {
    activeTopic = data.topics.find((topic) => topic.id === select.value)!;
    activeBranch = undefined;
    updateUrl();
    draw();
    showReading();
  });
  new ResizeObserver(draw).observe(canvas);
  draw();
  showReading(activeBranch);
}
