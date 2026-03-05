export interface Project {
  id: number;
  name: string;
  type: string;
  created_at: string;
}

export interface Document {
  id: number;
  project_id: number;
  name: string;
  status: 'Pending' | 'Processing' | 'Ready';
  created_at: string;
}

export interface Question {
  id: number;
  text: string;
  category: string;
  description: string;
  type: string;
  valid_values: string[];
  handling_logic: string;
  created_at: string;
}

export interface Citation {
  doc: string;
  page: number;
  text: string;
}

export interface Answer {
  id: number;
  project_id: number;
  question_id: number | null;
  text: string;
  confidence: 'High' | 'Medium' | 'Low';
  citations: Citation[];
  created_at: string;
}

export interface Log {
  id: number;
  event: string;
  status: 'Success' | 'Error' | 'Info';
  timestamp: string;
}

export type Role = 'Admin' | 'User';
