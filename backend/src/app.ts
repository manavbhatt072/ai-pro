import cors from "cors";
import express from "express";
import { healthRouter } from "./routes/health";
import { notFound } from "./middleware/notFound";
import { errorHandler } from "./middleware/errorHandler";

export const app = express();

app.use(cors());
app.use(express.json());

app.use("/healthz", healthRouter);

app.use(notFound);
app.use(errorHandler);
