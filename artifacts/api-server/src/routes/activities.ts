import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { activitiesTable } from "@workspace/db/schema";
import { eq } from "drizzle-orm";
import { CreateActivityBody } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/destinations/:destinationId/activities", async (req, res) => {
  try {
    const destinationId = Number(req.params.destinationId);
    if (isNaN(destinationId)) {
      res.status(400).json({ error: "Invalid destination ID" });
      return;
    }

    let activities = await db
      .select()
      .from(activitiesTable)
      .where(eq(activitiesTable.destinationId, destinationId));

    const { category } = req.query as { category?: string };
    if (category) {
      activities = activities.filter((a) => a.category === category);
    }

    res.json(activities);
  } catch (err) {
    req.log.error({ err }, "Failed to list activities");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/destinations/:destinationId/activities", async (req, res) => {
  try {
    const destinationId = Number(req.params.destinationId);
    if (isNaN(destinationId)) {
      res.status(400).json({ error: "Invalid destination ID" });
      return;
    }

    const body = CreateActivityBody.parse(req.body);
    const [activity] = await db
      .insert(activitiesTable)
      .values({
        destinationId,
        name: body.name,
        description: body.description,
        category: body.category,
        imageUrl: body.imageUrl,
        address: body.address,
        placeName: body.placeName,
        openingHours: body.openingHours,
        priceRange: body.priceRange,
        durationMinutes: body.durationMinutes,
        tips: body.tips,
        bookingRequired: body.bookingRequired ?? false,
        bookingUrl: body.bookingUrl,
        tags: body.tags,
        lat: body.lat,
        lng: body.lng,
      })
      .returning();

    res.status(201).json(activity);
  } catch (err) {
    req.log.error({ err }, "Failed to create activity");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
