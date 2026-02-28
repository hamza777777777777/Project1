import { Router } from 'express';
import { v4 as uuidv4 } from 'uuid';

const router = Router();

// Get all clients
router.get('/', (req, res) => {
    const { search } = req.query;
    let query = `
    SELECT c.*, 
      COUNT(i.id) as invoice_count,
      COALESCE(SUM(CASE WHEN i.status = 'paid' THEN i.total ELSE 0 END), 0) as total_paid,
      COALESCE(SUM(CASE WHEN i.status IN ('sent','overdue') THEN i.total ELSE 0 END), 0) as total_outstanding
    FROM clients c
    LEFT JOIN invoices i ON c.id = i.client_id
  `;
    const params = [];
    if (search) {
        query += ' WHERE c.name LIKE ? OR c.email LIKE ? OR c.company LIKE ?';
        params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }
    query += ' GROUP BY c.id ORDER BY c.created_at DESC';

    const clients = req.db.prepare(query).all(...params);
    res.json(clients);
});

// Get single client
router.get('/:id', (req, res) => {
    const client = req.db.prepare('SELECT * FROM clients WHERE id = ?').get(req.params.id);
    if (!client) return res.status(404).json({ error: 'Client not found' });

    const invoices = req.db.prepare(`
    SELECT * FROM invoices WHERE client_id = ? ORDER BY created_at DESC
  `).all(req.params.id);

    res.json({ ...client, invoices });
});

// Create client
router.post('/', (req, res) => {
    const id = uuidv4();
    const { name, email, phone, company, address, city, country, notes } = req.body;

    req.db.prepare(`
    INSERT INTO clients (id, name, email, phone, company, address, city, country, notes)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(id, name, email || '', phone || '', company || '', address || '', city || '', country || '', notes || '');

    const created = req.db.prepare('SELECT * FROM clients WHERE id = ?').get(id);
    res.status(201).json(created);
});

// Update client
router.put('/:id', (req, res) => {
    const { name, email, phone, company, address, city, country, notes } = req.body;

    req.db.prepare(`
    UPDATE clients SET name=?, email=?, phone=?, company=?, address=?, city=?, country=?, notes=?, updated_at=CURRENT_TIMESTAMP
    WHERE id=?
  `).run(name, email || '', phone || '', company || '', address || '', city || '', country || '', notes || '', req.params.id);

    const updated = req.db.prepare('SELECT * FROM clients WHERE id = ?').get(req.params.id);
    res.json(updated);
});

// Delete client
router.delete('/:id', (req, res) => {
    req.db.prepare('DELETE FROM clients WHERE id = ?').run(req.params.id);
    res.json({ success: true });
});

export default router;
