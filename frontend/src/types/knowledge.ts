export interface KnowledgeReference {
  id: string;
  documentId: string;
  documentName: string;
  similarity: number;
  context: string;
  relevance: number;
  type: "text" | "table" | "image";
}

export interface KnowledgeGraph {
  nodes: KnowledgeNode[];
  edges: KnowledgeEdge[];
}

export interface KnowledgeNode {
  id: string;
  label: string;
  type: "document" | "concept" | "entity" | "keyword";
  size: number;
  color: string;
}

export interface KnowledgeEdge {
  source: string;
  target: string;
  label: string;
  weight: number;
}
