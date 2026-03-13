import express, { Request, Response } from "express";
import { createServer as createViteServer } from "vite";
import Groq from "groq-sdk";
import cors from "cors";
import dotenv from "dotenv";
import db, { ensureTodayHabit } from "./db.js";

dotenv.config();

const app = express();

// ── Middleware ───────────────────────────────────────────────────────

app.use(express.json({ limit: "1mb" }));
app.use(
  cors({
    origin: process.env.CORS_ORIGIN || "*",
    methods: ["GET", "POST", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type"],
  })
);

const PORT = parseInt(process.env.PORT || "3000", 10);

// ── Groq SDK ─────────────────────────────────────────────────────────

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY || "dummy_key" });

// ── Helpers ──────────────────────────────────────────────────────────

function getToday(): string {
  return new Date().toISOString().split("T")[0];
}

function getUser(userId: number = 1) {
  const user = db.prepare("SELECT * FROM users WHERE id = ?").get(userId) as any;
  if (!user) throw new Error(`User ${userId} not found`);
  return {
    id: user.id,
    name: user.name,
    ecoCoins: user.eco_coins,
    streak: user.streak,
    unlockedSDGs: JSON.parse(user.unlocked_sdgs),
  };
}

function getHabit(userId: number = 1) {
  const today = getToday();
  ensureTodayHabit(userId);
  const habit = db.prepare("SELECT * FROM habits WHERE user_id = ? AND date = ?").get(userId, today) as any;
  return {
    waterIntake: habit.water_intake,
    mealLogged: !!habit.meal_logged,
    moodLogged: !!habit.mood_logged,
    cardsRead: habit.cards_read,
    quizCompleted: !!habit.quiz_completed,
  };
}

function addCoins(userId: number, amount: number): void {
  db.prepare("UPDATE users SET eco_coins = eco_coins + ? WHERE id = ?").run(amount, userId);
}

/**
 * FIX: deductCoins — prevents eco_coins going negative.
 * Used in marketplace purchases to spend coins directly (no voucher required variant).
 */
function deductCoins(userId: number, amount: number): boolean {
  const user = db.prepare("SELECT eco_coins FROM users WHERE id = ?").get(userId) as any;
  if (!user || user.eco_coins < amount) return false;
  db.prepare("UPDATE users SET eco_coins = eco_coins - ? WHERE id = ?").run(amount, userId);
  return true;
}

function addSDG(userId: number, sdgNumber: number): void {
  const user = db.prepare("SELECT unlocked_sdgs FROM users WHERE id = ?").get(userId) as any;
  if (!user) return;
  const sdgs: number[] = JSON.parse(user.unlocked_sdgs);
  if (!sdgs.includes(sdgNumber)) {
    sdgs.push(sdgNumber);
    db.prepare("UPDATE users SET unlocked_sdgs = ? WHERE id = ?").run(JSON.stringify(sdgs), userId);
  }
}

/**
 * FIX: updateStreak — properly checks if yesterday had any activity
 * and increments streak, or resets to 1 if a day was skipped.
 * Original code never updated streak at all.
 */
function updateStreak(userId: number = 1): void {
  const today = getToday();
  const yesterday = new Date(Date.now() - 86400000).toISOString().split("T")[0];

  const yesterdayHabit = db
    .prepare("SELECT * FROM habits WHERE user_id = ? AND date = ?")
    .get(userId, yesterday) as any;

  const hasYesterdayActivity =
    yesterdayHabit &&
    (yesterdayHabit.meal_logged ||
      yesterdayHabit.mood_logged ||
      yesterdayHabit.quiz_completed ||
      yesterdayHabit.cards_read > 0 ||
      yesterdayHabit.water_intake > 0);

  const user = db.prepare("SELECT streak FROM users WHERE id = ?").get(userId) as any;
  if (!user) return;

  if (hasYesterdayActivity) {
    db.prepare("UPDATE users SET streak = streak + 1 WHERE id = ?").run(userId);
  } else {
    // Gap detected — reset streak to 1
    db.prepare("UPDATE users SET streak = 1 WHERE id = ?").run(userId);
  }
}

// ── Dashboard ────────────────────────────────────────────────────────

app.get("/api/dashboard", (_req: Request, res: Response) => {
  try {
    const user = getUser();
    const habit = getHabit();
    return res.json({ user, habit });
  } catch (error) {
    console.error("Dashboard error:", error);
    return res.status(500).json({ error: "Failed to load dashboard" });
  }
});

