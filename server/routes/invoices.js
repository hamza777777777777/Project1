import { Router } from 'express';
import { v4 as uuidv4 } from 'uuid';

const router = Router();

// Get all invoices
router.get('/', (req, res) => {
    const { status, search, limit = 50, offset = 0 } = req.query;
    let query = `
    SELECT i.*, c.name as client_name, c.email as client_email, c.company as client_company
    FROM invoices i
    LEFT JOIN clients c ON i.client_id = c.id
  `;
    const conditions = [];
    const params = [];

    if (status && status !== 'all') {
        conditions.push('i.status = ?');
        params.push(status);
    }
    if (search) {
        conditions.push('(i.invoice_number LIKE ? OR c.name LIKE ? OR c.company LIKE ?)');
        params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }

    if (conditions.length) {
        query += ' WHERE ' + conditions.join(' AND ');
    }
    query += ' ORDER BY i.created_at DESC LIMIT ? OFFSET ?';
    params.push(Number(limit), Number(offset));

    const invoices = req.db.prepare(query).all(...params);
    const total = req.db.prepare(
        `SELECT COUNT(*) as count FROM invoices i LEFT JOIN clients c ON i.client_id = c.id` +
        (conditions.length ? ' WHERE ' + conditions.join(' AND ') : '')
    ).get(...params.slice(0, -2));

    res.json({ invoices, total: total.count });
});

// Get single invoice with items
router.get('/:id', (req, res) => {
    const invoice = req.db.prepare(`
    SELECT i.*, c.name as client_name, c.email as client_email, c.company as client_company,
           c.phone as client_phone, c.address as client_address, c.city as client_city, c.country as client_country
    FROM invoices i
    LEFT JOIN clients c ON i.client_id = c.id
    WHERE i.id = ?
  `).get(req.params.id);

    if (!invoice) return res.status(404).json({ error: 'Invoice not found' });

    const items = req.db.prepare('SELECT * FROM invoice_items WHERE invoice_id = ? ORDER BY sort_order').all(req.params.id);
    res.json({ ...invoice, items });
});

// Create invoice
router.post('/', (req, res) => {
    const id = uuidv4();
    const { client_id, status = 'draft', issue_date, due_date, notes, payment_terms, currency = 'USD', tax_rate = 0, discount = 0, items = [] } = req.body;

    // Get next invoice number
    const setting = req.db.prepare("SELECT value FROM settings WHERE key = 'next_invoice_number'").get();
    const prefix = req.db.prepare("SELECT value FROM settings WHERE key = 'invoice_prefix'").get();
    const nextNum = setting ? parseInt(setting.value) : 1001;
    const invoicePrefix = prefix ? prefix.value : 'INV-';
    const invoice_number = `${invoicePrefix}${nextNum}`;

    // Calculate totals
    let subtotal = 0;
    items.forEach(item => {
        subtotal += (item.quantity || 0) * (item.unit_price || 0);
    });
    const tax_amount = subtotal * (tax_rate / 100);
    const total = subtotal + tax_amount - discount;

    const insertInvoice = req.db.prepare(`
    INSERT INTO invoices (id, invoice_number, client_id, status, issue_date, due_date, subtotal, tax_rate, tax_amount, discount, total, notes, payment_terms, currency)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

    const insertItem = req.db.prepare(`
    INSERT INTO invoice_items (id, invoice_id, description, quantity, unit_price, amount, sort_order)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

    const create = req.db.transaction(() => {
        insertInvoice.run(id, invoice_number, client_id, status, issue_date, due_date, subtotal, tax_rate, tax_amount, discount, total, notes, payment_terms, currency);
        items.forEach((item, index) => {
            insertItem.run(uuidv4(), id, item.description, item.quantity || 1, item.unit_price || 0, (item.quantity || 1) * (item.unit_price || 0), index);
        });
        // Increment next invoice number
        req.db.prepare("UPDATE settings SET value = ? WHERE key = 'next_invoice_number'").run(String(nextNum + 1));
    });
    create();

    const created = req.db.prepare('SELECT * FROM invoices WHERE id = ?').get(id);
    const createdItems = req.db.prepare('SELECT * FROM invoice_items WHERE invoice_id = ? ORDER BY sort_order').all(id);
    res.status(201).json({ ...created, items: createdItems });
});

// Update invoice
router.put('/:id', (req, res) => {
    const { client_id, status, issue_date, due_date, notes, payment_terms, currency, tax_rate = 0, discount = 0, items = [] } = req.body;

    let subtotal = 0;
    items.forEach(item => {
        subtotal += (item.quantity || 0) * (item.unit_price || 0);
    });
    const tax_amount = subtotal * (tax_rate / 100);
    const total = subtotal + tax_amount - discount;

    const update = req.db.transaction(() => {
        req.db.prepare(`
      UPDATE invoices SET client_id=?, status=?, issue_date=?, due_date=?, subtotal=?, tax_rate=?, tax_amount=?, discount=?, total=?, notes=?, payment_terms=?, currency=?, updated_at=CURRENT_TIMESTAMP
      WHERE id=?
    `).run(client_id, status, issue_date, due_date, subtotal, tax_rate, tax_amount, discount, total, notes, payment_terms, currency, req.params.id);

        // Replace items
        req.db.prepare('DELETE FROM invoice_items WHERE invoice_id = ?').run(req.params.id);
        const insertItem = req.db.prepare(`INSERT INTO invoice_items (id, invoice_id, description, quantity, unit_price, amount, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?)`);
        items.forEach((item, index) => {
            insertItem.run(uuidv4(), req.params.id, item.description, item.quantity || 1, item.unit_price || 0, (item.quantity || 1) * (item.unit_price || 0), index);
        });
    });
    update();

    const updated = req.db.prepare('SELECT * FROM invoices WHERE id = ?').get(req.params.id);
    const updatedItems = req.db.prepare('SELECT * FROM invoice_items WHERE invoice_id = ? ORDER BY sort_order').all(req.params.id);
    res.json({ ...updated, items: updatedItems });
});

// Update invoice status
router.patch('/:id/status', (req, res) => {
    const { status } = req.body;
    req.db.prepare('UPDATE invoices SET status=?, updated_at=CURRENT_TIMESTAMP WHERE id=?').run(status, req.params.id);
    const updated = req.db.prepare('SELECT * FROM invoices WHERE id = ?').get(req.params.id);
    res.json(updated);
});

// Delete invoice
router.delete('/:id', (req, res) => {
    req.db.prepare('DELETE FROM invoices WHERE id = ?').run(req.params.id);
    res.json({ success: true });
});

export default router;
