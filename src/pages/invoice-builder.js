import { api } from '../utils/api.js';
import { icons, formatCurrency, showToast } from '../utils/helpers.js';

let items = [{ description: '', quantity: 1, unit_price: 0 }];
let invoiceData = {};
let clients = [];
let settings = {};
let editMode = false;
let editId = null;

export async function renderInvoiceBuilder(container) {
    // Check for edit mode
    const urlParams = new URLSearchParams(window.location.hash.split('?')[1] || '');
    editId = urlParams.get('id');
    editMode = !!editId;

    // Load clients and settings
    [clients, settings] = await Promise.all([api.getClients(), api.getSettings()]);

    if (editMode) {
        const inv = await api.getInvoice(editId);
        invoiceData = inv;
        items = inv.items && inv.items.length > 0 ? inv.items.map(it => ({
            description: it.description,
            quantity: it.quantity,
            unit_price: it.unit_price
        })) : [{ description: '', quantity: 1, unit_price: 0 }];
    } else {
        const today = new Date().toISOString().split('T')[0];
        const due = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
        invoiceData = {
            client_id: '',
            issue_date: today,
            due_date: due,
            tax_rate: parseFloat(settings.tax_rate) || 0,
            discount: 0,
            notes: '',
            payment_terms: settings.payment_terms || 'Net 30',
            currency: settings.currency || 'USD'
        };
        items = [{ description: '', quantity: 1, unit_price: 0 }];
    }

    renderForm(container);
}

function calculateTotals() {
    const subtotal = items.reduce((sum, item) => sum + (item.quantity || 0) * (item.unit_price || 0), 0);
    const taxRate = parseFloat(invoiceData.tax_rate) || 0;
    const taxAmount = subtotal * (taxRate / 100);
    const discount = parseFloat(invoiceData.discount) || 0;
    const total = subtotal + taxAmount - discount;
    return { subtotal, taxAmount, discount, total };
}

