import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import compression from 'compression';
import { connectDB } from './config/db';
import { ENV } from './config/env';
import { buildMarketContext } from './services/openai.service';

import authRoutes from './routes/auth.routes';
import propertyRoutes from './routes/property.routes';
import aiRoutes from './routes/ai.routes';
import neighborhoodRoutes from './routes/neighborhood.routes';
import intelligenceRoutes from './routes/intelligence.routes';

const app = express();

// Connect to Database
connectDB().then(() => {
    // Build AI Market Context dynamically
    buildMarketContext();
});

// Middleware
app.use(helmet());
app.use(cors({ origin: ENV.CLIENT_URL, credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(compression());

if (ENV.NODE_ENV === 'development') {
    app.use(morgan('dev'));
}

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/properties', propertyRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/neighborhoods', neighborhoodRoutes);
app.use('/api/intelligence', intelligenceRoutes);

// Base route
app.get('/', (req: Request, res: Response) => {
    res.json({ message: 'Welcome to NaijaNest AI API' });
});

// Global Error Handler
app.use((err: any, req: Request, res: Response, next: NextFunction) => {
    console.error(err.stack);
    const statusCode = err.statusCode || 500;
    res.status(statusCode).json({
        success: false,
        message: err.message || 'Internal Server Error',
        ...(ENV.NODE_ENV === 'development' && { stack: err.stack }),
    });
});

app.listen(ENV.PORT, () => {
    console.log(`Server running in ${ENV.NODE_ENV} mode on port ${ENV.PORT}`);
});
