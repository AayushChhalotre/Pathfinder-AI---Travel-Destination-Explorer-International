import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { itineraryItemsTable, activitiesTable } from "@workspace/db/schema";
import { eq } from "drizzle-orm";
import {
  AddItineraryItemBody,
  UpdateItineraryItemBody,
  DeleteItineraryItemParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/trips/:tripId/itinerary", async (req, res) => {
  try {
    const tripId = Number(req.params.tripId);
    if (isNaN(tripId)) {
      res.status(400).json({ error: "Invalid trip ID" });
      return;
    }

    const items = await db
      .select()
      .from(itineraryItemsTable)
      .where(eq(itineraryItemsTable.tripId, tripId));

    const itemsWithActivity = await Promise.all(
      items.map(async (item) => {
        if (item.activityId) {
          const [activity] = await db
            .select()
            .from(activitiesTable)
            .where(eq(activitiesTable.id, item.activityId));
          return { ...item, activity };
        }
        return { ...item, activity: undefined };
      })
    );

    const sorted = itemsWithActivity.sort(
      (a, b) => a.dayNumber - b.dayNumber || a.orderIndex - b.orderIndex
    );

    res.json(sorted);
  } catch (err) {
    req.log.error({ err }, "Failed to get itinerary");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/trips/:tripId/itinerary", async (req, res) => {
  try {
    const tripId = Number(req.params.tripId);
    if (isNaN(tripId)) {
      res.status(400).json({ error: "Invalid trip ID" });
      return;
    }

    const body = AddItineraryItemBody.parse(req.body);
    const [item] = await db
      .insert(itineraryItemsTable)
      .values({
        tripId,
        dayNumber: body.dayNumber,
        orderIndex: body.orderIndex,
        title: body.title,
        notes: body.notes,
        startTime: body.startTime,
        endTime: body.endTime,
        activityId: body.activityId,
        postIds: body.postIds ?? [],
      })
      .returning();

    let activity;
    if (item.activityId) {
      const [act] = await db
        .select()
        .from(activitiesTable)
        .where(eq(activitiesTable.id, item.activityId));
      activity = act;
    }

    res.status(201).json({ ...item, activity });
  } catch (err) {
    req.log.error({ err }, "Failed to add itinerary item");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.put("/itinerary/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (isNaN(id)) {
      res.status(400).json({ error: "Invalid ID" });
      return;
    }

    const body = UpdateItineraryItemBody.parse(req.body);

    const [item] = await db
      .update(itineraryItemsTable)
      .set({
        ...(body.dayNumber !== undefined ? { dayNumber: body.dayNumber } : {}),
        ...(body.orderIndex !== undefined ? { orderIndex: body.orderIndex } : {}),
        ...(body.title !== undefined ? { title: body.title } : {}),
        ...(body.notes !== undefined ? { notes: body.notes } : {}),
        ...(body.startTime !== undefined ? { startTime: body.startTime } : {}),
        ...(body.endTime !== undefined ? { endTime: body.endTime } : {}),
        ...(body.activityId !== undefined ? { activityId: body.activityId } : {}),
        ...(body.postIds !== undefined ? { postIds: body.postIds } : {}),
      })
      .where(eq(itineraryItemsTable.id, id))
      .returning();

    if (!item) {
      res.status(404).json({ error: "Item not found" });
      return;
    }

    let activity;
    if (item.activityId) {
      const [act] = await db
        .select()
        .from(activitiesTable)
        .where(eq(activitiesTable.id, item.activityId));
      activity = act;
    }

    res.json({ ...item, activity });
  } catch (err) {
    req.log.error({ err }, "Failed to update itinerary item");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/itinerary/:id", async (req, res) => {
  try {
    const { id } = DeleteItineraryItemParams.parse({ id: Number(req.params.id) });
    await db.delete(itineraryItemsTable).where(eq(itineraryItemsTable.id, id));
    res.status(204).send();
  } catch (err) {
    req.log.error({ err }, "Failed to delete itinerary item");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
