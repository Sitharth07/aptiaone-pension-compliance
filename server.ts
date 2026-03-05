import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database("pension.db");

// Initialize Database
try {
  const tableInfo = db.prepare("PRAGMA table_info(questions)").all() as any[];
  const hasDescription = tableInfo.some(col => col.name === 'description');
  if (tableInfo.length > 0 && !hasDescription) {
    db.exec("DROP TABLE questions");
  }
} catch (e) {}

db.exec(`
  CREATE TABLE IF NOT EXISTS projects (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    type TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS documents (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    project_id INTEGER,
    name TEXT NOT NULL,
    status TEXT DEFAULT 'Pending',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(project_id) REFERENCES projects(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS questions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    text TEXT NOT NULL,
    category TEXT NOT NULL,
    description TEXT,
    type TEXT,
    valid_values TEXT, -- JSON string
    handling_logic TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS answers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    project_id INTEGER,
    question_id INTEGER,
    text TEXT NOT NULL,
    confidence TEXT NOT NULL,
    citations TEXT NOT NULL, -- JSON string
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(project_id) REFERENCES projects(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    event TEXT NOT NULL,
    status TEXT NOT NULL,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT
  );
`);

// Seed initial questions if empty
const questionCount = db.prepare("SELECT COUNT(*) as count FROM questions").get() as { count: number };
if (questionCount.count === 0) {
  const seedQuestions = [
    { 
      text: "Date Accrual Ceased", 
      category: "Scheme Information", 
      description: "The date on which pensionable service accrual under the Scheme ceased", 
      type: "Date", 
      valid_values: [], 
      logic: "Locate definitions related to the cessation of benefit accrual or the freezing of the Final Salary section. Extract the specific calendar date associated with the 'Freezing Date' or similar term." 
    },
    { 
      text: "Normal Retirement Age", 
      category: "Definitions", 
      description: "The age specified in the rules at which a member normally retires.", 
      type: "Integer", 
      valid_values: [], 
      logic: "Identify the standard age defined for retirement in the 'Definitions' or 'Appendix'. Distinguish between the target age (e.g., 65) and specific dates (e.g., the last day of the month)." 
    },
    { 
      text: "Minimum Retirement Age", 
      category: "Definitions", 
      description: "The earliest age in which a member can retire in good health.", 
      type: "Integer", 
      valid_values: [], 
      logic: "Search for 'Minimum Pension Age' in the definitions. Identify the age specified for the main UK scheme, noting any jurisdictional differences for the Channel Islands." 
    },
    { 
      text: "Does Franking apply?", 
      category: "Revaluation", 
      description: "Offsetting revaluation of deferred GMP against excess benefits.", 
      type: "Boolean", 
      valid_values: [], 
      logic: "Examine the revaluation or anti-franking provisions in the technical schedules. Determine if the rules permit or explicitly prohibit the offsetting of GMP increases against other benefits." 
    },
    { 
      text: "Anti Franking Requirements Apply?", 
      category: "Revaluation", 
      description: "Compliance with statutory anti-franking legislation.", 
      type: "Boolean", 
      valid_values: [], 
      logic: "Identify if the scheme rules mandate compliance with the anti-franking requirements of the Pension Schemes Act 1993." 
    },
    { 
      text: "Has the Scheme chosen to convert GMP benefits at retirement?", 
      category: "Contracting Out", 
      description: "Formal choice regarding GMP conversion process.", 
      type: "String", 
      valid_values: ["Convert GMP Benefits at Retirement", "Dual record equalisation basis", "Not yet decided or not yet equalised"], 
      logic: "Search for any formal Trustee choice or procedural rules regarding the conversion of GMP into standard scheme benefits at retirement." 
    },
    { 
      text: "Future Revaluation Assumption - Excess Pension", 
      category: "Revaluation", 
      description: "Assumption used to revalue pension in excess of GMP to a future date.", 
      type: "Rate/Method", 
      valid_values: ["0%", "1%", "2%", "2.5%", "3%"], 
      logic: "ACTUARIAL ASSUMPTION FORMAT: Identify the methodology for increasing the pension above the GMP (e.g., LPI 5% or RPI). If the document provides a formula but no numerical future projection, return '0%' or 'Fixed per Rules' to satisfy the proforma's assumption requirement." 
    },
    { 
      text: "Future Revaluation Assumption - GMP (Limited Rate)", 
      category: "Revaluation", 
      description: "Assumption to revalue the GMP to a date in the future.", 
      type: "Rate/Method", 
      valid_values: ["0.0%"], 
      logic: "ACTUARIAL ASSUMPTION FORMAT: Identify the statutory or fixed-rate revaluation method for the GMP component during deferment. If only an index (e.g., RPI) is found but no future numerical projection is provided, you MUST return '0.0%' as the current assumption." 
    },
    { 
      text: "AVC Commutation", 
      category: "Retirement Benefits", 
      description: "PCLS basis for DC benefits (100% or 25%).", 
      type: "Enum", 
      valid_values: ["100%", "25%", "No Commutation"], 
      logic: "DEFAULT HIERARCHY: Search for 'AVC' or 'Additional Voluntary Contributions' in retirement benefits. Check if the rules permit the 'entirety' of the AVC pot to be used toward the tax-free lump sum before commuting the main pension. If the text says the pot can be used to provide the cash sum first, return '100%'." 
    },
    { 
      text: "Commutation Rule", 
      category: "Retirement Benefits", 
      description: "Method used to commute pension for cash (Pro Rata or Specific Order).", 
      type: "Enum", 
      valid_values: ["Pro-Rata", "Order of Commutation"], 
      logic: "INFERENCE ALLOWED: Search for how the tax-free lump sum reduction is applied. Look for terms like 'proportionate', 'pro-rata', 'evenly reduced', 'across all tranches' → these indicate Pro-Rata. Look for 'sequential', 'order', 'prioritize', 'newer rights first', 'by tranche' → these indicate Order of Commutation. INDUSTRY DEFAULT: If no explicit method is stated, private sector DB schemes typically use Pro-Rata commutation where the member elects a percentage of total pension rights. Public sector schemes (AFPS, LGPS, NHS) more commonly use Specific Order. If using default, label as 'Pro-Rata (Industry Default)'." 
    },
    { 
      text: "Does Scheme Specific Lump Sum Protection (SSLSP) apply?", 
      category: "Retirement Benefits", 
      description: "Protection for pre 06/04/2006 tax free cash entitlements.", 
      type: "Boolean", 
      valid_values: [], 
      logic: "Identify provisions protecting tax-free cash entitlements that existed prior to April 2006, often referenced via 'Revenue Limits' or historic HMRC practice notes." 
    },
    { 
      text: "Current PCLS Basis", 
      category: "Retirement Benefits", 
      description: "Basis for commuting pension for a tax free lump sum.", 
      type: "Enum/Method", 
      valid_values: ["Post A-Day Max", "3n/80ths"], 
      logic: "MANDATORY JURISDICTIONAL FILTER: Identify the 'Cash Sum Limit' in the Appendix. If it refers to the 'permitted maximum' under 'Schedule 29 of the Finance Act 2004', you MUST return 'Post A-Day Max'. IGNORE the 3n/80ths formula in Schedule 2 (Channel Islands) unless specifically asked." 
    },
    { 
      text: "Triviality Threshold", 
      category: "Retirement Benefits", 
      description: "Monetary threshold for trivial commutation (aggregate limit for cashing out small DB pensions).", 
      type: "Currency", 
      valid_values: [], 
      logic: "Locate the definition of 'Commutation Limit' or 'Trivial Commutation'. Extract the specific monetary amount. STATUTORY DEFAULT: If the scheme document does not specify a limit, the UK statutory trivial commutation limit is £30,000 (aggregate across all pension rights). Label as 'Statutory Default' if using this fallback." 
    },
    { 
      text: "Triviality Small Pots Threshold", 
      category: "Retirement Benefits", 
      description: "Monetary threshold for small pots lump sum (per-pot limit for DC/money purchase pensions).", 
      type: "Currency", 
      valid_values: [], 
      logic: "IMPORTANT: This is DIFFERENT from Triviality Threshold. Small Pots applies to individual DC/money purchase pots, not aggregate DB pensions. Look for a per-pot limit. STATUTORY DEFAULT: If the scheme document does not specify, the UK statutory small pots limit is £10,000 per pot (unlimited pots for occupational schemes, max 3 for personal pensions). Label as 'Statutory Default' if using this fallback." 
    },
    { 
      text: "When the member is past GMP age but retiring before Normal Pension Age, do the ERFs still get applied to the GMP?", 
      category: "GMP / Contracting Out", 
      description: "Application of ERFs to GMP source vs XS only.", 
      type: "Enum", 
      valid_values: ["XS Pension Only", "Each Source"], 
      logic: "SCHEME-SPECIFIC CALCULATION: Examine the early retirement reduction rules in Rule 13 or Schedule 1. If the rules specify that Early Retirement Factors are applied to the 'entire pension' or the 'Retirement Account' as a whole (even if subject to a statutory GMP floor), return 'ERFs applied to each source'." 
    },
    { 
      text: "Pension at Date of Retirement does not cover GMP at GMP Age", 
      category: "GMP / Contracting Out", 
      description: "What process is followed if the total Scheme Pension does not cover the GMP on early retirement.", 
      type: "Enum", 
      valid_values: ["Retirement not allowed", "GMP roll back check", "Step up pension", "Discounted GMP"], 
      logic: "Identify the procedural path for early retirement when the standard pension is below the statutory GMP floor. Specifically check for 'Step-up' or 'Discounted GMP' methods in the 'Contracting-out' or 'GMP' schedules." 
    },
    { 
      text: "GMP at GMP Age measured against?", 
      category: "GMP / Contracting Out", 
      description: "The portion of the pension compared against the GMP to ensure coverage.", 
      type: "Enum", 
      valid_values: ["Pre 97 Service Pension Only", "Whole Pension"], 
      logic: "Determine the scope of service used for the statutory minimum comparison. Look specifically for rules limiting the check to 'Pre-1997' service in Schedule 1 or technical appendices, rather than general pension rules." 
    },
    { 
      text: "Is the GMP check against the Scheme benefits to be compared against a discounted GMP or the statutory GMP at GMPA?", 
      category: "GMP / Contracting Out", 
      description: "Comparison against a discounted value or fixed statutory value.", 
      type: "Enum", 
      valid_values: ["Discounted GMP", "Statutory GMP at GMP Age"], 
      logic: "Search definitions for 'Revalued GMP' or 'GMP Payment Date'. Identify if the comparison uses the fixed statutory value at age 60/65 or an actuarially discounted value at the earlier retirement date." 
    },
    { 
      text: "GMP discount rate to apply", 
      category: "GMP / Contracting Out", 
      description: "The specific interest or discount rate applied to the GMP.", 
      type: "Rate", 
      valid_values: [], 
      logic: "Locate the provision delegating the selection of actuarial factors. If a specific rate (e.g., 2.75%) is not in the text, identify if 'Trustees' or 'Actuary' are empowered to set this assumption." 
    },
    { 
      text: "Is there a minimum amount that the member's residual pension can be?", 
      category: "Retirement Benefits", 
      description: "Restrictions on the minimum allowable residual pension after commutation.", 
      type: "Enum", 
      valid_values: ["Amount", "%", "Spouse's pension", "GMP at GMPA", "GMP at GMPA rolled back"], 
      logic: "Examine commutation limits in technical schedules. Specifically check if the 'Residual Pension' must cover the 'GMP at GMP Age' or statutory minimums, overriding standard cash calculations." 
    },
    { 
      text: "Does the scheme allow for any DC benefits to be exchanged for a pension from the scheme.", 
      category: "Retirement Benefits", 
      description: "Conversion of AVCs/DC accounts into a defined benefit pension.", 
      type: "Boolean", 
      valid_values: [], 
      logic: "Search for 'Trustee Powers' in the Trust Deed Clauses regarding AVCs. Specifically look for permission to use AVC funds to purchase 'Internal Scheme Benefits' or 'Added Years', which overrides standard money purchase annuity rules." 
    },
    { 
      text: "How is GMP treated past GMPD?", 
      category: "GMP / Contracting Out", 
      description: "Methodology for GMP increases past the statutory payment date.", 
      type: "Enum", 
      valid_values: ["LRF", "Statutory", "Max of LRF or statutory"], 
      logic: "Analyze late retirement provisions in the GMP Schedule. Determine if the rule mandates a comparison (Maximum) between Scheme-specific 'Late Retirement Factors' (LRF) and the statutory Section 15 increases." 
    },
    { 
      text: "Are ERF's applied to the pension revalued to ERD or NRD?", 
      category: "Retirement Benefits", 
      description: "Revaluation point used before applying reductions.", 
      type: "Enum", 
      valid_values: ["ERD", "NRD"], 
      logic: "Determine the order of operations for Frozen/Final Salary members. Does the rule say to revalue to 'Normal Retirement Date' first and then cut back, or revalue only to the 'Early Retirement Date'?" 
    },
    { 
      text: "How are part year ERFs calculated?", 
      category: "Retirement Benefits", 
      description: "Interval used for part-year benefit reductions.", 
      type: "String", 
      valid_values: ["Months", "Days", "Pro-Rata"], 
      logic: "Identify the time unit specified for actuarial reductions (e.g., 'complete months'). If unspecified, look for the standard administrative practice mentioned in the Trustee power clauses." 
    },
    { 
      text: "Attained age or months early?", 
      category: "Retirement Benefits", 
      description: "Basis for determining the early retirement reduction factor.", 
      type: "String", 
      valid_values: ["Attained Age", "Years and Months Early"], 
      logic: "Identify if the reduction tables or rules are based on the 'Age' the member has reached or the 'Period' (Years/Months) remaining until Normal Retirement Date." 
    },
    { 
      text: "Is the Spouse/Civil Partner DAR Pension based on the members pre or post commuted pension?", 
      category: "Death Benefits", 
      description: "Whether the spouse/civil partner pension is calculated on the members pension before or after commutation for cash.", 
      type: "Enum", 
      valid_values: ["Pre commuted", "Post commuted"], 
      logic: "Identify the basis for calculating survivor benefits. Look for clauses specifying if the spouse's pension is a percentage of the member's 'full' pension or the 'actual' pension being paid at death." 
    },
    { 
      text: "How many years is the members full pension guaranteed for?", 
      category: "Death Benefits", 
      description: "Where the Rules state when a pension is guaranteed to be paid for a length of time (e.g. 5 years).", 
      type: "Integer", 
      valid_values: [], 
      logic: "Search for 'Guarantee Period' or 'Payment Guarantee' in the death benefits section. Extract the number of years (typically 5 or 10)." 
    },
    { 
      text: "Does the scheme cater for children's pensions on the death of a member?", 
      category: "Death Benefits", 
      description: "Do the rules allow for childrens pensions to be paid on the death of a member? If yes, what is the basis?", 
      type: "Boolean", 
      valid_values: [], 
      logic: "Search for 'Children's Pension' or 'Dependants' Pension' in the death benefits section." 
    }
  ];
  const insertQ = db.prepare("INSERT INTO questions (text, category, description, type, valid_values, handling_logic) VALUES (?, ?, ?, ?, ?, ?)");
  seedQuestions.forEach(q => insertQ.run(
    q.text, 
    q.category, 
    q.description, 
    q.type, 
    JSON.stringify(q.valid_values), 
    q.logic
  ));
}

