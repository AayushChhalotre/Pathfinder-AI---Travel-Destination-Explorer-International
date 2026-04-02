import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { destinationsTable } from "@workspace/db/schema";
import { eq, sql } from "drizzle-orm";
import {
  ListDestinationsQueryParams,
  CreateDestinationBody,
  GetDestinationParams,
  MatchDestinationsBody,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/destinations", async (req, res) => {
  try {
    const query = ListDestinationsQueryParams.parse(req.query);
    const destinations = await db.select().from(destinationsTable);

    let filtered = destinations;

    if (query.budget) {
      filtered = filtered.filter((d) => d.budget === query.budget);
    }
    if (query.climate) {
      filtered = filtered.filter((d) => d.climate === query.climate);
    }
    if (query.month) {
      filtered = filtered.filter((d) =>
        (d.bestMonths as number[]).includes(query.month!)
      );
    }
    if (query.vibeIds) {
      const ids = query.vibeIds.split(",").map(Number).filter(Boolean);
      filtered = filtered.filter((d) =>
        ids.some((id) => (d.vibeIds as number[]).includes(id))
      );
    }

    res.json(filtered);
  } catch (err) {
    req.log.error({ err }, "Failed to list destinations");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/destinations", async (req, res) => {
  try {
    const body = CreateDestinationBody.parse(req.body);
    const [destination] = await db
      .insert(destinationsTable)
      .values(body)
      .returning();
    res.status(201).json(destination);
  } catch (err) {
    req.log.error({ err }, "Failed to create destination");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/destinations/match", async (req, res) => {
  try {
    const body = MatchDestinationsBody.parse(req.body);
    const destinations = await db.select().from(destinationsTable);

    const matches = destinations
      .map((dest) => {
        const vibeIds = dest.vibeIds as number[];
        const vibeOverlap = body.vibeIds.filter((id) =>
          vibeIds.includes(id)
        ).length;
        const vibeScore = body.vibeIds.length > 0
          ? (vibeOverlap / body.vibeIds.length) * 60
          : 30;

        let bonusScore = 0;
        const reasons: string[] = [];

        if (body.budget && dest.budget === body.budget) {
          bonusScore += 15;
          reasons.push(`Fits your ${body.budget} travel budget`);
        }
        if (body.climate && dest.climate === body.climate) {
          bonusScore += 10;
          reasons.push(`Has the ${body.climate} climate you crave`);
        }
        if (body.month && (dest.bestMonths as number[]).includes(body.month)) {
          bonusScore += 10;
          reasons.push(`Perfect time of year to visit`);
        }
        if (body.maxFlightHours && dest.flightHours && dest.flightHours <= body.maxFlightHours) {
          bonusScore += 5;
          reasons.push(`Reachable within your travel window`);
        }

        if (vibeOverlap > 0) {
          reasons.push(`Matches ${vibeOverlap} of your selected vibes`);
        }
        if ((dest.safetyScore ?? 0) > 8) {
          reasons.push(`Highly rated for safety`);
        }

        const matchScore = Math.min(100, Math.round(vibeScore + bonusScore));

        let priceEstimate: string | undefined;
        if (dest.avgCostPerDay) {
          priceEstimate = `~$${dest.avgCostPerDay}/day`;
        }

        return {
          destination: dest,
          matchScore,
          matchReasons: reasons,
          weatherHighlight: undefined,
          priceEstimate,
        };
      })
      .filter((m) => m.matchScore > 0)
      .sort((a, b) => b.matchScore - a.matchScore);

    res.json(matches);
  } catch (err) {
    req.log.error({ err }, "Failed to match destinations");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/destinations/:id", async (req, res) => {
  try {
    const { id } = GetDestinationParams.parse({ id: Number(req.params.id) });
    const [destination] = await db
      .select()
      .from(destinationsTable)
      .where(eq(destinationsTable.id, id));

    if (!destination) {
      res.status(404).json({ error: "Destination not found" });
      return;
    }

    res.json(destination);
  } catch (err) {
    req.log.error({ err }, "Failed to get destination");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
