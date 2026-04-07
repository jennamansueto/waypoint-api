import { getDb } from './client';
import { v4 as uuid } from 'uuid';

const db = getDb();

const members = [
  { id: uuid(), name: 'Sarah Chen', email: 'sarah@waypoint.dev', role: 'admin', avatar_url: null },
  { id: uuid(), name: 'James Rodriguez', email: 'james@waypoint.dev', role: 'member', avatar_url: null },
  { id: uuid(), name: 'Priya Patel', email: 'priya@waypoint.dev', role: 'member', avatar_url: null },
  { id: uuid(), name: 'Alex Kim', email: 'alex@waypoint.dev', role: 'viewer', avatar_url: null },
];

const insertMember = db.prepare(
  'INSERT INTO members (id, name, email, role, avatar_url) VALUES (?, ?, ?, ?, ?)'
);
for (const m of members) {
  insertMember.run(m.id, m.name, m.email, m.role, m.avatar_url);
}

const projects = [
  { id: uuid(), name: 'Platform Redesign', description: 'Redesign the customer-facing dashboard with new component library', status: 'active' },
  { id: uuid(), name: 'API v2 Migration', description: 'Migrate REST endpoints to v2 with improved pagination and filtering', status: 'active' },
  { id: uuid(), name: 'Mobile App Launch', description: 'Ship the first version of the Waypoint mobile companion app', status: 'active' },
];

const insertProject = db.prepare(
  'INSERT INTO projects (id, name, description, status) VALUES (?, ?, ?, ?)'
);
for (const p of projects) {
  insertProject.run(p.id, p.name, p.description, p.status);
}

const taskStatuses = ['todo', 'in_progress', 'done'] as const;
const priorities = ['low', 'medium', 'high', 'urgent'] as const;

const taskTemplates = [
  { title: 'Set up design tokens', description: 'Define color palette, typography scale, and spacing tokens in the new system' },
  { title: 'Build navigation component', description: 'Create responsive sidebar nav with collapsible sections' },
  { title: 'Implement search API', description: 'Add full-text search across projects and tasks with pagination' },
  { title: 'Write onboarding flow tests', description: 'Cover the new user onboarding wizard with integration tests' },
  { title: 'Configure CI pipeline', description: 'Set up GitHub Actions for lint, test, and deploy stages' },
  { title: 'Add error boundary', description: 'Wrap top-level routes with React error boundaries and fallback UI' },
  { title: 'Database index optimization', description: 'Add composite indexes for common query patterns on tasks table' },
  { title: 'Implement webhook retry logic', description: 'Add exponential backoff for failed webhook deliveries' },
  { title: 'Design empty states', description: 'Create illustrations and copy for empty project/task list states' },
  { title: 'Set up monitoring alerts', description: 'Configure Datadog alerts for API latency p99 and error rate thresholds' },
  { title: 'Build member invite flow', description: 'Allow admins to invite new members via email with role selection' },
  { title: 'Add keyboard shortcuts', description: 'Implement Cmd+K command palette and task-level keyboard shortcuts' },
];

const insertTask = db.prepare(
  'INSERT INTO tasks (id, project_id, title, description, status, priority, assignee_id) VALUES (?, ?, ?, ?, ?, ?, ?)'
);

for (const project of projects) {
  const taskCount = 3 + Math.floor(Math.random() * 3);
  for (let i = 0; i < taskCount; i++) {
    const template = taskTemplates[(projects.indexOf(project) * 4 + i) % taskTemplates.length];
    insertTask.run(
      uuid(),
      project.id,
      template.title,
      template.description,
      taskStatuses[i % taskStatuses.length],
      priorities[i % priorities.length],
      members[i % members.length].id
    );
  }
}

console.log('Seed complete:');
console.log(`  ${members.length} members`);
console.log(`  ${projects.length} projects`);
console.log(`  ${db.prepare('SELECT COUNT(*) as count FROM tasks').get() as { count: number }} tasks`);
