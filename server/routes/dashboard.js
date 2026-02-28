import { Router } from 'express';

const router = Router();

router.get('/', (req, res) => {
    // Summary stats
    const totalRevenue = req.db.prepare("SELECT COALESCE(SUM(total), 0) as val FROM invoices WHERE status = 'paid'").get().val;
    const pendingRevenue = req.db.prepare("SELECT COALESCE(SUM(total), 0) as val FROM invoices WHERE status = 'sent'").get().val;
    const overdueRevenue = req.db.prepare("SELECT COALESCE(SUM(total), 0) as val FROM invoices WHERE status = 'overdue'").get().val;
    const totalInvoices = req.db.prepare("SELECT COUNT(*) as val FROM invoices").get().val;
    const totalClients = req.db.prepare("SELECT COUNT(*) as val FROM clients").get().val;
    const draftCount = req.db.prepare("SELECT COUNT(*) as val FROM invoices WHERE status = 'draft'").get().val;
    const paidCount = req.db.prepare("SELECT COUNT(*) as val FROM invoices WHERE status = 'paid'").get().val;
    const sentCount = req.db.prepare("SELECT COUNT(*) as val FROM invoices WHERE status = 'sent'").get().val;
    const overdueCount = req.db.prepare("SELECT COUNT(*) as val FROM invoices WHERE status = 'overdue'").get().val;

    // Monthly revenue (last 12 months)
    const monthlyRevenue = req.db.prepare(`
    SELECT 
      strftime('%Y-%m', issue_date) as month,
      SUM(CASE WHEN status = 'paid' THEN total ELSE 0 END) as paid,
      SUM(CASE WHEN status IN ('sent','overdue') THEN total ELSE 0 END) as pending,
      COUNT(*) as count
    FROM invoices
    WHERE issue_date >= date('now', '-12 months')
    GROUP BY strftime('%Y-%m', issue_date)
    ORDER BY month ASC
  `).all();

    // Recent invoices
    const recentInvoices = req.db.prepare(`
    SELECT i.*, c.name as client_name
    FROM invoices i
    LEFT JOIN clients c ON i.client_id = c.id
    ORDER BY i.created_at DESC
    LIMIT 5
  `).all();

    // Top clients by revenue
    const topClients = req.db.prepare(`
    SELECT c.name, c.company, 
      COALESCE(SUM(i.total), 0) as total_revenue,
      COUNT(i.id) as invoice_count
    FROM clients c
    LEFT JOIN invoices i ON c.id = i.client_id AND i.status = 'paid'
    GROUP BY c.id
    ORDER BY total_revenue DESC
    LIMIT 5
  `).all();

    res.json({
        stats: {
            totalRevenue,
            pendingRevenue,
            overdueRevenue,
            totalInvoices,
            totalClients,
            draftCount,
            paidCount,
            sentCount,
            overdueCount
        },
        monthlyRevenue,
        recentInvoices,
        topClients
    });
});

export default router;
