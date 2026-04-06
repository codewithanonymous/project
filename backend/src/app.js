import dotenv from 'dotenv';
import cors from 'cors';
import express from 'express';
import routes from './routes/index.js';
import { notFoundHandler, errorHandler } from './middleware/errorHandler.js';

dotenv.config();

export const app = express();

const allowedOrigin = process.env.CLIENT_ORIGIN || '*';
const corsOptions =
  allowedOrigin === '*'
    ? { origin: '*' }
    : {
        origin: allowedOrigin,
        credentials: true
      };

app.use(cors(corsOptions));
app.use(express.json({ limit: '2mb' }));

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

app.use('/api', routes);
app.use(notFoundHandler);
app.use(errorHandler);