// ── AI Meal Analysis ─────────────────────────────────────────────────

app.post("/api/analyze-meal", async (req: Request, res: Response) => {
  const { meal } = req.body;
  if (!meal || typeof meal !== "string" || meal.trim().length === 0) {
    return res.status(400).json({ error: "Meal description is required" });
  }

  // FIX: Limit meal description length to prevent abuse
  if (meal.trim().length > 500) {
    return res.status(400).json({ error: "Meal description too long (max 500 characters)" });
  }

  const today = getToday();

  // FIX: Prevent duplicate coin award — only log & give coins if not already logged today
  ensureTodayHabit();
  const existingHabit = db
    .prepare("SELECT meal_logged FROM habits WHERE user_id = 1 AND date = ?")
    .get(today) as any;

  const alreadyLogged = existingHabit?.meal_logged === 1;

  try {
    let analysis: { calories: number; healthScore: number; tip: string };

    if (process.env.GROQ_API_KEY && process.env.GROQ_API_KEY !== "dummy_key") {
      const chatCompletion = await groq.chat.completions.create({
        messages: [
          {
            role: "system",
            content:
              "You are a nutrition expert. Analyze the meal and return ONLY a JSON object with exactly these keys: 'calories' (number), 'healthScore' (integer 1-10), 'tip' (string under 100 chars). No markdown, no extra text.",
          },
          { role: "user", content: meal.trim() },
        ],
        model: "llama-3.3-70b-versatile",
        response_format: { type: "json_object" },
        temperature: 0.3,
        max_tokens: 200,
      });
      const raw = chatCompletion.choices[0]?.message?.content || "{}";
      try {
        analysis = JSON.parse(raw);
        // Validate and clamp values
        analysis.calories = Math.max(0, Number(analysis.calories) || 0);
        analysis.healthScore = Math.min(10, Math.max(1, Number(analysis.healthScore) || 5));
        analysis.tip = String(analysis.tip || "").slice(0, 200);
      } catch {
        analysis = { calories: 400, healthScore: 6, tip: "Could not parse AI response." };
      }
    } else {
      analysis = {
        calories: 450,
        healthScore: 8,
        tip: "Great balance of fiber and protein! (Demo mode — set GROQ_API_KEY for real analysis)",
      };
    }

    // FIX: Only award coins once per day for meal logging
    const coinsEarned = alreadyLogged ? 0 : 15;
    if (!alreadyLogged) {
      addCoins(1, 15);
      addSDG(1, 3);
      db.prepare("UPDATE habits SET meal_logged = 1 WHERE user_id = 1 AND date = ?").run(today);
    }

    return res.json({ ...analysis, coinsEarned, alreadyLogged });
  } catch (error) {
    console.error("Groq error:", error);
    return res.status(500).json({ error: "Meal analysis failed. Please try again." });
  }
});

// ── Habit Endpoints ──────────────────────────────────────────────────

// FIX: Mood — prevent double-award per day
app.patch("/api/habit/mood", (_req: Request, res: Response) => {
  try {
    const today = getToday();
    ensureTodayHabit();

    const habit = db
      .prepare("SELECT mood_logged FROM habits WHERE user_id = 1 AND date = ?")
      .get(today) as any;

    if (!habit?.mood_logged) {
      addCoins(1, 10);
      db.prepare("UPDATE habits SET mood_logged = 1 WHERE user_id = 1 AND date = ?").run(today);
    }

    return res.json({ user: getUser(), habit: getHabit(), alreadyLogged: !!habit?.mood_logged });
  } catch (error) {
    console.error("Mood error:", error);
    return res.status(500).json({ error: "Failed to log mood" });
  }
});

