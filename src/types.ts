export interface Project {
  id: string;
  name: string;
  description: string;
  status: 'active' | 'archived' | 'completed';
  created_at: string;
  updated_at: string;
}

export interface Task {
  id: string;
  project_id: string;
  title: string;
  description: string;
  status: 'todo' | 'in_progress' | 'done';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  assignee_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface Member {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'member' | 'viewer';
  avatar_url: string | null;
  created_at: string;
}

export interface Comment {
  id: string;
  task_id: string;
  author_id: string;
  body: string;
  created_at: string;
  updated_at: string;
}

export interface ActivityEvent {
  id: string;
  project_id: string;
  actor_id: string;
  action: string;
  entity_type: 'task' | 'comment' | 'project' | 'member';
  entity_id: string;
  metadata: Record<string, unknown>;
  created_at: string;
}

export interface WebhookEvent {
  event: string;
  timestamp: string;
  payload: Record<string, unknown>;
}
