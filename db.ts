import Database from "better-sqlite3";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DB_PATH = path.join(__dirname, "sustainlife.db");
const db = new Database(DB_PATH);

// Enable WAL mode for better concurrent read performance
db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");

// ── Schema ──────────────────────────────────────────────────────────

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL DEFAULT 'Warrior',
    eco_coins INTEGER NOT NULL DEFAULT 1240,
    streak INTEGER NOT NULL DEFAULT 7,
    unlocked_sdgs TEXT NOT NULL DEFAULT '[3]',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS habits (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL DEFAULT 1,
    date TEXT NOT NULL,
    water_intake INTEGER NOT NULL DEFAULT 0,
    meal_logged INTEGER NOT NULL DEFAULT 0,
    mood_logged INTEGER NOT NULL DEFAULT 0,
    cards_read INTEGER NOT NULL DEFAULT 0,
    quiz_completed INTEGER NOT NULL DEFAULT 0,
    UNIQUE(user_id, date),
    FOREIGN KEY (user_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS quiz_questions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    question TEXT NOT NULL,
    options TEXT NOT NULL,
    correct_index INTEGER NOT NULL,
    category TEXT NOT NULL DEFAULT 'general',
    difficulty TEXT NOT NULL DEFAULT 'medium'
  );

  CREATE TABLE IF NOT EXISTS quiz_sessions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL DEFAULT 1,
    date TEXT NOT NULL,
    score INTEGER NOT NULL,
    total_questions INTEGER NOT NULL DEFAULT 5,
    coins_earned INTEGER NOT NULL DEFAULT 0,
    completed_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (user_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS vendor_foods (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    quantity TEXT NOT NULL,
    category TEXT NOT NULL,
    expires_at TEXT NOT NULL,
    location TEXT NOT NULL DEFAULT '',
    description TEXT NOT NULL DEFAULT '',
    price INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS vouchers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL DEFAULT 1,
    code TEXT NOT NULL UNIQUE,
    amount INTEGER NOT NULL,
    is_used INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS purchases (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL DEFAULT 1,
    food_name TEXT NOT NULL,
    price INTEGER NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS vendors (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    eco_coins INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  -- FIX: water_intake tracking — missing endpoint previously
  -- Schema already supports it via the habits.water_intake column
`);

// ── Seed default user if empty ──────────────────────────────────────

const userCount = db.prepare("SELECT COUNT(*) as cnt FROM users").get() as { cnt: number };
if (userCount.cnt === 0) {
  db.prepare("INSERT INTO users (name, eco_coins, streak, unlocked_sdgs) VALUES (?, ?, ?, ?)")
    .run("Warrior", 1240, 7, JSON.stringify([3]));
}

// ── Seed default vendor if empty ────────────────────────────────────

const vendorCount = db.prepare("SELECT COUNT(*) as cnt FROM vendors").get() as { cnt: number };
if (vendorCount.cnt === 0) {
  db.prepare("INSERT INTO vendors (name, eco_coins) VALUES (?, ?)")
    .run("Local Partner", 0);
}

// ── Seed quiz questions if empty ────────────────────────────────────

const qCount = db.prepare("SELECT COUNT(*) as cnt FROM quiz_questions").get() as { cnt: number };
if (qCount.cnt === 0) {
  const questions = [
    {
      question: "What percentage of global greenhouse gas emissions come from food production?",
      options: ["10%", "15%", "26%", "40%"],
      correct_index: 2,
      category: "climate",
      difficulty: "medium",
    },
    {
      question: "Which of these uses the MOST water to produce 1kg?",
      options: ["Rice", "Chicken", "Beef", "Wheat"],
      correct_index: 2,
      category: "water",
      difficulty: "easy",
    },
    {
      question: "What does SDG 12 focus on?",
      options: ["Clean Water", "Responsible Consumption & Production", "Climate Action", "Zero Hunger"],
      correct_index: 1,
      category: "sdg",
      difficulty: "medium",
    },
    {
      question: "How many tonnes of food is wasted globally each year?",
      options: ["500 million", "931 million", "1.3 billion", "2 billion"],
      correct_index: 2,
      category: "food_waste",
      difficulty: "hard",
    },
    {
      question: "Which renewable energy source generates the most electricity worldwide?",
      options: ["Solar", "Wind", "Hydropower", "Geothermal"],
      correct_index: 2,
      category: "energy",
      difficulty: "medium",
    },
    {
      question: "What is the primary cause of ocean acidification?",
      options: ["Plastic pollution", "CO₂ absorption", "Oil spills", "Overfishing"],
      correct_index: 1,
      category: "ocean",
      difficulty: "medium",
    },
    {
      question: "Which country has the highest recycling rate in the world?",
      options: ["Japan", "Sweden", "Germany", "South Korea"],
      correct_index: 2,
      category: "recycling",
      difficulty: "hard",
    },
    {
      question: "What is 'greenwashing'?",
      options: [
        "Cleaning with eco-friendly products",
        "Misleading claims about environmental practices",
        "Washing clothes in cold water",
        "Planting trees to offset carbon",
      ],
      correct_index: 1,
      category: "general",
      difficulty: "easy",
    },
    {
      question: "How long does a plastic bottle take to decompose?",
      options: ["50 years", "100 years", "450 years", "1000 years"],
      correct_index: 2,
      category: "waste",
      difficulty: "medium",
    },
    {
      question: "What percentage of the Earth's water is fresh and accessible?",
      options: ["Less than 1%", "3%", "10%", "25%"],
      correct_index: 0,
      category: "water",
      difficulty: "medium",
    },
    {
      question: "Which gas is the most abundant greenhouse gas emitted by human activities?",
      options: ["Methane", "Nitrous oxide", "Carbon dioxide", "Ozone"],
      correct_index: 2,
      category: "climate",
      difficulty: "easy",
    },
    {
      question: "What does 'carbon footprint' measure?",
      options: [
        "How far carbon travels in air",
        "Total greenhouse gas emissions from a person or product",
        "Amount of carbon in the soil",
        "Number of trees needed to offset emissions",
      ],
      correct_index: 1,
      category: "climate",
      difficulty: "easy",
    },
    {
      question: "Which sector is the largest consumer of freshwater globally?",
      options: ["Industrial", "Domestic/Household", "Agriculture", "Energy production"],
      correct_index: 2,
      category: "water",
      difficulty: "medium",
    },
    {
      question: "What is composting?",
      options: [
        "Burning organic waste",
        "Decomposing organic matter to create nutrient-rich soil",
        "Recycling plastic containers",
        "Filtering water through soil",
      ],
      correct_index: 1,
      category: "waste",
      difficulty: "easy",
    },
    {
      question: "Which UN SDG aims to achieve 'Zero Hunger'?",
      options: ["SDG 1", "SDG 2", "SDG 3", "SDG 6"],
      correct_index: 1,
      category: "sdg",
      difficulty: "easy",
    },
    {
      question: "What is the biggest threat to biodiversity?",
      options: ["Climate change", "Habitat loss", "Pollution", "Invasive species"],
      correct_index: 1,
      category: "biodiversity",
      difficulty: "medium",
    },
    {
      question: "How much of the world's energy comes from renewable sources (approx)?",
      options: ["5%", "13%", "29%", "50%"],
      correct_index: 2,
      category: "energy",
      difficulty: "hard",
    },
    {
      question: "What is a 'food desert'?",
      options: [
        "A desert where nothing grows",
        "An area with limited access to affordable, nutritious food",
        "A restaurant that only serves vegan food",
        "A type of farming technique",
      ],
      correct_index: 1,
      category: "food_waste",
      difficulty: "medium",
    },
    {
      question: "Which material takes the longest to decompose in a landfill?",
      options: ["Paper", "Aluminum can", "Glass bottle", "Styrofoam"],
      correct_index: 2,
      category: "waste",
      difficulty: "hard",
    },
    {
      question: "What does SDG 13 address?",
      options: ["Life Below Water", "Climate Action", "Good Health", "Decent Work"],
      correct_index: 1,
      category: "sdg",
      difficulty: "easy",
    },
  ];

  const insert = db.prepare(
    "INSERT INTO quiz_questions (question, options, correct_index, category, difficulty) VALUES (?, ?, ?, ?, ?)"
  );

  const seedAll = db.transaction(() => {
    for (const q of questions) {
      insert.run(q.question, JSON.stringify(q.options), q.correct_index, q.category, q.difficulty);
    }
  });

  seedAll();
}

// ── Helper: ensure today's habit row exists ─────────────────────────

export function ensureTodayHabit(userId: number = 1): void {
  const today = new Date().toISOString().split("T")[0];
  const existing = db.prepare("SELECT id FROM habits WHERE user_id = ? AND date = ?").get(userId, today);
  if (!existing) {
    db.prepare(
      "INSERT INTO habits (user_id, date, water_intake, meal_logged, mood_logged, cards_read, quiz_completed) VALUES (?, ?, 0, 0, 0, 0, 0)"
    ).run(userId, today);
  }
}

export default db;