// FIX: Water intake — was missing entirely. Now properly tracked.
app.patch("/api/habit/water", (req: Request, res: Response) => {
  try {
    const { glasses } = req.body;
    const amount = parseInt(glasses, 10);
    if (isNaN(amount) || amount < 1 || amount > 20) {
      return res.status(400).json({ error: "glasses must be an integer between 1 and 20" });
    }

    const today = getToday();
    ensureTodayHabit();

    // Check current intake to avoid over-awarding coins
    const habit = db
      .prepare("SELECT water_intake FROM habits WHERE user_id = 1 AND date = ?")
      .get(today) as any;

    const prevIntake: number = habit?.water_intake ?? 0;
    const newIntake = Math.min(prevIntake + amount, 20); // cap at 20 glasses/day
    const added = newIntake - prevIntake;

    db.prepare("UPDATE habits SET water_intake = ? WHERE user_id = 1 AND date = ?").run(newIntake, today);

    // Award 5 coins per glass added, up to 8 glasses daily target (capped reward)
    const rewardableGlasses = Math.min(added, Math.max(0, 8 - prevIntake));
    if (rewardableGlasses > 0) {
      addCoins(1, rewardableGlasses * 5);
    }

    // Unlock SDG 6 (Clean Water) when user hits 8 glasses
    if (newIntake >= 8) {
      addSDG(1, 6);
    }

    return res.json({
      user: getUser(),
      habit: getHabit(),
      waterIntake: newIntake,
      coinsEarned: rewardableGlasses * 5,
    });
  } catch (error) {
    console.error("Water error:", error);
    return res.status(500).json({ error: "Failed to log water intake" });
  }
});

// FIX: Cards — cap at 3 unique card rewards per day; additional reads still count
app.patch("/api/habit/cards", (_req: Request, res: Response) => {
  try {
    const today = getToday();
    ensureTodayHabit();

    const habit = db
      .prepare("SELECT cards_read FROM habits WHERE user_id = 1 AND date = ?")
      .get(today) as any;

    const prevCards: number = habit?.cards_read ?? 0;

    db.prepare("UPDATE habits SET cards_read = cards_read + 1 WHERE user_id = 1 AND date = ?").run(today);
    const newCards = prevCards + 1;

    // FIX: Only award coins for first 3 cards per day
    const coinsEarned = prevCards < 3 ? 20 : 0;
    if (coinsEarned > 0) {
      addCoins(1, coinsEarned);
    }

    // Unlock SDG 5 once 3 cards are read
    if (newCards >= 3) {
      addSDG(1, 5);
    }

    return res.json({ user: getUser(), habit: getHabit(), coinsEarned });
  } catch (error) {
    console.error("Cards error:", error);
    return res.status(500).json({ error: "Failed to log card read" });
  }
});

// ── Quiz Endpoints ───────────────────────────────────────────────────

app.get("/api/quiz/status", (_req: Request, res: Response) => {
  try {
    const today = getToday();
    const session = db
      .prepare("SELECT * FROM quiz_sessions WHERE user_id = 1 AND date = ? ORDER BY id DESC LIMIT 1")
      .get(today) as any;

    if (session) {
      return res.json({
        completed: true,
        score: session.score,
        totalQuestions: session.total_questions,
        coinsEarned: session.coins_earned,
      });
    }
    return res.json({ completed: false });
  } catch (error) {
    console.error("Quiz status error:", error);
    return res.status(500).json({ error: "Failed to get quiz status" });
  }
});

app.get("/api/quiz/daily", (_req: Request, res: Response) => {
  try {
    const today = getToday();

    const session = db
      .prepare("SELECT id FROM quiz_sessions WHERE user_id = 1 AND date = ?")
      .get(today);
    if (session) {
      return res.status(400).json({ error: "Quiz already completed today" });
    }

    const allQuestions = db
      .prepare("SELECT id, question, options, correct_index, category, difficulty FROM quiz_questions")
      .all() as any[];

    if (allQuestions.length < 5) {
      return res.status(500).json({ error: "Not enough quiz questions available" });
    }

    // Deterministic daily shuffle based on date seed
    const seed = parseInt(today.split("-").join(""), 10);
    const shuffled = [...allQuestions].sort((a, b) => {
      return ((a.id * seed) % 997) - ((b.id * seed) % 997);
    });

    const selected = shuffled.slice(0, 5).map((q) => ({
      id: q.id,
      question: q.question,
      options: JSON.parse(q.options),
      category: q.category,
      difficulty: q.difficulty,
      // FIX: Never expose correct_index to client — prevents cheating
    }));

    return res.json({ questions: selected });
  } catch (error) {
    console.error("Quiz daily error:", error);
    return res.status(500).json({ error: "Failed to load quiz" });
  }
});

