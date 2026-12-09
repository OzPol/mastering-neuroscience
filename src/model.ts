export interface GraphNode {
  id: string;
  label: string;
  type: 'Course' | 'Module' | 'Topic' | 'Subtopic' | 'Research area' | 'Disease focus' | 'Resource';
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
  topics: TopicGroup[];
  stages: { id: string; title: string; courses: string[] }[];
}

export interface TopicGroup {
  id: string;
  label: string;
  subtopics: TopicBranch[];
}

export interface TopicBranch {
  id: string;
  label: string;
  chapters: string[];
}
