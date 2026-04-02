import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { destinationsTable, tripsTable, vibesTable } from "@workspace/db/schema";
import { desc, sql } from "drizzle-orm";
import { GetSeasonalPicksQueryParams } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/explore/trending", async (req, res) => {
  try {
    const destinations = await db
      .select()
      .from(destinationsTable)
      .orderBy(desc(destinationsTable.trendScore))
      .limit(8);

    const momentum = ["rising", "hot", "steady"] as const;
    const trending = destinations.map((dest, i) => ({
      destination: dest,
      trendScore: dest.trendScore ?? 50,
      momentum: momentum[i % 3],
      savedCount: dest.savedCount ?? 0,
    }));

    res.json(trending);
  } catch (err) {
    req.log.error({ err }, "Failed to get trending destinations");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/explore/summary", async (req, res) => {
  try {
    const [{ count: totalDestinations }] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(destinationsTable);

    const trips = await db.select().from(tripsTable);
    const totalTrips = trips.length;
    const wishlistCount = trips.filter((t) => t.status === "wishlist").length;

    const vibeFrequency = new Map<number, number>();
    trips.forEach((trip) => {
      (trip.vibeIds as number[]).forEach((id) => {
        vibeFrequency.set(id, (vibeFrequency.get(id) ?? 0) + 1);
      });
    });

    let topVibeId = 1;
    let topVibeCount = 0;
    vibeFrequency.forEach((count, id) => {
      if (count > topVibeCount) {
        topVibeCount = count;
        topVibeId = id;
      }
    });

    const vibes = await db.select().from(vibesTable);
    const topVibe = vibes.find((v) => v.id === topVibeId);

    const allDests = await db.select().from(destinationsTable);
    const mostSaved = allDests.reduce(
      (top, d) => (!top || (d.savedCount ?? 0) > (top.savedCount ?? 0) ? d : top),
      allDests[0]
    );

    res.json({
      totalDestinations,
      totalTrips,
      wishlistCount,
      topVibeCategory: topVibe?.category ?? "adventure",
      mostSavedDestination: mostSaved?.name ?? "Kyoto, Japan",
    });
  } catch (err) {
    req.log.error({ err }, "Failed to get explore summary");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/explore/seasonal", async (req, res) => {
  try {
    const query = GetSeasonalPicksQueryParams.parse(req.query);
    const currentMonth = query.month ?? new Date().getMonth() + 1;

    const destinations = await db.select().from(destinationsTable);
    const seasonal = destinations
      .filter((d) => (d.bestMonths as number[]).includes(currentMonth))
      .slice(0, 6);

    res.json(seasonal);
  } catch (err) {
    req.log.error({ err }, "Failed to get seasonal picks");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
