import type { GraphData, GraphEdge, GraphNode } from './model.ts';
import { showTopics } from './topic-map.js';
import { showOverview } from './overview-map.js';

const panel = document.querySelector<HTMLElement>('#graph-panel');
if (panel?.dataset.graph) {
  const stage = panel.querySelector<HTMLElement>('#graph-stage')!;
  try {
    const response = await fetch(panel.dataset.graph);
    if (!response.ok) throw new Error(`Graph data returned ${response.status}`);
    const graph = await response.json() as GraphData;
    const settings = new URL(location.href).searchParams;
    const connections = settings.has('node') || settings.get('view') === 'connections';
    const topic = !connections && (settings.has('topic') || settings.get('view') === 'topic');
    panel.hidden = !connections;
    document.querySelector<HTMLElement>('#topic-panel')!.hidden = !topic;
    document.querySelector<HTMLElement>('#overview-panel')!.hidden = topic || connections;
    if (connections) {
      document.querySelector('#show-connections')?.setAttribute('aria-current', 'page');
      showGraph(panel, stage, graph);
    } else if (topic) {
      document.querySelector('#show-topics')?.setAttribute('aria-current', 'page');
      showTopics(graph);
    } else {
      document.querySelector('#show-overview')?.setAttribute('aria-current', 'page');
      showOverview(graph);
    }
  } catch (error) {
    const fallback = document.createElement('a');
    fallback.href = '../index.html#courses';
    fallback.textContent = 'Browse the curriculum';
    const target = document.querySelector<HTMLElement>('section.map-panel:not([hidden]) div[id$="-canvas"]') ?? stage;
    target.replaceChildren('The graph could not load. ', fallback);
    console.error(error);
  }
}

function showGraph(panel: HTMLElement, stage: HTMLElement, graph: GraphData) {
  const search = panel.querySelector<HTMLInputElement>('#graph-search')!;
  const suggestions = panel.querySelector<HTMLUListElement>('#graph-results')!;
  const kind = panel.querySelector<HTMLSelectElement>('#graph-kind')!;
  const nodeMap = new Map(graph.nodes.map((node) => [node.id, node]));
  let selected = new URL(location.href).searchParams.get('node') ?? '';
  if (!nodeMap.has(selected)) selected = 'gms-6007-fundamentals-of-neuroscience';

  for (const label of [...new Set(graph.edges.map((edge) => edge.label))].sort()) {
    kind.add(new Option(label, label));
  }

  function focus(id: string) {
    if (!nodeMap.has(id)) return;
    selected = id;
    search.value = '';
    suggestions.hidden = true;
    const url = new URL(location.href);
    url.searchParams.set('node', id);
    history.replaceState(null, '', url);
    draw();
  }

  function nodeButton(node: GraphNode, labels: string[]) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'graph-node';
    const caption = document.createElement('small');
    caption.textContent = labels.join(' · ') || node.type;
    const label = document.createElement('strong');
    label.textContent = node.label;
    button.append(caption, label);
    button.addEventListener('click', () => {
      focus(node.id);
      stage.querySelector<HTMLElement>('.graph-focus a')?.focus();
    });
    return button;
  }

  function lane(title: string, edges: GraphEdge[], other: 'from' | 'to') {
    const section = document.createElement('section');
    section.className = 'graph-lane';
    const heading = document.createElement('h2');
    heading.textContent = title;
    section.append(heading);
    const connections = new Map<string, string[]>();
    for (const edge of edges) {
      const labels = connections.get(edge[other]) ?? [];
      if (!labels.includes(edge.label)) labels.push(edge.label);
      connections.set(edge[other], labels);
    }
    for (const [id, labels] of connections) {
      const node = nodeMap.get(id);
      if (node) section.append(nodeButton(node, labels));
    }
    if (!connections.size) {
      const message = document.createElement('p');
      message.textContent = 'No connections';
      section.append(message);
    }
    return section;
  }

  function draw() {
    const node = nodeMap.get(selected)!;
    const edges = graph.edges.filter((edge) => !kind.value || edge.label === kind.value);
    const incoming = lane('Incoming links', edges.filter((edge) => edge.to === selected), 'from');
    const outgoing = lane('Outgoing links', edges.filter((edge) => edge.from === selected), 'to');
    const center = document.createElement('div');
    center.className = 'graph-focus';
    const label = document.createElement('small');
    label.textContent = node.type;
    const title = document.createElement('h2');
    title.textContent = node.label;
    const link = document.createElement('a');
    link.className = 'button';
    link.href = node.path.startsWith('https://') ? node.path : `../${node.path}`;
    link.textContent = node.type === 'Resource' ? 'Open resource →' : 'Open page →';
    center.append(label, title, link);
    stage.replaceChildren(incoming, center, outgoing);
    drawEdges(stage, incoming, center, outgoing);
  }

  function drawEdges(container: HTMLElement, incoming: HTMLElement, center: HTMLElement, outgoing: HTMLElement) {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.classList.add('graph-lines');
    svg.setAttribute('aria-hidden', 'true');
    container.prepend(svg);
    requestAnimationFrame(() => {
      if (!svg.isConnected || !container.clientWidth) return;
      const frame = container.getBoundingClientRect();
      const focusRect = center.getBoundingClientRect();
      svg.setAttribute('viewBox', `0 0 ${frame.width} ${frame.height}`);
      for (const [lane, before] of [[incoming, true], [outgoing, false]] as const) {
        for (const button of lane.querySelectorAll('button')) {
          const rect = button.getBoundingClientRect();
          const fromX = (before ? rect.right : focusRect.right) - frame.left;
          const toX = (before ? focusRect.left : rect.left) - frame.left;
          const fromY = (before ? rect.top + rect.height / 2 : focusRect.top + focusRect.height / 2) - frame.top;
          const toY = (before ? focusRect.top + focusRect.height / 2 : rect.top + rect.height / 2) - frame.top;
          const middle = (fromX + toX) / 2;
          const path = document.createElementNS(ns, 'path');
          path.setAttribute('d', `M ${fromX} ${fromY} C ${middle} ${fromY}, ${middle} ${toY}, ${toX} ${toY}`);
          svg.append(path);
        }
      }
    });
  }

  search.addEventListener('input', () => {
    const query = search.value.toLowerCase().trim().replace(/-/g, ' ');
    suggestions.replaceChildren();
    suggestions.hidden = !query;
    if (!query) return;

    const results = graph.nodes.filter((node) => `${node.label} ${node.type}`.toLowerCase().includes(query));
    for (const node of results.slice(0, 12)) {
      const item = document.createElement('li');
      item.append(nodeButton(node, []));
      suggestions.append(item);
    }
    if (!results.length) {
      const item = document.createElement('li');
      item.textContent = 'No matching nodes';
      suggestions.append(item);
    }
  });
  search.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') suggestions.querySelector('button')?.click();
    if (event.key === 'Escape') suggestions.hidden = true;
  });
  kind.addEventListener('change', draw);
  window.addEventListener('resize', () => {
    const incoming = stage.querySelector<HTMLElement>('.graph-lane:first-of-type');
    const center = stage.querySelector<HTMLElement>('.graph-focus');
    const outgoing = stage.querySelector<HTMLElement>('.graph-lane:last-of-type');
    const svg = stage.querySelector('.graph-lines');
    if (incoming && center && outgoing && svg) {
      svg.remove();
      drawEdges(stage, incoming, center, outgoing);
    }
  });
  draw();
}