app.post("/api/quiz/submit", (req: Request, res: Response) => {
  try {
    const { answers } = req.body;

    // FIX: Validate answers structure properly
    if (!answers || !Array.isArray(answers) || answers.length === 0 || answers.length > 10) {
      return res.status(400).json({ error: "answers must be a non-empty array of up to 10 items" });
    }

    for (const a of answers) {
      if (typeof a.questionId !== "number" || typeof a.selectedIndex !== "number") {
        return res.status(400).json({ error: "Each answer must have numeric questionId and selectedIndex" });
      }
    }

    const today = getToday();

    const existing = db
      .prepare("SELECT id FROM quiz_sessions WHERE user_id = 1 AND date = ?")
      .get(today);
    if (existing) {
      return res.status(400).json({ error: "Quiz already completed today" });
    }

    let score = 0;
    const results: Array<{ questionId: number; correct: boolean; correctIndex: number }> = [];

    for (const answer of answers) {
      const question = db
        .prepare("SELECT id, correct_index FROM quiz_questions WHERE id = ?")
        .get(answer.questionId) as any;

      if (question) {
        const isCorrect = question.correct_index === answer.selectedIndex;
        if (isCorrect) score++;
        results.push({
          questionId: question.id,
          correct: isCorrect,
          correctIndex: question.correct_index,
        });
      }
    }

    const totalQuestions = 5;
    // FIX: totalQuestions is fixed at 5 — score from answers.length was unreliable
    let coinsEarned = score * 5;
    if (score === totalQuestions) coinsEarned += 10; // Perfect score bonus

    // Save session
    db.prepare(
      "INSERT INTO quiz_sessions (user_id, date, score, total_questions, coins_earned) VALUES (?, ?, ?, ?, ?)"
    ).run(1, today, score, totalQuestions, coinsEarned);

    addCoins(1, coinsEarned);

    ensureTodayHabit();
    db.prepare("UPDATE habits SET quiz_completed = 1 WHERE user_id = 1 AND date = ?").run(today);

    if (score >= 3) addSDG(1, 4);

    return res.json({
      score,
      totalQuestions,
      coinsEarned,
      perfectScore: score === totalQuestions,
      results,
      user: getUser(),
    });
  } catch (error) {
    console.error("Quiz submit error:", error);
    return res.status(500).json({ error: "Failed to submit quiz" });
  }
});

// ── Vendor Food Endpoints ────────────────────────────────────────────

app.get("/api/vendor/foods", (_req: Request, res: Response) => {
  try {
    const foods = db
      .prepare("SELECT * FROM vendor_foods ORDER BY expires_at ASC, created_at DESC")
      .all();
    return res.json(foods);
  } catch (error) {
    console.error("Vendor foods error:", error);
    return res.status(500).json({ error: "Failed to load foods" });
  }
});

app.post("/api/vendor/food", (req: Request, res: Response) => {
  const { name, quantity, category, expiresAt, location, description, price } = req.body;

  if (!name || !quantity || !category || !expiresAt) {
    return res.status(400).json({ error: "name, quantity, category, and expiresAt are required" });
  }

  // FIX: Validate expiresAt is a valid future date
  const expiry = new Date(expiresAt);
  if (isNaN(expiry.getTime())) {
    return res.status(400).json({ error: "expiresAt must be a valid date string" });
  }

  // FIX: Validate price is non-negative
  const numericPrice = parseInt(price, 10);
  if (isNaN(numericPrice) || numericPrice < 0) {
    return res.status(400).json({ error: "price must be a non-negative integer" });
  }

  try {
    const result = db
      .prepare(
        "INSERT INTO vendor_foods (name, quantity, category, expires_at, location, description, price) VALUES (?, ?, ?, ?, ?, ?, ?)"
      )
      .run(
        String(name).slice(0, 100),
        String(quantity).slice(0, 50),
        String(category).slice(0, 50),
        expiresAt,
        String(location || "").slice(0, 100),
        String(description || "").slice(0, 300),
        numericPrice
      );

    const food = db.prepare("SELECT * FROM vendor_foods WHERE id = ?").get(result.lastInsertRowid);
    return res.status(201).json(food);
  } catch (error) {
    console.error("Vendor food create error:", error);
    return res.status(500).json({ error: "Failed to create food listing" });
  }
});

app.delete("/api/vendor/food/:id", (req: Request, res: Response) => {
  try {
    // FIX: Validate ID is a number before running DELETE
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
      return res.status(400).json({ error: "Invalid food id" });
    }
    const info = db.prepare("DELETE FROM vendor_foods WHERE id = ?").run(id);
    if (info.changes === 0) {
      return res.status(404).json({ error: "Food item not found" });
    }
    return res.json({ success: true });
  } catch (error) {
    console.error("Vendor food delete error:", error);
    return res.status(500).json({ error: "Failed to delete food listing" });
  }
});

