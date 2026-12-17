import express from "express";
import userRouter from './interfaces/http/user/userRoutes.js';
import linkRouter from './interfaces/http/links/linkRoutes.js';
import analyticsRouter from './interfaces/http/analytics/analyticsRoutes.js';
import blockRouter from './interfaces/http/blocks/blockRoutes.js';
import mediaRouter from './interfaces/http/media/mediaRoutes.js';
import shareRouter from './interfaces/http/share/shareRoutes.js';
import { clientPages } from './interfaces/http/share/clientPages.js';
import cors from "cors";
import { errorMiddleware } from "./interfaces/http/middlewares/errorMiddleware.js";

const app = express();

app.use(
    cors({
        origin: ["http://localhost:5173", "http://127.0.0.1:5173"],
    })
);

app.use(express.json());

app.get("/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Orbfolio API is running"
    });
});
app.use('/users',userRouter);
app.use('/links',linkRouter);
app.use('/analytics',analyticsRouter);
app.use('/blocks',blockRouter);
app.use('/media',mediaRouter);
app.use('/share', shareRouter);

// Production: serve the built web app with share tags on public pages (see clientPages).
if (process.env.CLIENT_DIST_DIR) app.use(clientPages(process.env.CLIENT_DIST_DIR));

app.use(errorMiddleware)

export default app;