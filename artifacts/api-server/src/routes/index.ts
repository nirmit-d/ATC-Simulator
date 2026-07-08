import { Router, type IRouter } from "express";
import healthRouter from "./health";
import scoresRouter from "./scores";
import chatRouter from "./chat";

const router: IRouter = Router();

router.use(healthRouter);
router.use(scoresRouter);
router.use(chatRouter);

export default router;
