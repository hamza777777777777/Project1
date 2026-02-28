import express from 'express';
import cors from 'cors';
import Database from 'better-sqlite3';
import { fileURLToPath } from 'url';
import path from 'path';
import invoiceRoutes from './routes/invoices.js';
import clientRoutes from './routes/clients.js';
import dashboardRoutes from './routes/dashboard.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3001;

// Database setup
const db = new Database(path.join(__dirname, 'invoiceforge.db'));
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

// Create tables
db.exec(`
  CREATE TABLE IF NOT EXISTS clients (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT,
    phone TEXT,
    company TEXT,
    address TEXT,
    city TEXT,
    country TEXT,
    notes TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS invoices (
    id TEXT PRIMARY KEY,
    invoice_number TEXT NOT NULL UNIQUE,
    client_id TEXT,
    status TEXT DEFAULT 'draft' CHECK(status IN ('draft','sent','paid','overdue','cancelled')),
    issue_date TEXT NOT NULL,
    due_date TEXT NOT NULL,
    subtotal REAL DEFAULT 0,
    tax_rate REAL DEFAULT 0,
    tax_amount REAL DEFAULT 0,
    discount REAL DEFAULT 0,
    total REAL DEFAULT 0,
    notes TEXT,
    payment_terms TEXT,
    currency TEXT DEFAULT 'USD',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (client_id) REFERENCES clients(id) ON DELETE SET NULL
  );

  CREATE TABLE IF NOT EXISTS invoice_items (
    id TEXT PRIMARY KEY,
    invoice_id TEXT NOT NULL,
    description TEXT NOT NULL,
    quantity REAL DEFAULT 1,
    unit_price REAL DEFAULT 0,
    amount REAL DEFAULT 0,
    sort_order INTEGER DEFAULT 0,
    FOREIGN KEY (invoice_id) REFERENCES invoices(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT
  );
`);

// Seed default settings
const existingSettings = db.prepare('SELECT COUNT(*) as count FROM settings').get();
if (existingSettings.count === 0) {
    const insertSetting = db.prepare('INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)');
    const seedSettings = db.transaction(() => {
        insertSetting.run('business_name', 'My Business');
        insertSetting.run('business_email', 'hello@mybusiness.com');
        insertSetting.run('business_phone', '');
        insertSetting.run('business_address', '');
        insertSetting.run('business_city', '');
        insertSetting.run('business_country', '');
        insertSetting.run('currency', 'USD');
        insertSetting.run('tax_rate', '10');
        insertSetting.run('payment_terms', 'Net 30');
        insertSetting.run('invoice_prefix', 'INV-');
        insertSetting.run('next_invoice_number', '1001');
        insertSetting.run('theme', 'dark');
    });
    seedSettings();
}

