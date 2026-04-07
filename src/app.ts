import express from 'express';
import cors from 'cors';
import projectRoutes from './routes/projects';
import taskRoutes from './routes/tasks';
import memberRoutes from './routes/members';
import commentRoutes from './routes/comments';
import healthRoutes from './routes/health';
import { errorHandler } from './middleware/errorHandler';

const app = express();

app.use(cors());
app.use(express.json());

// Health check (no auth)
app.use('/api', healthRoutes);

// API routes
app.use('/api/projects', projectRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/members', memberRoutes);
app.use('/api', commentRoutes);

// Error handling
app.use(errorHandler);

export default app;
