import app from './app';

const PORT = process.env.PORT || 3001;

app.listen(PORT, () => {
  console.log(`[waypoint-api] Running on http://localhost:${PORT}`);
  console.log(`[waypoint-api] Health check: http://localhost:${PORT}/api/health`);
});
