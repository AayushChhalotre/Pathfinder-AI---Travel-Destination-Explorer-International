import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { tripsTable, destinationsTable } from "@workspace/db/schema";
import { eq } from "drizzle-orm";
import {
  CreateTripBody,
  GetTripParams,
  DeleteTripParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/trips", async (req, res) => {
  try {
    const trips = await db.select().from(tripsTable);
    const tripsWithDestinations = await Promise.all(
      trips.map(async (trip) => {
        const [destination] = await db
          .select()
          .from(destinationsTable)
          .where(eq(destinationsTable.id, trip.destinationId));
        return { ...trip, destination };
      })
    );
    res.json(tripsWithDestinations);
  } catch (err) {
    req.log.error({ err }, "Failed to list trips");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/trips", async (req, res) => {
  try {
    const body = CreateTripBody.parse(req.body);
    const [trip] = await db
      .insert(tripsTable)
      .values({
        destinationId: body.destinationId,
        name: body.name,
        notes: body.notes,
        status: body.status,
        vibeIds: body.vibeIds,
      })
      .returning();

    const [destination] = await db
      .select()
      .from(destinationsTable)
      .where(eq(destinationsTable.id, trip.destinationId));

    res.status(201).json({ ...trip, destination });
  } catch (err) {
    req.log.error({ err }, "Failed to create trip");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/trips/:id", async (req, res) => {
  try {
    const { id } = GetTripParams.parse({ id: Number(req.params.id) });
    const [trip] = await db
      .select()
      .from(tripsTable)
      .where(eq(tripsTable.id, id));

    if (!trip) {
      res.status(404).json({ error: "Trip not found" });
      return;
    }

    const [destination] = await db
      .select()
      .from(destinationsTable)
      .where(eq(destinationsTable.id, trip.destinationId));

    res.json({ ...trip, destination });
  } catch (err) {
    req.log.error({ err }, "Failed to get trip");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/trips/:id", async (req, res) => {
  try {
    const { id } = DeleteTripParams.parse({ id: Number(req.params.id) });
    await db.delete(tripsTable).where(eq(tripsTable.id, id));
    res.status(204).send();
  } catch (err) {
    req.log.error({ err }, "Failed to delete trip");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
