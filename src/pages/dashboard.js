import { api } from '../utils/api.js';
import { icons, formatCurrency, formatDate } from '../utils/helpers.js';

export async function renderDashboard(container) {
    const data = await api.getDashboard();
    const { stats, monthlyRevenue, recentInvoices, topClients } = data;

    container.innerHTML = `
    <div class="page-enter">
      <!-- Stat Cards -->
      <div class="stat-cards">
        <div class="stat-card animate-fadeIn stagger-1">
          <div class="stat-card-header">
            <span class="stat-card-label">Total Revenue</span>
            <div class="stat-card-icon">${icons.dollarSign}</div>
          </div>
          <div class="stat-card-value">${formatCurrency(stats.totalRevenue)}</div>
          <div class="stat-card-footer">${stats.paidCount} paid invoices</div>
        </div>
        <div class="stat-card animate-fadeIn stagger-2">
          <div class="stat-card-header">
            <span class="stat-card-label">Pending</span>
            <div class="stat-card-icon">${icons.clock}</div>
          </div>
          <div class="stat-card-value">${formatCurrency(stats.pendingRevenue)}</div>
          <div class="stat-card-footer">${stats.sentCount} sent invoices</div>
        </div>
        <div class="stat-card animate-fadeIn stagger-3">
          <div class="stat-card-header">
            <span class="stat-card-label">Overdue</span>
            <div class="stat-card-icon">${icons.alertTriangle}</div>
          </div>
          <div class="stat-card-value">${formatCurrency(stats.overdueRevenue)}</div>
          <div class="stat-card-footer">${stats.overdueCount} overdue invoices</div>
        </div>
        <div class="stat-card animate-fadeIn stagger-4">
          <div class="stat-card-header">
            <span class="stat-card-label">Clients</span>
            <div class="stat-card-icon">${icons.clients}</div>
          </div>
          <div class="stat-card-value">${stats.totalClients}</div>
          <div class="stat-card-footer">${stats.totalInvoices} total invoices</div>
        </div>
      </div>

      <!-- Charts -->
      <div class="charts-grid animate-fadeIn">
        <div class="chart-card">
          <div class="card-header">
            <div>
              <div class="card-title">Revenue Overview</div>
              <div class="card-subtitle">Monthly paid vs pending revenue</div>
            </div>
          </div>
          <canvas id="revenue-chart"></canvas>
        </div>
        <div class="chart-card">
          <div class="card-header">
            <div>
              <div class="card-title">Invoice Status</div>
              <div class="card-subtitle">Breakdown by status</div>
            </div>
          </div>
          <canvas id="status-chart"></canvas>
        </div>
      </div>

      <!-- Recent Invoices & Top Clients -->
      <div class="charts-grid">
        <div class="card animate-fadeIn">
          <div class="card-header">
            <div class="card-title">Recent Invoices</div>
            <a href="#/invoices" class="btn btn-ghost btn-sm">View All ${icons.chevronRight}</a>
          </div>
          <div class="table-container" style="border:none;">
            <table class="table">
              <thead>
                <tr>
                  <th>Invoice</th>
                  <th>Client</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                ${recentInvoices.map(inv => `
                  <tr>
                    <td><strong>${inv.invoice_number}</strong></td>
                    <td>${inv.client_name || 'Unknown'}</td>
                    <td>${formatCurrency(inv.total)}</td>
                    <td><span class="badge badge-${inv.status}">${inv.status}</span></td>
                    <td style="color: var(--text-muted)">${formatDate(inv.issue_date)}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
        <div class="card animate-fadeIn">
          <div class="card-header">
            <div class="card-title">Top Clients</div>
          </div>
          ${topClients.map((client, i) => `
            <div style="display:flex;align-items:center;gap:var(--space-3);padding:var(--space-3) 0;${i < topClients.length - 1 ? 'border-bottom:1px solid var(--border-secondary);' : ''}">
              <div style="width:32px;height:32px;border-radius:var(--radius-full);background:var(--brand-gradient);display:flex;align-items:center;justify-content:center;font-weight:700;font-size:var(--font-xs);color:white;flex-shrink:0;">
                ${client.name.split(' ').map(w => w[0]).join('').slice(0, 2)}
              </div>
              <div style="flex:1;min-width:0;">
                <div style="font-weight:600;font-size:var(--font-sm);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${client.name}</div>
                <div style="font-size:var(--font-xs);color:var(--text-muted);">${client.invoice_count} invoices</div>
              </div>
              <div style="font-weight:700;font-size:var(--font-sm);color:var(--color-success);">${formatCurrency(client.total_revenue)}</div>
            </div>
          `).join('')}
        </div>
      </div>
    </div>
  `;

    // Render charts
    await renderCharts(monthlyRevenue, stats);
}

async function renderCharts(monthlyRevenue, stats) {
    // Dynamically import Chart.js
    const { Chart, registerables } = await import('https://cdn.jsdelivr.net/npm/chart.js@4.4.0/+esm');
    Chart.register(...registerables);

    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const textColor = isDark ? '#9494AA' : '#6B6B80';
    const gridColor = isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)';

    // Revenue Chart
    const revenueCtx = document.getElementById('revenue-chart');
    if (revenueCtx) {
        new Chart(revenueCtx, {
            type: 'line',
            data: {
                labels: monthlyRevenue.map(m => {
                    const [y, mo] = m.month.split('-');
                    return new Date(y, mo - 1).toLocaleDateString('en-US', { month: 'short' });
                }),
                datasets: [
                    {
                        label: 'Paid',
                        data: monthlyRevenue.map(m => m.paid),
                        borderColor: '#6C5CE7',
                        backgroundColor: 'rgba(108, 92, 231, 0.1)',
                        fill: true,
                        tension: 0.4,
                        borderWidth: 2,
                        pointRadius: 4,
                        pointBackgroundColor: '#6C5CE7',
                    },
                    {
                        label: 'Pending',
                        data: monthlyRevenue.map(m => m.pending),
                        borderColor: '#00CEC9',
                        backgroundColor: 'rgba(0, 206, 201, 0.1)',
                        fill: true,
                        tension: 0.4,
                        borderWidth: 2,
                        pointRadius: 4,
                        pointBackgroundColor: '#00CEC9',
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'top',
                        labels: { color: textColor, usePointStyle: true, pointStyle: 'circle', padding: 20 }
                    }
                },
                scales: {
                    x: { ticks: { color: textColor }, grid: { color: gridColor } },
                    y: { ticks: { color: textColor, callback: v => '$' + v.toLocaleString() }, grid: { color: gridColor } }
                }
            }
        });
    }

    // Status Doughnut Chart
    const statusCtx = document.getElementById('status-chart');
    if (statusCtx) {
        new Chart(statusCtx, {
            type: 'doughnut',
            data: {
                labels: ['Paid', 'Sent', 'Draft', 'Overdue'],
                datasets: [{
                    data: [stats.paidCount, stats.sentCount, stats.draftCount, stats.overdueCount],
                    backgroundColor: ['#00B894', '#74B9FF', '#636e72', '#E17055'],
                    borderWidth: 0,
                    spacing: 4,
                    borderRadius: 6,
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                cutout: '70%',
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: { color: textColor, usePointStyle: true, pointStyle: 'circle', padding: 16 }
                    }
                }
            }
        });
    }
}