// Seed sample data if empty
const clientCount = db.prepare('SELECT COUNT(*) as count FROM clients').get();
if (clientCount.count === 0) {
    const { v4: uuidv4 } = await import('uuid');

    const insertClient = db.prepare(`INSERT INTO clients (id, name, email, phone, company, address, city, country) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`);
    const insertInvoice = db.prepare(`INSERT INTO invoices (id, invoice_number, client_id, status, issue_date, due_date, subtotal, tax_rate, tax_amount, total, notes, currency) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`);
    const insertItem = db.prepare(`INSERT INTO invoice_items (id, invoice_id, description, quantity, unit_price, amount, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?)`);

    const seedData = db.transaction(() => {
        // Clients
        const c1 = uuidv4(), c2 = uuidv4(), c3 = uuidv4(), c4 = uuidv4();
        insertClient.run(c1, 'Acme Corporation', 'billing@acme.com', '+1-555-0101', 'Acme Corp', '123 Business Ave', 'New York, NY 10001', 'United States');
        insertClient.run(c2, 'TechStart Inc', 'finance@techstart.io', '+1-555-0202', 'TechStart', '456 Innovation Blvd', 'San Francisco, CA 94105', 'United States');
        insertClient.run(c3, 'Design Studio Pro', 'hello@designstudio.co', '+44-20-7946-0958', 'Design Studio Pro', '10 Creative Lane', 'London EC2A 4NE', 'United Kingdom');
        insertClient.run(c4, 'Global Retail Ltd', 'accounts@globalretail.com', '+61-2-9876-5432', 'Global Retail', '789 Commerce St', 'Sydney NSW 2000', 'Australia');

        // Invoices
        const i1 = uuidv4(), i2 = uuidv4(), i3 = uuidv4(), i4 = uuidv4(), i5 = uuidv4();

        insertInvoice.run(i1, 'INV-1001', c1, 'paid', '2026-01-15', '2026-02-14', 4500, 10, 450, 4950, 'Website redesign project - Phase 1', 'USD');
        insertItem.run(uuidv4(), i1, 'UI/UX Design & Wireframes', 1, 2000, 2000, 1);
        insertItem.run(uuidv4(), i1, 'Frontend Development', 1, 2000, 2000, 2);
        insertItem.run(uuidv4(), i1, 'Project Management', 10, 50, 500, 3);

        insertInvoice.run(i2, 'INV-1002', c2, 'paid', '2026-01-20', '2026-02-19', 8200, 10, 820, 9020, 'Mobile app development - Sprint 3', 'USD');
        insertItem.run(uuidv4(), i2, 'React Native Development (80 hrs)', 80, 75, 6000, 1);
        insertItem.run(uuidv4(), i2, 'API Integration', 1, 1500, 1500, 2);
        insertItem.run(uuidv4(), i2, 'QA Testing', 1, 700, 700, 3);

        insertInvoice.run(i3, 'INV-1003', c3, 'sent', '2026-02-10', '2026-03-12', 3200, 10, 320, 3520, 'Brand identity package', 'USD');
        insertItem.run(uuidv4(), i3, 'Logo Design (3 concepts)', 1, 1500, 1500, 1);
        insertItem.run(uuidv4(), i3, 'Brand Guidelines Document', 1, 1000, 1000, 2);
        insertItem.run(uuidv4(), i3, 'Social Media Kit', 1, 700, 700, 3);

        insertInvoice.run(i4, 'INV-1004', c4, 'overdue', '2026-01-05', '2026-02-04', 6800, 10, 680, 7480, 'E-commerce platform maintenance', 'USD');
        insertItem.run(uuidv4(), i4, 'Monthly Maintenance (Jan)', 1, 2500, 2500, 1);
        insertItem.run(uuidv4(), i4, 'Performance Optimization', 1, 2300, 2300, 2);
        insertItem.run(uuidv4(), i4, 'Security Audit', 1, 2000, 2000, 3);

        insertInvoice.run(i5, 'INV-1005', c1, 'draft', '2026-02-28', '2026-03-30', 5500, 10, 550, 6050, 'Website redesign - Phase 2', 'USD');
        insertItem.run(uuidv4(), i5, 'Backend Development', 1, 3000, 3000, 1);
        insertItem.run(uuidv4(), i5, 'Database Design & Migration', 1, 1500, 1500, 2);
        insertItem.run(uuidv4(), i5, 'Deployment & DevOps Setup', 1, 1000, 1000, 3);
    });
    seedData();
}

// Middleware
app.use(cors());
app.use(express.json());

// Make db available to routes
app.use((req, res, next) => {
    req.db = db;
    next();
});

// API routes
app.use('/api/invoices', invoiceRoutes);
app.use('/api/clients', clientRoutes);
app.use('/api/dashboard', dashboardRoutes);

// Settings routes
app.get('/api/settings', (req, res) => {
    const settings = req.db.prepare('SELECT key, value FROM settings').all();
    const result = {};
    settings.forEach(s => { result[s.key] = s.value; });
    res.json(result);
});

app.put('/api/settings', (req, res) => {
    const update = req.db.prepare('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)');
    const updateAll = req.db.transaction((settings) => {
        for (const [key, value] of Object.entries(settings)) {
            update.run(key, String(value));
        }
    });
    updateAll(req.body);
    res.json({ success: true });
});

// Serve static files in production
const distPath = path.join(__dirname, '..', 'dist');
app.use(express.static(distPath));
app.get('*', (req, res) => {
    res.sendFile(path.join(distPath, 'index.html'));
});

app.listen(PORT, () => {
    console.log(`🚀 InvoiceForge server running on http://localhost:${PORT}`);
});
