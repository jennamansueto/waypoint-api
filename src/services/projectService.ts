import { getDb } from '../db/client';
import { Project } from '../types';
import { v4 as uuid } from 'uuid';
import { NotFoundError } from '../middleware/errorHandler';

export function listProjects(): Project[] {
  const db = getDb();
  return db.prepare('SELECT * FROM projects ORDER BY created_at DESC').all() as Project[];
}

export function getProject(id: string): Project {
  const db = getDb();
  const project = db.prepare('SELECT * FROM projects WHERE id = ?').get(id) as Project | undefined;
  if (!project) throw new NotFoundError('Project', id);
  return project;
}

export function createProject(data: { name: string; description: string }): Project {
  const db = getDb();
  const id = uuid();
  const now = new Date().toISOString();

  db.prepare(
    'INSERT INTO projects (id, name, description, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)'
  ).run(id, data.name, data.description, 'active', now, now);

  return getProject(id);
}

export function updateProject(id: string, data: Partial<Pick<Project, 'name' | 'description' | 'status'>>): Project {
  const project = getProject(id);
  const db = getDb();
  const now = new Date().toISOString();

  db.prepare(
    'UPDATE projects SET name = ?, description = ?, status = ?, updated_at = ? WHERE id = ?'
  ).run(
    data.name ?? project.name,
    data.description ?? project.description,
    data.status ?? project.status,
    now,
    id
  );

  return getProject(id);
}
