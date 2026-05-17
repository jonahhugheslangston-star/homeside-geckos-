import { Router, type IRouter } from "express";
import { eq, and, gte, lte, inArray } from "drizzle-orm";
import { db, geckosTable, inquiriesTable } from "@workspace/db";
import {
  ListGeckosQueryParams,
  CreateGeckoBody,
  GetGeckoParams,
  UpdateGeckoParams,
  UpdateGeckoBody,
  DeleteGeckoParams,
  UpdateGeckoStatusParams,
  UpdateGeckoStatusBody,
  CreateInquiryBody,
  GetShopStatsResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/geckos", async (req, res): Promise<void> => {
  const query = ListGeckosQueryParams.safeParse(req.query);
  if (!query.success) {
    res.status(400).json({ error: query.error.message });
    return;
  }

  const { status, species, minPrice, maxPrice } = query.data;
  const conditions = [];

  if (status) {
    conditions.push(eq(geckosTable.status, status as "available" | "sold" | "reserved"));
  }
  if (species) {
    conditions.push(eq(geckosTable.species, species));
  }
  if (minPrice != null) {
    conditions.push(gte(geckosTable.price, String(minPrice)));
  }
  if (maxPrice != null) {
    conditions.push(lte(geckosTable.price, String(maxPrice)));
  }

  const rows = await db
    .select()
    .from(geckosTable)
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(geckosTable.createdAt);

  const result = rows.map((g) => ({
    ...g,
    price: Number(g.price),
    createdAt: g.createdAt.toISOString(),
  }));

  res.json(result);
});

router.get("/geckos/featured", async (_req, res): Promise<void> => {
  const rows = await db
    .select()
    .from(geckosTable)
    .where(and(eq(geckosTable.featured, true), eq(geckosTable.status, "available")))
    .orderBy(geckosTable.createdAt);

  const result = rows.map((g) => ({
    ...g,
    price: Number(g.price),
    createdAt: g.createdAt.toISOString(),
  }));

  res.json(result);
});

router.get("/geckos/:id", async (req, res): Promise<void> => {
  const params = GetGeckoParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [gecko] = await db
    .select()
    .from(geckosTable)
    .where(eq(geckosTable.id, params.data.id));

  if (!gecko) {
    res.status(404).json({ error: "Gecko not found" });
    return;
  }

  res.json({ ...gecko, price: Number(gecko.price), createdAt: gecko.createdAt.toISOString() });
});

router.post("/geckos", async (req, res): Promise<void> => {
  const parsed = CreateGeckoBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { price, ...rest } = parsed.data;
  const [gecko] = await db
    .insert(geckosTable)
    .values({ ...rest, price: String(price) })
    .returning();

  res.status(201).json({ ...gecko, price: Number(gecko.price), createdAt: gecko.createdAt.toISOString() });
});

router.patch("/geckos/:id", async (req, res): Promise<void> => {
  const params = UpdateGeckoParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateGeckoBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { price, ...rest } = parsed.data;
  const updateData: Record<string, unknown> = { ...rest };
  if (price != null) updateData.price = String(price);

  const [gecko] = await db
    .update(geckosTable)
    .set(updateData)
    .where(eq(geckosTable.id, params.data.id))
    .returning();

  if (!gecko) {
    res.status(404).json({ error: "Gecko not found" });
    return;
  }

  res.json({ ...gecko, price: Number(gecko.price), createdAt: gecko.createdAt.toISOString() });
});

router.delete("/geckos/:id", async (req, res): Promise<void> => {
  const params = DeleteGeckoParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [gecko] = await db
    .delete(geckosTable)
    .where(eq(geckosTable.id, params.data.id))
    .returning();

  if (!gecko) {
    res.status(404).json({ error: "Gecko not found" });
    return;
  }

  res.sendStatus(204);
});

router.patch("/geckos/:id/status", async (req, res): Promise<void> => {
  const params = UpdateGeckoStatusParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateGeckoStatusBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [gecko] = await db
    .update(geckosTable)
    .set({ status: parsed.data.status as "available" | "sold" | "reserved" })
    .where(eq(geckosTable.id, params.data.id))
    .returning();

  if (!gecko) {
    res.status(404).json({ error: "Gecko not found" });
    return;
  }

  res.json({ ...gecko, price: Number(gecko.price), createdAt: gecko.createdAt.toISOString() });
});

router.get("/inquiries", async (_req, res): Promise<void> => {
  const rows = await db
    .select({
      id: inquiriesTable.id,
      geckoId: inquiriesTable.geckoId,
      geckoName: geckosTable.name,
      buyerName: inquiriesTable.buyerName,
      buyerEmail: inquiriesTable.buyerEmail,
      message: inquiriesTable.message,
      createdAt: inquiriesTable.createdAt,
    })
    .from(inquiriesTable)
    .leftJoin(geckosTable, eq(inquiriesTable.geckoId, geckosTable.id))
    .orderBy(inquiriesTable.createdAt);

  res.json(rows.map((r) => ({ ...r, createdAt: r.createdAt.toISOString() })));
});

router.post("/inquiries", async (req, res): Promise<void> => {
  const parsed = CreateInquiryBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const geckoExists = await db
    .select({ id: geckosTable.id, name: geckosTable.name })
    .from(geckosTable)
    .where(eq(geckosTable.id, parsed.data.geckoId));

  if (!geckoExists.length) {
    res.status(404).json({ error: "Gecko not found" });
    return;
  }

  const [inquiry] = await db
    .insert(inquiriesTable)
    .values(parsed.data)
    .returning();

  res.status(201).json({
    ...inquiry,
    geckoName: geckoExists[0].name,
    createdAt: inquiry.createdAt.toISOString(),
  });
});

router.get("/stats", async (_req, res): Promise<void> => {
  const allGeckos = await db.select().from(geckosTable);
  const allInquiries = await db.select().from(inquiriesTable);

  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const recentInquiries = allInquiries.filter((i) => i.createdAt >= sevenDaysAgo).length;

  const stats = {
    totalListings: allGeckos.length,
    available: allGeckos.filter((g) => g.status === "available").length,
    sold: allGeckos.filter((g) => g.status === "sold").length,
    reserved: allGeckos.filter((g) => g.status === "reserved").length,
    totalInquiries: allInquiries.length,
    recentInquiries,
  };

  res.json(GetShopStatsResponse.parse(stats));
});

export default router;
