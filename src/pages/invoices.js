import { api } from '../utils/api.js';
import { icons, formatCurrency, formatDate, showToast } from '../utils/helpers.js';

let currentFilter = 'all';
let searchQuery = '';

export async function renderInvoices(container) {
    currentFilter = 'all';
    searchQuery = '';
    await loadInvoices(container);
}

async function loadInvoices(container) {
    const params = {};
    if (currentFilter !== 'all') params.status = currentFilter;
    if (searchQuery) params.search = searchQuery;

    const data = await api.getInvoices(params);
    const { invoices } = data;

    container.innerHTML = `
    <div class="page-enter">
      <div class="flex-between mb-6">
        <div>
          <h2 style="font-size:var(--font-2xl);font-weight:800;letter-spacing:-0.02em;">Invoices</h2>
          <p style="color:var(--text-muted);font-size:var(--font-sm);">Manage and track all your invoices</p>
        </div>
        <a href="#/invoice-builder" class="btn btn-primary">
          ${icons.plus} New Invoice
        </a>
      </div>

      <!-- Filter Bar -->
      <div class="filter-bar">
        <div class="filter-tabs">
          ${['all', 'draft', 'sent', 'paid', 'overdue'].map(status => `
            <button class="filter-tab ${currentFilter === status ? 'active' : ''}" data-filter="${status}">
              ${status.charAt(0).toUpperCase() + status.slice(1)}
            </button>
          `).join('')}
        </div>
        <div class="filter-search">
          ${icons.search}
          <input type="text" placeholder="Search invoices..." id="invoice-search" value="${searchQuery}" />
        </div>
      </div>

      <!-- Invoice Table -->
      ${invoices.length > 0 ? `
        <div class="table-container animate-fadeIn">
          <table class="table">
            <thead>
              <tr>
                <th>Invoice</th>
                <th>Client</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Issue Date</th>
                <th>Due Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              ${invoices.map(inv => `
                <tr>
                  <td><strong style="color:var(--brand-primary-light)">${inv.invoice_number}</strong></td>
                  <td>
                    <div style="font-weight:500">${inv.client_name || 'No Client'}</div>
                    ${inv.client_company ? `<div style="font-size:var(--font-xs);color:var(--text-muted)">${inv.client_company}</div>` : ''}
                  </td>
                  <td><strong>${formatCurrency(inv.total)}</strong></td>
                  <td><span class="badge badge-${inv.status}">${inv.status}</span></td>
                  <td style="color:var(--text-muted)">${formatDate(inv.issue_date)}</td>
                  <td style="color:var(--text-muted)">${formatDate(inv.due_date)}</td>
                  <td>
                    <div class="table-actions">
                      <button class="btn btn-ghost btn-icon btn-sm" onclick="viewInvoice('${inv.id}')" title="View">
                        ${icons.eye}
                      </button>
                      ${inv.status === 'draft' ? `
                        <button class="btn btn-ghost btn-icon btn-sm" data-action="send" data-id="${inv.id}" title="Mark as Sent">
                          ${icons.send}
                        </button>
                      ` : ''}
                      ${inv.status === 'sent' || inv.status === 'overdue' ? `
                        <button class="btn btn-ghost btn-icon btn-sm" data-action="paid" data-id="${inv.id}" title="Mark as Paid">
                          ${icons.check}
                        </button>
                      ` : ''}
                      <button class="btn btn-ghost btn-icon btn-sm" data-action="delete" data-id="${inv.id}" title="Delete">
                        ${icons.trash}
                      </button>
                    </div>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      ` : `
        <div class="empty-state animate-fadeIn">
          ${icons.fileText}
          <h3>No invoices found</h3>
          <p>Create your first invoice to get started with tracking payments.</p>
          <a href="#/invoice-builder" class="btn btn-primary">
            ${icons.plus} Create Invoice
          </a>
        </div>
      `}
    </div>
  `;

    // Event listeners
    container.querySelectorAll('.filter-tab').forEach(tab => {
        tab.addEventListener('click', () => {
            currentFilter = tab.dataset.filter;
            loadInvoices(container);
        });
    });

    const searchInput = document.getElementById('invoice-search');
    let debounceTimer;
    searchInput?.addEventListener('input', (e) => {
        clearTimeout(debounceTimer);
        debounceTimer = setTimeout(() => {
            searchQuery = e.target.value;
            loadInvoices(container);
        }, 300);
    });

    // Action buttons
    container.querySelectorAll('[data-action]').forEach(btn => {
        btn.addEventListener('click', async () => {
            const action = btn.dataset.action;
            const id = btn.dataset.id;
            try {
                if (action === 'delete') {
                    if (confirm('Are you sure you want to delete this invoice?')) {
                        await api.deleteInvoice(id);
                        showToast('Invoice deleted successfully');
                        loadInvoices(container);
                    }
                } else if (action === 'send') {
                    await api.updateInvoiceStatus(id, 'sent');
                    showToast('Invoice marked as sent');
                    loadInvoices(container);
                } else if (action === 'paid') {
                    await api.updateInvoiceStatus(id, 'paid');
                    showToast('Invoice marked as paid');
                    loadInvoices(container);
                }
            } catch (err) {
                showToast(err.message, 'error');
            }
        });
    });
}

// Make viewInvoice globally accessible
window.viewInvoice = (id) => {
    window.location.hash = `#/invoice-builder?id=${id}`;
};