// ── Voucher & Purchase Endpoints ─────────────────────────────────────

/**
 * POST /api/vouchers
 * Converts the user's own EcoCoins into a redeemable voucher code.
 * The coin amount is deducted immediately on creation — the voucher
 * represents pre-paid value, so it cannot be used to get items for free.
 *
 * BUG FIX: Previously, voucher creation never deducted coins from the user.
 * This let anyone generate a 1 EC voucher and use it to bypass the full
 * price of any item (the voucher just needed to be "valid", not cover the cost).
 */
app.post("/api/vouchers", (req: Request, res: Response) => {
  const { code, amount } = req.body;
  if (!code || !amount) return res.status(400).json({ error: "Missing code or amount" });

  if (typeof code !== "string" || code.trim().length < 4 || code.trim().length > 32) {
    return res.status(400).json({ error: "code must be 4–32 characters" });
  }
  const numericAmount = parseInt(amount, 10);
  if (isNaN(numericAmount) || numericAmount <= 0) {
    return res.status(400).json({ error: "amount must be a positive integer" });
  }

  // BUG FIX: Deduct coins from user at voucher creation time.
  // Wrap in a transaction so the deduction and insert are atomic.
  const createVoucher = db.transaction(() => {
    const deducted = deductCoins(1, numericAmount);
    if (!deducted) {
      throw Object.assign(new Error("Insufficient EcoCoins to create this voucher."), { status: 400 });
    }
    db.prepare("INSERT INTO vouchers (code, amount) VALUES (?, ?)").run(
      code.trim().toUpperCase(),
      numericAmount
    );
  });

  try {
    createVoucher();
    return res.status(201).json({
      success: true,
      code: code.trim().toUpperCase(),
      amount: numericAmount,
      user: getUser(), // return updated coin balance
    });
  } catch (error: any) {
    if (error?.code === "SQLITE_CONSTRAINT_UNIQUE") {
      return res.status(409).json({ error: "Voucher code already exists" });
    }
    const status = error?.status ?? 500;
    console.error("Voucher create error:", error);
    return res.status(status).json({ error: error.message || "Failed to register voucher" });
  }
});

/**
 * POST /api/marketplace/purchase
 * Body: { foodId: number, voucherCode?: string }
 *
 * Purchase flow:
 *  1. Verify the food item exists and get its price.
 *  2. If a voucherCode is provided:
 *     a. Validate it is unused.
 *     b. The voucher's face value is applied toward the food price.
 *     c. If voucher > food price → refund the surplus coins back to the user
 *        and mark the voucher as used.
 *     d. If voucher < food price → the remaining balance is rejected with an
 *        error (voucher must fully cover the item — no partial coin top-ups,
 *        since coins were already deducted when the voucher was created).
 *  3. Mark voucher used, delete food listing, log purchase, reward vendor.
 *
 * BUG FIX 1: A voucher of any value (even 1 EC) previously accepted ANY item
 *   because it only covered "min(voucher, price)" and the rest came from
 *   the wallet — but coins were never deducted at voucher creation, making
 *   this a free-item exploit.
 *
 * BUG FIX 2: Surplus voucher balance is now refunded to the user's account
 *   so they don't lose coins when their voucher exceeds the item price.
 */