function renderForm(container) {
    const { subtotal, taxAmount, discount, total } = calculateTotals();

    container.innerHTML = `
    <div class="page-enter">
      <div class="flex-between mb-6">
        <div>
          <h2 style="font-size:var(--font-2xl);font-weight:800;letter-spacing:-0.02em">
            ${editMode ? 'Edit Invoice' : 'Create New Invoice'}
          </h2>
          <p style="color:var(--text-muted);font-size:var(--font-sm)">
            ${editMode ? `Editing ${invoiceData.invoice_number}` : 'Fill in the details to generate a professional invoice'}
          </p>
        </div>
        <div class="flex-gap-3">
          <a href="#/invoices" class="btn btn-secondary">Cancel</a>
          <button class="btn btn-primary" id="save-invoice-btn">
            ${icons.check} ${editMode ? 'Update Invoice' : 'Create Invoice'}
          </button>
        </div>
      </div>

      <div class="invoice-builder">
        <!-- Form Side -->
        <div class="invoice-form">
          <h3 style="font-weight:700;margin-bottom:var(--space-5)">Invoice Details</h3>

          <div class="form-row">
            <div class="form-group">
              <label class="form-label">Client</label>
              <select class="form-select" id="inv-client">
                <option value="">Select a client</option>
                ${clients.map(c => `<option value="${c.id}" ${invoiceData.client_id === c.id ? 'selected' : ''}>${c.name}${c.company ? ' (' + c.company + ')' : ''}</option>`).join('')}
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">Currency</label>
              <select class="form-select" id="inv-currency">
                ${['USD', 'EUR', 'GBP', 'AUD', 'CAD', 'INR'].map(c => `<option value="${c}" ${invoiceData.currency === c ? 'selected' : ''}>${c}</option>`).join('')}
              </select>
            </div>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label class="form-label">Issue Date</label>
              <input type="date" class="form-input" id="inv-issue-date" value="${invoiceData.issue_date || ''}" />
            </div>
            <div class="form-group">
              <label class="form-label">Due Date</label>
              <input type="date" class="form-input" id="inv-due-date" value="${invoiceData.due_date || ''}" />
            </div>
          </div>

          <!-- Line Items -->
          <h3 style="font-weight:700;margin:var(--space-6) 0 var(--space-4)">Line Items</h3>
          <table class="line-items-table">
            <thead>
              <tr>
                <th class="col-desc">Description</th>
                <th class="col-qty">Qty</th>
                <th class="col-price">Price</th>
                <th class="col-amount">Amount</th>
                <th class="col-action"></th>
              </tr>
            </thead>
            <tbody id="line-items-body">
              ${items.map((item, i) => `
                <tr data-index="${i}">
                  <td class="col-desc"><input type="text" value="${item.description}" data-field="description" placeholder="Service description..." /></td>
                  <td class="col-qty"><input type="number" value="${item.quantity}" data-field="quantity" min="0" step="1" /></td>
                  <td class="col-price"><input type="number" value="${item.unit_price}" data-field="unit_price" min="0" step="0.01" /></td>
                  <td class="col-amount text-right" style="padding:var(--space-3);font-weight:600;color:var(--text-primary)">${formatCurrency((item.quantity || 0) * (item.unit_price || 0), invoiceData.currency)}</td>
                  <td class="col-action">
                    ${items.length > 1 ? `<button class="btn btn-ghost btn-icon btn-sm" data-remove-item="${i}">${icons.x}</button>` : ''}
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
          <button class="btn btn-ghost btn-sm mt-4" id="add-item-btn">${icons.plus} Add Line Item</button>

          <!-- Totals & Taxes -->
          <div class="form-row mt-6">
            <div class="form-group">
              <label class="form-label">Tax Rate (%)</label>
              <input type="number" class="form-input" id="inv-tax-rate" value="${invoiceData.tax_rate || 0}" min="0" step="0.5" />
            </div>
            <div class="form-group">
              <label class="form-label">Discount ($)</label>
              <input type="number" class="form-input" id="inv-discount" value="${invoiceData.discount || 0}" min="0" step="0.01" />
            </div>
          </div>

          <div class="invoice-totals">
            <div class="invoice-total-row">
              <span style="color:var(--text-muted)">Subtotal</span>
              <span>${formatCurrency(subtotal, invoiceData.currency)}</span>
            </div>
            <div class="invoice-total-row">
              <span style="color:var(--text-muted)">Tax (${invoiceData.tax_rate || 0}%)</span>
              <span>${formatCurrency(taxAmount, invoiceData.currency)}</span>
            </div>
            ${discount > 0 ? `
              <div class="invoice-total-row">
                <span style="color:var(--text-muted)">Discount</span>
                <span style="color:var(--color-danger)">-${formatCurrency(discount, invoiceData.currency)}</span>
              </div>
            ` : ''}
            <div class="invoice-total-row grand-total">
              <span>Total</span>
              <span>${formatCurrency(total, invoiceData.currency)}</span>
            </div>
          </div>

          <!-- Notes -->
          <div class="form-group mt-6">
            <label class="form-label">Notes</label>
            <textarea class="form-textarea" id="inv-notes" placeholder="Payment instructions, terms, or thank you note...">${invoiceData.notes || ''}</textarea>
          </div>

          <div class="form-group">
            <label class="form-label">Payment Terms</label>
            <select class="form-select" id="inv-terms">
              ${['Net 30', 'Net 15', 'Net 60', 'Due on Receipt', 'Custom'].map(t => `<option ${invoiceData.payment_terms === t ? 'selected' : ''}>${t}</option>`).join('')}
            </select>
          </div>
        </div>

        <!-- Preview Side -->
        <div class="invoice-preview-panel">
          <div class="card-header">
            <div class="card-title">Live Preview</div>
            <button class="btn btn-ghost btn-sm" id="download-pdf-btn">${icons.download} PDF</button>
          </div>
          <div class="invoice-preview-container" id="invoice-preview">
            ${renderPreview(invoiceData, items, subtotal, taxAmount, discount, total)}
          </div>
        </div>
      </div>
    </div>
  `;

    bindEvents(container);
}

function renderPreview(data, lineItems, subtotal, taxAmount, discount, total) {
    const client = clients.find(c => c.id === data.client_id);
    return `
    <div style="margin-bottom:20px">
      <div style="font-size:18px;font-weight:800;color:#6C5CE7;margin-bottom:4px">⚡ InvoiceForge</div>
      <div style="font-size:10px;color:#666">${settings.business_name || 'Your Business'}</div>
      <div style="font-size:10px;color:#999">${settings.business_email || ''}</div>
    </div>
    <div style="display:flex;justify-content:space-between;margin-bottom:16px;">
      <div>
        <div style="font-size:9px;color:#999;text-transform:uppercase;letter-spacing:0.1em;margin-bottom:4px">Bill To</div>
        <div style="font-weight:600;font-size:12px">${client ? client.name : 'Select a client'}</div>
        <div style="font-size:10px;color:#666">${client ? client.email : ''}</div>
        <div style="font-size:10px;color:#666">${client ? client.address : ''}</div>
      </div>
      <div style="text-align:right">
        <div style="font-size:9px;color:#999;text-transform:uppercase;letter-spacing:0.1em;margin-bottom:4px">Invoice</div>
        <div style="font-weight:600;font-size:12px">${data.invoice_number || 'INV-XXXX'}</div>
        <div style="font-size:10px;color:#666">Issued: ${data.issue_date || 'Pending'}</div>
        <div style="font-size:10px;color:#666">Due: ${data.due_date || 'Pending'}</div>
      </div>
    </div>
    <table style="width:100%;border-collapse:collapse;margin:12px 0;">
      <thead>
        <tr style="border-bottom:2px solid #eee">
          <th style="text-align:left;padding:6px 4px;font-size:9px;color:#999;text-transform:uppercase">Description</th>
          <th style="text-align:right;padding:6px 4px;font-size:9px;color:#999;text-transform:uppercase">Qty</th>
          <th style="text-align:right;padding:6px 4px;font-size:9px;color:#999;text-transform:uppercase">Price</th>
          <th style="text-align:right;padding:6px 4px;font-size:9px;color:#999;text-transform:uppercase">Amount</th>
        </tr>
      </thead>
      <tbody>
        ${lineItems.filter(it => it.description).map(it => `
          <tr style="border-bottom:1px solid #f0f0f0">
            <td style="padding:6px 4px;font-size:11px">${it.description}</td>
            <td style="text-align:right;padding:6px 4px;font-size:11px">${it.quantity}</td>
            <td style="text-align:right;padding:6px 4px;font-size:11px">$${(it.unit_price || 0).toFixed(2)}</td>
            <td style="text-align:right;padding:6px 4px;font-size:11px;font-weight:600">$${((it.quantity || 0) * (it.unit_price || 0)).toFixed(2)}</td>
          </tr>
        `).join('')}
      </tbody>
    </table>
    <div style="display:flex;flex-direction:column;align-items:flex-end;gap:4px;margin-top:12px">
      <div style="display:flex;justify-content:space-between;width:160px;font-size:11px"><span style="color:#666">Subtotal</span><span>$${subtotal.toFixed(2)}</span></div>
      <div style="display:flex;justify-content:space-between;width:160px;font-size:11px"><span style="color:#666">Tax</span><span>$${taxAmount.toFixed(2)}</span></div>
      ${discount > 0 ? `<div style="display:flex;justify-content:space-between;width:160px;font-size:11px"><span style="color:#666">Discount</span><span style="color:#E17055">-$${discount.toFixed(2)}</span></div>` : ''}
      <div style="display:flex;justify-content:space-between;width:160px;font-size:14px;font-weight:800;padding-top:6px;border-top:2px solid #6C5CE7;margin-top:4px"><span>Total</span><span style="color:#6C5CE7">$${total.toFixed(2)}</span></div>
    </div>
    ${data.notes ? `<div style="margin-top:16px;padding-top:12px;border-top:1px solid #eee;font-size:10px;color:#666"><strong>Notes:</strong> ${data.notes}</div>` : ''}
  `;
}

function bindEvents(container) {
    // Line item input changes
    container.querySelectorAll('.line-items-table input').forEach(input => {
        input.addEventListener('input', (e) => {
            const row = e.target.closest('tr');
            const index = parseInt(row.dataset.index);
            const field = e.target.dataset.field;
            items[index][field] = field === 'description' ? e.target.value : parseFloat(e.target.value) || 0;
            updateTotalsAndPreview(container);
        });
    });

    // Remove line item
    container.querySelectorAll('[data-remove-item]').forEach(btn => {
        btn.addEventListener('click', () => {
            const idx = parseInt(btn.dataset.removeItem);
            items.splice(idx, 1);
            renderForm(container);
        });
    });

    // Add line item
    document.getElementById('add-item-btn')?.addEventListener('click', () => {
        items.push({ description: '', quantity: 1, unit_price: 0 });
        renderForm(container);
    });

    // Form field changes
    ['inv-client', 'inv-currency', 'inv-issue-date', 'inv-due-date', 'inv-tax-rate', 'inv-discount', 'inv-notes', 'inv-terms'].forEach(id => {
        document.getElementById(id)?.addEventListener('change', (e) => {
            const fieldMap = {
                'inv-client': 'client_id',
                'inv-currency': 'currency',
                'inv-issue-date': 'issue_date',
                'inv-due-date': 'due_date',
                'inv-tax-rate': 'tax_rate',
                'inv-discount': 'discount',
                'inv-notes': 'notes',
                'inv-terms': 'payment_terms'
            };
            invoiceData[fieldMap[id]] = e.target.value;
            updateTotalsAndPreview(container);
        });
    });

    // Also handle input event for notes textarea
    document.getElementById('inv-notes')?.addEventListener('input', (e) => {
        invoiceData.notes = e.target.value;
    });

    // Save
    document.getElementById('save-invoice-btn')?.addEventListener('click', async () => {
        try {
            const payload = {
                client_id: invoiceData.client_id || null,
                status: invoiceData.status || 'draft',
                issue_date: invoiceData.issue_date,
                due_date: invoiceData.due_date,
                tax_rate: parseFloat(invoiceData.tax_rate) || 0,
                discount: parseFloat(invoiceData.discount) || 0,
                notes: invoiceData.notes || '',
                payment_terms: invoiceData.payment_terms || '',
                currency: invoiceData.currency || 'USD',
                items: items.filter(it => it.description)
            };

            if (editMode) {
                await api.updateInvoice(editId, payload);
                showToast('Invoice updated successfully!');
            } else {
                await api.createInvoice(payload);
                showToast('Invoice created successfully!');
            }
            window.location.hash = '#/invoices';
        } catch (err) {
            showToast(err.message, 'error');
        }
    });

    // Download PDF
    document.getElementById('download-pdf-btn')?.addEventListener('click', async () => {
        try {
            const { generateInvoicePDF } = await import('../utils/pdf.js');
            const client = clients.find(c => c.id === invoiceData.client_id);
            const { subtotal, taxAmount, discount, total } = calculateTotals();
            generateInvoicePDF({
                ...invoiceData,
                items: items.filter(it => it.description),
                client,
                subtotal,
                tax_amount: taxAmount,
                discount,
                total,
                settings
            });
            showToast('PDF downloaded!');
        } catch (err) {
            showToast('PDF generation failed: ' + err.message, 'error');
        }
    });
}

function updateTotalsAndPreview(container) {
    const { subtotal, taxAmount, discount, total } = calculateTotals();

    // Update amount cells
    container.querySelectorAll('.line-items-table tbody tr').forEach((row, i) => {
        const amountCell = row.querySelector('.col-amount');
        if (amountCell && items[i]) {
            amountCell.textContent = formatCurrency((items[i].quantity || 0) * (items[i].unit_price || 0), invoiceData.currency);
        }
    });

    // Update totals
    const totalsContainer = container.querySelector('.invoice-totals');
    if (totalsContainer) {
        totalsContainer.innerHTML = `
      <div class="invoice-total-row"><span style="color:var(--text-muted)">Subtotal</span><span>${formatCurrency(subtotal, invoiceData.currency)}</span></div>
      <div class="invoice-total-row"><span style="color:var(--text-muted)">Tax (${invoiceData.tax_rate || 0}%)</span><span>${formatCurrency(taxAmount, invoiceData.currency)}</span></div>
      ${discount > 0 ? `<div class="invoice-total-row"><span style="color:var(--text-muted)">Discount</span><span style="color:var(--color-danger)">-${formatCurrency(discount, invoiceData.currency)}</span></div>` : ''}
      <div class="invoice-total-row grand-total"><span>Total</span><span>${formatCurrency(total, invoiceData.currency)}</span></div>
    `;
    }

    // Update preview
    const preview = document.getElementById('invoice-preview');
    if (preview) {
        preview.innerHTML = renderPreview(invoiceData, items, subtotal, taxAmount, discount, total);
    }
}
