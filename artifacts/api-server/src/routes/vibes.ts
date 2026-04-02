import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { vibesTable } from "@workspace/db/schema";

const router: IRouter = Router();

router.get("/vibes", async (req, res) => {
  try {
    const vibes = await db.select().from(vibesTable);
    res.json(vibes);
  } catch (err) {
    req.log.error({ err }, "Failed to list vibes");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
