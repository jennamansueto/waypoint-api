import { getDb, resetDb, closeDb } from '../../src/db/client';
import * as taskService from '../../src/services/taskService';
import { v4 as uuid } from 'uuid';

let projectId: string;
let memberId: string;

beforeEach(() => {
  resetDb();
  projectId = uuid();
  memberId = uuid();
  const db = getDb();
  db.prepare('INSERT INTO members (id, name, email, role) VALUES (?, ?, ?, ?)').run(
    memberId, 'Test User', 'test@waypoint.dev', 'admin'
  );
  db.prepare('INSERT INTO projects (id, name, description, status) VALUES (?, ?, ?, ?)').run(
    projectId, 'Test Project', 'Desc', 'active'
  );
});

afterAll(() => closeDb());

describe('taskService', () => {
  describe('createTask', () => {
    it('creates a task with defaults', () => {
      const task = taskService.createTask({
        project_id: projectId,
        title: 'New Task',
      });

      expect(task.title).toBe('New Task');
      expect(task.status).toBe('todo');
      expect(task.priority).toBe('medium');
      expect(task.assignee_id).toBeNull();
    });

    it('creates a task with assignee', () => {
      const task = taskService.createTask({
        project_id: projectId,
        title: 'Assigned Task',
        assignee_id: memberId,
        priority: 'urgent',
      });

      expect(task.assignee_id).toBe(memberId);
      expect(task.priority).toBe('urgent');
    });
  });

  describe('listTasks', () => {
    it('returns tasks for the given project only', () => {
      const otherProjectId = uuid();
      const db = getDb();
      db.prepare('INSERT INTO projects (id, name, description, status) VALUES (?, ?, ?, ?)').run(
        otherProjectId, 'Other', 'Other', 'active'
      );

      taskService.createTask({ project_id: projectId, title: 'Task A' });
      taskService.createTask({ project_id: otherProjectId, title: 'Task B' });

      const tasks = taskService.listTasks(projectId);
      expect(tasks).toHaveLength(1);
      expect(tasks[0].title).toBe('Task A');
    });
  });

  describe('updateTask', () => {
    it('updates only specified fields', () => {
      const task = taskService.createTask({
        project_id: projectId,
        title: 'Original',
        description: 'Original desc',
      });

      const updated = taskService.updateTask(task.id, { status: 'in_progress' });
      expect(updated.status).toBe('in_progress');
      expect(updated.title).toBe('Original');
      expect(updated.description).toBe('Original desc');
    });
  });

  describe('deleteTask', () => {
    it('throws for non-existent task', () => {
      expect(() => taskService.deleteTask(uuid())).toThrow();
    });
  });
});
