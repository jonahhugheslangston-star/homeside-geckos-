import { Router, type IRouter } from "express";

const router: IRouter = Router();

router.post("/auth/admin-login", (req, res): void => {
  const { password } = req.body as { password?: string };
  const adminPassword = process.env.ADMIN_PASSWORD;

  if (!adminPassword) {
    req.log.error("ADMIN_PASSWORD env var not set");
    res.status(500).json({ error: "Server misconfiguration" });
    return;
  }

  if (!password || password !== adminPassword) {
    res.status(401).json({ error: "Incorrect password" });
    return;
  }

  res.json({ ok: true });
});

export default router;
