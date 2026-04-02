import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { socialPostsTable } from "@workspace/db/schema";
import { eq } from "drizzle-orm";
import {
  CreateDestinationPostBody,
  DeletePostParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/destinations/:destinationId/posts", async (req, res) => {
  try {
    const destinationId = Number(req.params.destinationId);
    if (isNaN(destinationId)) {
      res.status(400).json({ error: "Invalid destination ID" });
      return;
    }

    let posts = await db
      .select()
      .from(socialPostsTable)
      .where(eq(socialPostsTable.destinationId, destinationId));

    const { platform, activityTag } = req.query as {
      platform?: string;
      activityTag?: string;
    };

    if (platform) {
      posts = posts.filter((p) => p.platform === platform);
    }
    if (activityTag) {
      posts = posts.filter((p) =>
        (p.activityTags as string[]).includes(activityTag)
      );
    }

    res.json(posts);
  } catch (err) {
    req.log.error({ err }, "Failed to list posts");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/destinations/:destinationId/posts", async (req, res) => {
  try {
    const destinationId = Number(req.params.destinationId);
    if (isNaN(destinationId)) {
      res.status(400).json({ error: "Invalid destination ID" });
      return;
    }

    const body = CreateDestinationPostBody.parse(req.body);
    const [post] = await db
      .insert(socialPostsTable)
      .values({
        destinationId,
        platform: body.platform,
        url: body.url,
        title: body.title,
        description: body.description,
        creatorName: body.creatorName,
        creatorHandle: body.creatorHandle,
        thumbnailUrl: body.thumbnailUrl,
        placeName: body.placeName,
        activityTags: body.activityTags,
        postedAt: body.postedAt ? new Date(body.postedAt) : null,
        likeCount: body.likeCount,
        viewCount: body.viewCount,
      })
      .returning();

    res.status(201).json(post);
  } catch (err) {
    req.log.error({ err }, "Failed to create post");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/posts/:id", async (req, res) => {
  try {
    const { id } = DeletePostParams.parse({ id: Number(req.params.id) });
    await db.delete(socialPostsTable).where(eq(socialPostsTable.id, id));
    res.status(204).send();
  } catch (err) {
    req.log.error({ err }, "Failed to delete post");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
