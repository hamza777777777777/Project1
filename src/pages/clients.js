import { api } from '../utils/api.js';
import { icons, formatCurrency, getInitials, showToast } from '../utils/helpers.js';

export async function renderClients(container) {
    await loadClients(container);
}

async function loadClients(container, search = '') {
    const params = search ? { search } : {};
    const clients = await api.getClients(params);

    container.innerHTML = `
    <div class="page-enter">
      <div class="flex-between mb-6">
        <div>
          <h2 style="font-size:var(--font-2xl);font-weight:800;letter-spacing:-0.02em">Clients</h2>
          <p style="color:var(--text-muted);font-size:var(--font-sm)">${clients.length} total clients</p>
        </div>
        <button class="btn btn-primary" id="add-client-btn">
          ${icons.plus} Add Client
        </button>
      </div>

      <!-- Search -->
      <div class="filter-bar">
        <div class="filter-search" style="max-width:400px">
          ${icons.search}
          <input type="text" placeholder="Search clients..." id="client-search" value="${search}" />
        </div>
      </div>

      <!-- Client Cards -->
      ${clients.length > 0 ? `
        <div class="clients-grid">
          ${clients.map((client, i) => `
            <div class="client-card animate-fadeIn stagger-${Math.min(i + 1, 5)}" data-client-id="${client.id}">
              <div class="client-card-header">
                <div class="client-avatar">${getInitials(client.name)}</div>
                <div>
                  <div class="client-card-name">${client.name}</div>
                  <div class="client-card-company">${client.company || client.email || 'No details'}</div>
                </div>
                <div class="ml-auto flex-gap-2">
                  <button class="btn btn-ghost btn-icon btn-sm" data-edit="${client.id}" title="Edit">${icons.edit}</button>
                  <button class="btn btn-ghost btn-icon btn-sm" data-delete="${client.id}" title="Delete">${icons.trash}</button>
                </div>
              </div>
              <div class="client-card-stats">
                <div>
                  <div class="client-card-stat-value">${client.invoice_count || 0}</div>
                  <div class="client-card-stat-label">Invoices</div>
                </div>
                <div>
                  <div class="client-card-stat-value" style="color:var(--color-success)">${formatCurrency(client.total_paid || 0)}</div>
                  <div class="client-card-stat-label">Paid</div>
                </div>
                <div>
                  <div class="client-card-stat-value" style="color:var(--color-warning)">${formatCurrency(client.total_outstanding || 0)}</div>
                  <div class="client-card-stat-label">Outstanding</div>
                </div>
              </div>
            </div>
          `).join('')}
        </div>
      ` : `
        <div class="empty-state">
          ${icons.clients}
          <h3>No clients yet</h3>
          <p>Add your first client to start creating invoices.</p>
          <button class="btn btn-primary" id="add-client-empty">${icons.plus} Add Client</button>
        </div>
      `}
    </div>
  `;

    // Events
    let debounce;
    document.getElementById('client-search')?.addEventListener('input', (e) => {
        clearTimeout(debounce);
        debounce = setTimeout(() => loadClients(container, e.target.value), 300);
    });

    document.getElementById('add-client-btn')?.addEventListener('click', () => showClientModal(container));
    document.getElementById('add-client-empty')?.addEventListener('click', () => showClientModal(container));

    container.querySelectorAll('[data-edit]').forEach(btn => {
        btn.addEventListener('click', async (e) => {
            e.stopPropagation();
            const client = await api.getClient(btn.dataset.edit);
            showClientModal(container, client);
        });
    });

    container.querySelectorAll('[data-delete]').forEach(btn => {
        btn.addEventListener('click', async (e) => {
            e.stopPropagation();
            if (confirm('Are you sure you want to delete this client?')) {
                try {
                    await api.deleteClient(btn.dataset.delete);
                    showToast('Client deleted');
                    loadClients(container);
                } catch (err) {
                    showToast(err.message, 'error');
                }
            }
        });
    });
}

function showClientModal(container, editClient = null) {
    const existing = document.querySelector('.modal-overlay');
    if (existing) existing.remove();

    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.innerHTML = `
    <div class="modal">
      <div class="modal-header">
        <h3 class="modal-title">${editClient ? 'Edit Client' : 'Add New Client'}</h3>
        <button class="btn btn-ghost btn-icon" id="modal-close">${icons.x}</button>
      </div>
      <div class="modal-body">
        <div class="form-row">
          <div class="form-group">
            <label class="form-label">Full Name *</label>
            <input type="text" class="form-input" id="client-name" value="${editClient?.name || ''}" placeholder="John Smith" />
          </div>
          <div class="form-group">
            <label class="form-label">Company</label>
            <input type="text" class="form-input" id="client-company" value="${editClient?.company || ''}" placeholder="Acme Corp" />
          </div>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label class="form-label">Email</label>
            <input type="email" class="form-input" id="client-email" value="${editClient?.email || ''}" placeholder="john@example.com" />
          </div>
          <div class="form-group">
            <label class="form-label">Phone</label>
            <input type="text" class="form-input" id="client-phone" value="${editClient?.phone || ''}" placeholder="+1-555-0123" />
          </div>
        </div>
        <div class="form-group">
          <label class="form-label">Address</label>
          <input type="text" class="form-input" id="client-address" value="${editClient?.address || ''}" placeholder="123 Main St" />
        </div>
        <div class="form-row">
          <div class="form-group">
            <label class="form-label">City</label>
            <input type="text" class="form-input" id="client-city" value="${editClient?.city || ''}" placeholder="New York, NY 10001" />
          </div>
          <div class="form-group">
            <label class="form-label">Country</label>
            <input type="text" class="form-input" id="client-country" value="${editClient?.country || ''}" placeholder="United States" />
          </div>
        </div>
        <div class="form-group">
          <label class="form-label">Notes</label>
          <textarea class="form-textarea" id="client-notes" placeholder="Internal notes about this client...">${editClient?.notes || ''}</textarea>
        </div>
      </div>
      <div class="modal-footer">
        <button class="btn btn-secondary" id="modal-cancel">Cancel</button>
        <button class="btn btn-primary" id="modal-save">${editClient ? 'Update Client' : 'Add Client'}</button>
      </div>
    </div>
  `;

    document.body.appendChild(overlay);

    // Close handlers
    const close = () => overlay.remove();
    overlay.querySelector('#modal-close').addEventListener('click', close);
    overlay.querySelector('#modal-cancel').addEventListener('click', close);
    overlay.addEventListener('click', (e) => { if (e.target === overlay) close(); });

    // Save handler
    overlay.querySelector('#modal-save').addEventListener('click', async () => {
        const name = document.getElementById('client-name').value.trim();
        if (!name) {
            showToast('Client name is required', 'error');
            return;
        }

        const data = {
            name,
            company: document.getElementById('client-company').value.trim(),
            email: document.getElementById('client-email').value.trim(),
            phone: document.getElementById('client-phone').value.trim(),
            address: document.getElementById('client-address').value.trim(),
            city: document.getElementById('client-city').value.trim(),
            country: document.getElementById('client-country').value.trim(),
            notes: document.getElementById('client-notes').value.trim(),
        };

        try {
            if (editClient) {
                await api.updateClient(editClient.id, data);
                showToast('Client updated!');
            } else {
                await api.createClient(data);
                showToast('Client added!');
            }
            close();
            loadClients(container);
        } catch (err) {
            showToast(err.message, 'error');
        }
    });
}
