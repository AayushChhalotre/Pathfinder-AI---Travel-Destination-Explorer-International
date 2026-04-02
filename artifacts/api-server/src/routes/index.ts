import { Router, type IRouter } from "express";
import healthRouter from "./health";
import vibesRouter from "./vibes";
import destinationsRouter from "./destinations";
import tripsRouter from "./trips";
import exploreRouter from "./explore";

const router: IRouter = Router();

router.use(healthRouter);
router.use(vibesRouter);
router.use(destinationsRouter);
router.use(tripsRouter);
router.use(exploreRouter);

export default router;
