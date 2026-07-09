import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import routes from './routes';
import { errorMiddleware } from './middlewares/error.middleware';

const app = express();

app.use(helmet());

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Muitas requisições, tente novamente mais tarde.' }
});

app.use('/api', apiLimiter);
app.use(cors({ origin: true, credentials: true })); // Allow cookies
app.use(express.json());
app.use(cookieParser());

app.use('/api', routes);

app.use(errorMiddleware);

export default app;
