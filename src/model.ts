export interface GraphNode {
  id: string;
  label: string;
  type: 'Course' | 'Module' | 'Research area' | 'Disease focus' | 'Resource';
  path: string;
}

export interface GraphEdge {
  from: string;
  to: string;
  label: string;
}

export interface GraphData {
  nodes: GraphNode[];
  edges: GraphEdge[];
}