async function startServer() {
  const app = express();
  app.use(express.json());

  // API Routes
  app.get("/api/projects", (req, res) => {
    const projects = db.prepare("SELECT * FROM projects ORDER BY created_at DESC").all();
    res.json(projects);
  });

  app.post("/api/projects", (req, res) => {
    const { name, type } = req.body;
    const result = db.prepare("INSERT INTO projects (name, type) VALUES (?, ?)").run(name, type);
    db.prepare("INSERT INTO logs (event, status) VALUES (?, ?)").run(`Project created: ${name}`, "Success");
    res.json({ id: result.lastInsertRowid });
  });

  app.delete("/api/projects/:id", (req, res) => {
    db.prepare("DELETE FROM projects WHERE id = ?").run(req.params.id);
    db.prepare("INSERT INTO logs (event, status) VALUES (?, ?)").run(`Project deleted: ${req.params.id}`, "Info");
    res.json({ success: true });
  });

  app.get("/api/documents/:projectId", (req, res) => {
    const docs = db.prepare("SELECT * FROM documents WHERE project_id = ?").all(req.params.projectId);
    res.json(docs);
  });

  app.post("/api/documents", (req, res) => {
    const { projectId, name } = req.body;
    const result = db.prepare("INSERT INTO documents (project_id, name, status) VALUES (?, ?, 'Pending')").run(projectId, name);
    db.prepare("INSERT INTO logs (event, status) VALUES (?, ?)").run(`Document uploaded: ${name}`, "Success");
    res.json({ id: result.lastInsertRowid });
  });

  app.post("/api/documents/index", (req, res) => {
    const { projectId } = req.body;
    db.prepare("UPDATE documents SET status = 'Ready' WHERE project_id = ?").run(projectId);
    db.prepare("INSERT INTO logs (event, status) VALUES (?, ?)").run(`Knowledge base built for project ${projectId}`, "Success");
    res.json({ success: true });
  });

  app.get("/api/questions", (req, res) => {
    const questions = db.prepare("SELECT * FROM questions").all().map((q: any) => ({
      ...q,
      valid_values: q.valid_values ? JSON.parse(q.valid_values) : []
    }));
    res.json(questions);
  });

  app.post("/api/questions", (req, res) => {
    const { text, category, description, type, valid_values, handling_logic } = req.body;
    const result = db.prepare(`
      INSERT INTO questions (text, category, description, type, valid_values, handling_logic) 
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(text, category, description || "", type || "String", JSON.stringify(valid_values || []), handling_logic || "");
    res.json({ id: result.lastInsertRowid });
  });

  app.put("/api/questions/:id", (req, res) => {
    const { text, category, description, type, valid_values, handling_logic } = req.body;
    db.prepare(`
      UPDATE questions 
      SET text = ?, category = ?, description = ?, type = ?, valid_values = ?, handling_logic = ?
      WHERE id = ?
    `).run(text, category, description, type, JSON.stringify(valid_values), handling_logic, req.params.id);
    res.json({ success: true });
  });

  app.delete("/api/questions/:id", (req, res) => {
    db.prepare("DELETE FROM questions WHERE id = ?").run(req.params.id);
    res.json({ success: true });
  });

  app.get("/api/logs", (req, res) => {
    const logs = db.prepare("SELECT * FROM logs ORDER BY timestamp DESC LIMIT 50").all();
    res.json(logs);
  });

  app.post("/api/ask", (req, res) => {
    const { projectId, questionId, customQuestion } = req.body;
    
    // Mock AI Response Logic
    const question = questionId 
      ? db.prepare("SELECT text FROM questions WHERE id = ?").get(questionId) as { text: string }
      : { text: customQuestion };

    const mockResponse = {
      text: `Based on the Trust Deed and Rules (2023), the ${question.text.toLowerCase()} is determined by Clause 14.2. Specifically, it states that benefits are calculated based on the final 3 years of pensionable service.`,
      confidence: Math.random() > 0.3 ? "High" : "Medium",
      citations: JSON.stringify([
        { doc: "Trust Deed 2023", page: 12, text: "Clause 14.2: Final Salary Definition..." },
        { doc: "Scheme Rules", page: 45, text: "Rule 7: Retirement Ages..." }
      ])
    };

    const result = db.prepare("INSERT INTO answers (project_id, question_id, text, confidence, citations) VALUES (?, ?, ?, ?, ?)")
      .run(projectId, questionId || null, mockResponse.text, mockResponse.confidence, mockResponse.citations);

    res.json({ id: result.lastInsertRowid, ...mockResponse, citations: JSON.parse(mockResponse.citations) });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  const PORT = 3000;
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
