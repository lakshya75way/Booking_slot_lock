import express from "express";
import cors from "cors";
import slotRoutes from "./routes/slot.routes";
import { errorMiddleware } from "./middlewares/error.middleware";

const app = express();

app.use(cors());
app.use(express.json());

app.use("/slots", slotRoutes);

app.get("/health", (req, res) => res.json({ status: "OK" }));

app.use(errorMiddleware);

export default app;