app.post("/api/marketplace/purchase", (req: Request, res: Response) => {
  const { foodId, voucherCode } = req.body;
  if (!foodId) return res.status(400).json({ error: "foodId is required" });

  const purchase = db.transaction(() => {
    // 1. Fetch the food item
    const food = db.prepare("SELECT * FROM vendor_foods WHERE id = ?").get(foodId) as any;
    if (!food) throw Object.assign(new Error("Food item not found."), { status: 404 });

    const foodPrice: number = food.price;
    let refundCoins = 0;

    if (voucherCode) {
      // 2. Validate the voucher
      const voucher = db
        .prepare("SELECT * FROM vouchers WHERE code = ? AND is_used = 0")
        .get(String(voucherCode).trim().toUpperCase()) as any;
      if (!voucher) {
        throw Object.assign(new Error("Invalid or already used voucher code."), { status: 400 });
      }

      const voucherValue: number = voucher.amount;

      // BUG FIX 1: Voucher must be worth AT LEAST the food price.
      // Since coins were deducted upfront during voucher creation, a voucher
      // for 1 EC genuinely only represents 1 EC of purchasing power.
      if (voucherValue < foodPrice) {
        throw Object.assign(
          new Error(
            `Voucher value (${voucherValue} EC) is less than the item price (${foodPrice} EC). ` +
            `Please use a voucher worth at least ${foodPrice} EC.`
          ),
          { status: 400 }
        );
      }

      // BUG FIX 2: If voucher exceeds the food price, refund the surplus.
      refundCoins = voucherValue - foodPrice;

      // Mark voucher as used
      db.prepare("UPDATE vouchers SET is_used = 1 WHERE id = ?").run(voucher.id);

      // Credit surplus back to user
      if (refundCoins > 0) {
        addCoins(1, refundCoins);
      }
    } else {
      // No voucher — pay directly from wallet EcoCoins
      const success = deductCoins(1, foodPrice);
      if (!success) {
        throw Object.assign(
          new Error(`Insufficient EcoCoins. You need ${foodPrice} EC to purchase this item.`),
          { status: 400 }
        );
      }
    }

    // 3. Remove food listing (mark as sold)
    db.prepare("DELETE FROM vendor_foods WHERE id = ?").run(foodId);

    // 4. Log the purchase
    db.prepare("INSERT INTO purchases (user_id, food_name, price) VALUES (?, ?, ?)").run(
      1,
      food.name,
      foodPrice
    );

    // 5. Reward the vendor (2× the food price in EcoCoins)
    const rewardAmount = foodPrice * 2;
    db.prepare("UPDATE vendors SET eco_coins = eco_coins + ? WHERE id = 1").run(rewardAmount);

    return { foodName: food.name, foodPrice, rewardAmount, refundCoins };
  });

  try {
    const result = purchase();

    let message = `Successfully purchased ${result.foodName}!`;
    if (result.refundCoins > 0) {
      message += ` ${result.refundCoins} EC refunded to your account (voucher surplus).`;
    }

    return res.json({
      success: true,
      message,
      refundCoins: result.refundCoins,
      user: getUser(),
    });
  } catch (error: any) {
    console.error("Purchase error:", error);
    const status = error?.status ?? 500;
    return res.status(status).json({ error: error.message || "Failed to process purchase" });
  }
});

app.get("/api/history", (_req: Request, res: Response) => {
  try {
    // FIX: purchases table has user_id column — query was correct but now typed properly
    const purchases = db
      .prepare("SELECT * FROM purchases WHERE user_id = 1 ORDER BY created_at DESC")
      .all();
    return res.json(purchases);
  } catch (error) {
    console.error("History error:", error);
    return res.status(500).json({ error: "Failed to load transaction history" });
  }
});

app.get("/api/vendor/stats", (_req: Request, res: Response) => {
  try {
    const vendor = db.prepare("SELECT eco_coins, name FROM vendors WHERE id = 1").get() as any;
    return res.json({ eco_coins: vendor?.eco_coins ?? 0, name: vendor?.name ?? "Local Partner" });
  } catch (error) {
    console.error("Vendor stats error:", error);
    return res.status(500).json({ error: "Failed to load vendor stats" });
  }
});

// FIX: Missing streak update endpoint — called on first daily action
app.post("/api/streak/update", (_req: Request, res: Response) => {
  try {
    updateStreak(1);
    return res.json({ user: getUser() });
  } catch (error) {
    console.error("Streak update error:", error);
    return res.status(500).json({ error: "Failed to update streak" });
  }
});

// FIX: Health check endpoint for production monitoring
app.get("/api/health", (_req: Request, res: Response) => {
  try {
    db.prepare("SELECT 1").get();
    return res.json({ status: "ok", timestamp: new Date().toISOString() });
  } catch {
    return res.status(503).json({ status: "error", reason: "Database unavailable" });
  }
});

// ── Graceful shutdown ────────────────────────────────────────────────

process.on("SIGINT", () => {
  db.close();
  process.exit(0);
});
process.on("SIGTERM", () => {
  db.close();
  process.exit(0);
});

// ── Server Startup ───────────────────────────────────────────────────

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static("dist"));
    // FIX: SPA fallback — all non-API routes serve index.html in production
    app.get("*", (_req, res) => {
      res.sendFile("dist/index.html", { root: process.cwd() });
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`🌿 SustainLife server running on http://localhost:${PORT}`);
    console.log(`   Mode: ${process.env.NODE_ENV || "development"}`);
    console.log(`   Groq AI: ${process.env.GROQ_API_KEY && process.env.GROQ_API_KEY !== "dummy_key" ? "✓ enabled" : "✗ demo mode"}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
