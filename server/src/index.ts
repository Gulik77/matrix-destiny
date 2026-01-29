import "dotenv/config";
import express from "express";
import cors from "cors";
import path from "path";
import multer from "multer";
import fs from "fs";
import crypto from "crypto";
import { fileURLToPath } from "url";
import { query } from "./db/index.js";
import {
  comparePassword,
  hashPassword,
  requireAdmin,
  requireAuth,
  signAccessToken,
  signRefreshToken,
} from "./auth.js";
import { extractTextFromImage, parseNumbers } from "./services/ocr.js";
import { buildAnalysis } from "./services/llm.js";
import {
  paypalClient,
  createSubscriptionRequest,
  getSubscriptionRequest,
  verifyWebhookRequest,
} from "./services/paypal.js";
import {
  getImageFromS3,
  storageEnabled,
  uploadImageToS3,
} from "./services/storage.js";

const app = express();
const port = Number(process.env.PORT || 8080);

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadsDir = path.join(__dirname, "..", "uploads");

const useS3 = storageEnabled();

if (!useS3 && !fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const upload = multer({
  storage: useS3 ? multer.memoryStorage() : undefined,
  dest: useS3 ? undefined : uploadsDir,
  limits: { fileSize: 5_000_000 },
});

app.use(cors());
app.use(
  express.json({
    verify: (req, _res, buf) => {
      if (req.originalUrl === "/billing/paypal/webhook") {
        req.rawBody = buf;
      }
    },
  })
);
if (!useS3) {
  app.use("/uploads", express.static(uploadsDir));
}

app.post("/auth/register", async (req, res) => {
  const { email, password } = req.body as {
    email?: string;
    password?: string;
  };
  if (!email || !password) {
    return res.status(400).json({ error: "Email and password required" });
  }

  const passwordHash = await hashPassword(password);
  const isAdmin = email === "d.milana1117@gmail.com";
  const role = isAdmin ? "admin" : "user";
  const plan = isAdmin ? "premium" : "free";

  try {
    const result = await query(
      "INSERT INTO users (email, password_hash, role, plan) VALUES ($1, $2, $3, $4) RETURNING id, email, role, plan",
      [email.toLowerCase(), passwordHash, role, plan]
    );
    const user = result.rows[0];
    return res.json({
      accessToken: signAccessToken(user),
      refreshToken: signRefreshToken(user),
      user,
    });
  } catch (error) {
    return res.status(409).json({ error: "User already exists" });
  }
});

app.post("/auth/login", async (req, res) => {
  const { email, password } = req.body as {
    email?: string;
    password?: string;
  };
  if (!email || !password) {
    return res.status(400).json({ error: "Email and password required" });
  }

  const result = await query("SELECT * FROM users WHERE email = $1", [
    email.toLowerCase(),
  ]);
  const user = result.rows[0];
  if (!user) {
    return res.status(401).json({ error: "Invalid credentials" });
  }
  const match = await comparePassword(password, user.password_hash);
  if (!match) {
    return res.status(401).json({ error: "Invalid credentials" });
  }
  return res.json({
    accessToken: signAccessToken({
      id: user.id,
      email: user.email,
      role: user.role,
      plan: user.plan,
    }),
    refreshToken: signRefreshToken({
      id: user.id,
      email: user.email,
      role: user.role,
      plan: user.plan,
    }),
    user: {
      id: user.id,
      email: user.email,
      role: user.role,
      plan: user.plan,
      uploadsUsed: user.uploads_used,
    },
  });
});

app.get("/me", requireAuth, async (req, res) => {
  const userResult = await query(
    "SELECT id, email, role, plan, uploads_used FROM users WHERE id = $1",
    [req.user?.id]
  );
  const user = userResult.rows[0];
  if (!user) return res.status(404).json({ error: "User not found" });

  const subResult = await query(
    "SELECT status, current_period_end FROM subscriptions WHERE user_id = $1 ORDER BY created_at DESC LIMIT 1",
    [req.user?.id]
  );
  const subscription = subResult.rows[0] || null;

  const uploadsRemaining =
    user.plan === "premium" ? null : Math.max(0, 3 - user.uploads_used);

  return res.json({
    user: {
      id: user.id,
      email: user.email,
      role: user.role,
      plan: user.plan,
      uploadsUsed: user.uploads_used,
      uploadsRemaining,
    },
    subscription,
  });
});

app.get("/billing/history", requireAuth, async (req, res) => {
  const result = await query(
    "SELECT paypal_sub_id, status, current_period_end, created_at FROM subscriptions WHERE user_id = $1 ORDER BY created_at DESC",
    [req.user?.id]
  );
  return res.json(result.rows);
});

app.post("/support", requireAuth, async (req, res) => {
  const { subject, message } = req.body as {
    subject?: string;
    message?: string;
  };
  if (!subject || !message) {
    return res.status(400).json({ error: "Subject and message required" });
  }
  await query(
    "INSERT INTO support_requests (user_id, email, subject, message) VALUES ($1, $2, $3, $4)",
    [req.user?.id, req.user?.email, subject, message]
  );
  return res.json({ status: "ok" });
});

app.post("/uploads", requireAuth, upload.single("photo"), async (req, res) => {
  const userId = req.user?.id;
  if (!userId) return res.status(401).json({ error: "Unauthorized" });

  const userResult = await query("SELECT plan, uploads_used FROM users WHERE id = $1", [
    userId,
  ]);
  const user = userResult.rows[0];
  if (!user) return res.status(401).json({ error: "Unauthorized" });

  if (user.plan !== "premium" && user.uploads_used >= 3) {
    return res.status(402).json({ error: "Upload limit reached" });
  }

  if (!req.file) {
    return res.status(400).json({ error: "Photo required" });
  }

  let imageUrl: string | null = null;
  let imageKey: string | null = null;
  let filePath: string | null = null;

  if (useS3) {
    const key = `uploads/${userId}/${crypto.randomUUID()}`;
    imageUrl = await uploadImageToS3({
      buffer: req.file.buffer,
      contentType: req.file.mimetype,
      key,
    });
    imageKey = key;
  } else {
    imageUrl = `${process.env.STATIC_BASE_URL}/${req.file.filename}`;
    filePath = req.file.path;
  }

  await query("UPDATE users SET uploads_used = uploads_used + 1 WHERE id = $1", [
    userId,
  ]);

  return res.json({ imageUrl, filePath, imageKey });
});

app.post("/analysis", requireAuth, async (req, res) => {
  const { imagePath, imageKey, imageUrl, type, aspects, question, numbers } =
    req.body as {
      imagePath?: string;
      imageKey?: string;
      imageUrl?: string;
    type?: string;
    aspects?: string[];
    question?: string;
    numbers?: number[];
  };

  if (!type || !Array.isArray(aspects)) {
    return res.status(400).json({ error: "Missing analysis parameters" });
  }

  let matrixNumbers = numbers ?? [];
  if (matrixNumbers.length === 0) {
    if (imagePath) {
      const text = await extractTextFromImage({ filePath: imagePath });
      matrixNumbers = parseNumbers(text);
    }
    if (imageKey) {
      const buffer = await getImageFromS3(imageKey);
      const text = await extractTextFromImage({ buffer });
      matrixNumbers = parseNumbers(text);
    }
  }

  if (matrixNumbers.length === 0) {
    return res.status(422).json({ error: "No numbers detected" });
  }

  const analysis = await buildAnalysis({
    type,
    aspects,
    numbers: matrixNumbers,
    question,
  });

  const result = await query(
    "INSERT INTO analyses (user_id, type, aspects, matrix_numbers, report_text, image_url) VALUES ($1, $2, $3, $4, $5, $6) RETURNING id, created_at",
    [
      req.user?.id,
      type,
      aspects,
      matrixNumbers,
      JSON.stringify(analysis),
      imageUrl || null,
    ]
  );

  return res.json({
    analysis,
    createdAt: result.rows[0].created_at,
    id: result.rows[0].id,
  });
});

app.get("/history", requireAuth, async (req, res) => {
  const result = await query(
    "SELECT id, type, aspects, matrix_numbers, report_text, image_url, created_at FROM analyses WHERE user_id = $1 ORDER BY created_at DESC",
    [req.user?.id]
  );
  return res.json(
    result.rows.map((row) => ({
      ...row,
      report_text: JSON.parse(row.report_text),
    }))
  );
});

app.get("/admin/overview", requireAuth, requireAdmin, async (_req, res) => {
  const [users, analyses] = await Promise.all([
    query("SELECT COUNT(*) FROM users"),
    query("SELECT COUNT(*) FROM analyses"),
  ]);
  return res.json({
    users: Number(users.rows[0].count),
    analyses: Number(analyses.rows[0].count),
  });
});

app.get("/admin/users", requireAuth, requireAdmin, async (_req, res) => {
  const result = await query(
    "SELECT id, email, role, plan, uploads_used, created_at FROM users ORDER BY created_at DESC"
  );
  return res.json(result.rows);
});

app.patch("/admin/users/:id/plan", requireAuth, requireAdmin, async (req, res) => {
  const { plan } = req.body as { plan?: string };
  if (!plan || !["free", "premium"].includes(plan)) {
    return res.status(400).json({ error: "Invalid plan" });
  }
  const result = await query(
    "UPDATE users SET plan = $1, uploads_used = CASE WHEN $1 = 'premium' THEN 0 ELSE uploads_used END WHERE id = $2 RETURNING id, plan",
    [plan, req.params.id]
  );
  return res.json(result.rows[0]);
});

app.post(
  "/admin/users/:id/reset-uploads",
  requireAuth,
  requireAdmin,
  async (req, res) => {
    const result = await query(
      "UPDATE users SET uploads_used = 0 WHERE id = $1 RETURNING id, uploads_used",
      [req.params.id]
    );
    return res.json(result.rows[0]);
  }
);

app.get("/admin/analyses", requireAuth, requireAdmin, async (_req, res) => {
  const result = await query(
    "SELECT id, user_id, type, aspects, created_at FROM analyses ORDER BY created_at DESC LIMIT 50"
  );
  return res.json(result.rows);
});

app.get("/admin/support", requireAuth, requireAdmin, async (_req, res) => {
  const result = await query(
    "SELECT id, email, subject, message, status, created_at FROM support_requests ORDER BY created_at DESC LIMIT 100"
  );
  return res.json(result.rows);
});

app.post("/billing/paypal/create-subscription", requireAuth, async (req, res) => {
  const planId = process.env.PAYPAL_PLAN_ID;
  if (!planId) {
    return res.status(500).json({ error: "Missing PayPal plan id" });
  }
  const request = createSubscriptionRequest(planId, req.user?.id as string);
  try {
    const response = await paypalClient.execute(request);
    return res.json(response.result);
  } catch (error) {
    return res.status(500).json({ error: "PayPal error" });
  }
});

app.post("/billing/paypal/webhook", async (req, res) => {
  const rawBody = req.rawBody?.toString() || "";
  const event = (req.body || {}) as { event_type?: string; resource?: any };

    const verifyRequest = verifyWebhookRequest({
      transmissionId: req.headers["paypal-transmission-id"] as string,
      transmissionTime: req.headers["paypal-transmission-time"] as string,
      certUrl: req.headers["paypal-cert-url"] as string,
      authAlgo: req.headers["paypal-auth-algo"] as string,
      transmissionSig: req.headers["paypal-transmission-sig"] as string,
      webhookEvent: event,
    });

    try {
      const verification = await paypalClient.execute(verifyRequest);
      if (verification.result.verification_status !== "SUCCESS") {
        return res.status(400).json({ error: "Invalid PayPal signature" });
      }
    } catch (error) {
      return res.status(400).json({ error: "Webhook verification failed" });
    }

  const subscriptionId = event.resource?.id;
  const status = event.resource?.status;
  const userId = event.resource?.custom_id;
  const nextBilling =
    event.resource?.billing_info?.next_billing_time || null;

  if (subscriptionId && userId) {
    await query(
      "INSERT INTO subscriptions (user_id, paypal_sub_id, status, current_period_end) VALUES ($1, $2, $3, $4) ON CONFLICT (paypal_sub_id) DO UPDATE SET status = EXCLUDED.status, current_period_end = EXCLUDED.current_period_end",
      [userId, subscriptionId, status, nextBilling]
    );
    if (status === "ACTIVE") {
      await query(
        "UPDATE users SET plan = 'premium', uploads_used = 0 WHERE id = $1",
        [userId]
      );
    }
    if (status === "CANCELLED" || status === "SUSPENDED") {
      await query("UPDATE users SET plan = 'free' WHERE id = $1", [userId]);
    }
  }

  return res.sendStatus(200);
});

app.post("/billing/paypal/confirm", requireAuth, async (req, res) => {
  const { subscriptionId } = req.body as { subscriptionId?: string };
  if (!subscriptionId) {
    return res.status(400).json({ error: "Missing subscription id" });
  }
  try {
    const request = getSubscriptionRequest(subscriptionId);
    const response = await paypalClient.execute(request);
    const status = response.result?.status;
    const nextBilling = response.result?.billing_info?.next_billing_time || null;
    if (status === "ACTIVE") {
      await query(
        "INSERT INTO subscriptions (user_id, paypal_sub_id, status, current_period_end) VALUES ($1, $2, $3, $4) ON CONFLICT (paypal_sub_id) DO UPDATE SET status = EXCLUDED.status, current_period_end = EXCLUDED.current_period_end",
        [req.user?.id, subscriptionId, status, nextBilling]
      );
      await query(
        "UPDATE users SET plan = 'premium', uploads_used = 0 WHERE id = $1 RETURNING id, email, role, plan, uploads_used",
        [req.user?.id]
      );
    }
    return res.json({ status });
  } catch (error) {
    return res.status(500).json({ error: "Unable to confirm subscription" });
  }
});

app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});
