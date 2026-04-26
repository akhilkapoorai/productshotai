import { Router, type IRouter } from "express";
import healthRouter from "./health";
import analyzeRouter from "./analyze";
import generateRouter from "./generate";
import examplesRouter from "./examples";

const router: IRouter = Router();

router.use(healthRouter);
router.use(analyzeRouter);
router.use(generateRouter);
router.use(examplesRouter);

export default router;
