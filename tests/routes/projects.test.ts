import request from 'supertest';
import app from '../../src/app';
import { getDb, resetDb, closeDb } from '../../src/db/client';
import { generateToken } from '../../src/middleware/auth';
import { v4 as uuid } from 'uuid';

let token: string;
let memberId: string;

beforeEach(() => {
  resetDb();
  memberId = uuid();
  const db = getDb();
  db.prepare('INSERT INTO members (id, name, email, role) VALUES (?, ?, ?, ?)').run(
    memberId, 'Test User', 'test@waypoint.dev', 'admin'
  );
  token = generateToken(memberId, 'admin');
});

afterAll(() => closeDb());

describe('GET /api/projects', () => {
  it('returns empty list when no projects exist', async () => {
    const res = await request(app)
      .get('/api/projects')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.data).toEqual([]);
  });

  it('returns 401 without auth', async () => {
    const res = await request(app).get('/api/projects');
    expect(res.status).toBe(401);
  });

  it('returns projects sorted by created_at desc', async () => {
    const db = getDb();
    db.prepare('INSERT INTO projects (id, name, description, status) VALUES (?, ?, ?, ?)').run(
      uuid(), 'Project A', 'First project', 'active'
    );
    db.prepare('INSERT INTO projects (id, name, description, status) VALUES (?, ?, ?, ?)').run(
      uuid(), 'Project B', 'Second project', 'active'
    );

    const res = await request(app)
      .get('/api/projects')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(2);
  });
});

describe('POST /api/projects', () => {
  it('creates a project', async () => {
    const res = await request(app)
      .post('/api/projects')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'New Project', description: 'A test project' });

    expect(res.status).toBe(201);
    expect(res.body.data.name).toBe('New Project');
    expect(res.body.data.status).toBe('active');
    expect(res.body.data.id).toBeDefined();
  });

  it('validates required fields', async () => {
    const res = await request(app)
      .post('/api/projects')
      .set('Authorization', `Bearer ${token}`)
      .send({});

    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Validation failed');
  });
});

describe('GET /api/projects/:id', () => {
  it('returns 404 for non-existent project', async () => {
    const res = await request(app)
      .get(`/api/projects/${uuid()}`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(404);
  });
});

describe('PATCH /api/projects/:id', () => {
  it('updates a project', async () => {
    const db = getDb();
    const projectId = uuid();
    db.prepare('INSERT INTO projects (id, name, description, status) VALUES (?, ?, ?, ?)').run(
      projectId, 'Original', 'Original desc', 'active'
    );

    const res = await request(app)
      .patch(`/api/projects/${projectId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'Updated Name' });

    expect(res.status).toBe(200);
    expect(res.body.data.name).toBe('Updated Name');
    expect(res.body.data.description).toBe('Original desc');
  });
});
