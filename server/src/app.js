import express from 'express';
const app = express();
app.disable('x-powered-by');
app.use((_req, res) =>
  res
    .status(404)
    .json({ success: false, message: 'Route not found', errors: [] }),
);
export default app;
