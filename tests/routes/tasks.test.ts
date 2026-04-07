import request from 'supertest';
import app from '../../src/app';
import { getDb, resetDb, closeDb } from '../../src/db/client';
import { generateToken } from '../../src/middleware/auth';
import { v4 as uuid } from 'uuid';

let token: string;
let memberId: string;
let projectId: string;

beforeEach(() => {
  resetDb();
  memberId = uuid();
  projectId = uuid();
  const db = getDb();
  db.prepare('INSERT INTO members (id, name, email, role) VALUES (?, ?, ?, ?)').run(
    memberId, 'Test User', 'test@waypoint.dev', 'admin'
  );
  db.prepare('INSERT INTO projects (id, name, description, status) VALUES (?, ?, ?, ?)').run(
    projectId, 'Test Project', 'A test project', 'active'
  );
  token = generateToken(memberId, 'admin');
});

afterAll(() => closeDb());

describe('GET /api/tasks', () => {
  it('requires project_id query param', async () => {
    const res = await request(app)
      .get('/api/tasks')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(400);
  });

  it('returns tasks for a project', async () => {
    const db = getDb();
    db.prepare(
      'INSERT INTO tasks (id, project_id, title, description, status, priority) VALUES (?, ?, ?, ?, ?, ?)'
    ).run(uuid(), projectId, 'Task 1', 'First task', 'todo', 'medium');

    const res = await request(app)
      .get(`/api/tasks?project_id=${projectId}`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(1);
    expect(res.body.data[0].title).toBe('Task 1');
  });
});

describe('POST /api/tasks', () => {
  it('creates a task', async () => {
    const res = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${token}`)
      .send({
        project_id: projectId,
        title: 'New Task',
        description: 'A new task',
        priority: 'high',
      });

    expect(res.status).toBe(201);
    expect(res.body.data.title).toBe('New Task');
    expect(res.body.data.status).toBe('todo');
    expect(res.body.data.priority).toBe('high');
  });

  it('validates required fields', async () => {
    const res = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Missing project_id' });

    expect(res.status).toBe(400);
  });
});

describe('PATCH /api/tasks/:id', () => {
  it('updates task status', async () => {
    const db = getDb();
    const taskId = uuid();
    db.prepare(
      'INSERT INTO tasks (id, project_id, title, status, priority) VALUES (?, ?, ?, ?, ?)'
    ).run(taskId, projectId, 'Original Task', 'todo', 'medium');

    const res = await request(app)
      .patch(`/api/tasks/${taskId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ status: 'in_progress' });

    expect(res.status).toBe(200);
    expect(res.body.data.status).toBe('in_progress');
  });
});

describe('DELETE /api/tasks/:id', () => {
  it('deletes a task', async () => {
    const db = getDb();
    const taskId = uuid();
    db.prepare(
      'INSERT INTO tasks (id, project_id, title, status, priority) VALUES (?, ?, ?, ?, ?)'
    ).run(taskId, projectId, 'To Delete', 'todo', 'low');

    const res = await request(app)
      .delete(`/api/tasks/${taskId}`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(204);
  });

  it('returns 404 for non-existent task', async () => {
    const res = await request(app)
      .delete(`/api/tasks/${uuid()}`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(404);
  });
});
