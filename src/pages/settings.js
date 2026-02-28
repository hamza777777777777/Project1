import { api } from '../utils/api.js';
import { icons, showToast } from '../utils/helpers.js';

let activeTab = 'business';

export async function renderSettings(container) {
    const settings = await api.getSettings();
    renderSettingsPage(container, settings);
}

function renderSettingsPage(container, settings) {
    const tabs = [
        { id: 'business', label: 'Business Profile', icon: icons.building },
        { id: 'invoice', label: 'Invoice Defaults', icon: icons.invoice },
        { id: 'appearance', label: 'Appearance', icon: icons.palette },
    ];

    container.innerHTML = `
    <div class="page-enter">
      <div class="mb-8">
        <h2 style="font-size:var(--font-2xl);font-weight:800;letter-spacing:-0.02em">Settings</h2>
        <p style="color:var(--text-muted);font-size:var(--font-sm)">Manage your business profile and preferences</p>
      </div>

      <div class="settings-grid">
        <div class="settings-tabs">
          ${tabs.map(tab => `
            <button class="settings-tab ${activeTab === tab.id ? 'active' : ''}" data-tab="${tab.id}">
              ${tab.icon}
              <span>${tab.label}</span>
            </button>
          `).join('')}
        </div>

        <div class="settings-panel" id="settings-panel">
          ${renderPanel(settings)}
        </div>
      </div>
    </div>
  `;

    // Tab switching
    container.querySelectorAll('.settings-tab').forEach(tab => {
        tab.addEventListener('click', () => {
            activeTab = tab.dataset.tab;
            renderSettingsPage(container, settings);
        });
    });

    // Save handler
    document.getElementById('save-settings')?.addEventListener('click', async () => {
        const formData = getFormData();
        try {
            await api.updateSettings(formData);
            Object.assign(settings, formData);

            // Apply theme if changed
            if (formData.theme) {
                document.documentElement.setAttribute('data-theme', formData.theme);
                localStorage.setItem('invoiceforge-theme', formData.theme);
            }

            showToast('Settings saved successfully!');
        } catch (err) {
            showToast(err.message, 'error');
        }
    });

    // Theme toggle buttons
    container.querySelectorAll('[data-theme-select]').forEach(btn => {
        btn.addEventListener('click', () => {
            container.querySelectorAll('[data-theme-select]').forEach(b => b.style.borderColor = 'var(--border-primary)');
            btn.style.borderColor = 'var(--brand-primary)';
            btn.dataset.selected = 'true';
        });
    });
}

function renderPanel(settings) {
    switch (activeTab) {
        case 'business':
            return `
        <h3 class="settings-section-title">Business Profile</h3>
        <p class="settings-section-desc">This information appears on your invoices</p>

        <div class="form-row">
          <div class="form-group">
            <label class="form-label">Business Name</label>
            <input type="text" class="form-input" id="set-business-name" value="${settings.business_name || ''}" placeholder="Your Business Name" />
          </div>
          <div class="form-group">
            <label class="form-label">Email</label>
            <input type="email" class="form-input" id="set-business-email" value="${settings.business_email || ''}" placeholder="hello@business.com" />
          </div>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label class="form-label">Phone</label>
            <input type="text" class="form-input" id="set-business-phone" value="${settings.business_phone || ''}" placeholder="+1-555-0123" />
          </div>
          <div class="form-group">
            <label class="form-label">Country</label>
            <input type="text" class="form-input" id="set-business-country" value="${settings.business_country || ''}" placeholder="United States" />
          </div>
        </div>
        <div class="form-group">
          <label class="form-label">Address</label>
          <input type="text" class="form-input" id="set-business-address" value="${settings.business_address || ''}" placeholder="123 Business Ave" />
        </div>
        <div class="form-group">
          <label class="form-label">City</label>
          <input type="text" class="form-input" id="set-business-city" value="${settings.business_city || ''}" placeholder="New York, NY 10001" />
        </div>

        <button class="btn btn-primary mt-6" id="save-settings">${icons.check} Save Changes</button>
      `;

        case 'invoice':
            return `
        <h3 class="settings-section-title">Invoice Defaults</h3>
        <p class="settings-section-desc">Default values for new invoices</p>

        <div class="form-row">
          <div class="form-group">
            <label class="form-label">Invoice Prefix</label>
            <input type="text" class="form-input" id="set-invoice-prefix" value="${settings.invoice_prefix || 'INV-'}" />
          </div>
          <div class="form-group">
            <label class="form-label">Next Invoice Number</label>
            <input type="number" class="form-input" id="set-next-invoice-number" value="${settings.next_invoice_number || 1001}" />
          </div>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label class="form-label">Default Currency</label>
            <select class="form-select" id="set-currency">
              ${['USD', 'EUR', 'GBP', 'AUD', 'CAD', 'INR'].map(c =>
                `<option value="${c}" ${settings.currency === c ? 'selected' : ''}>${c}</option>`
            ).join('')}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Default Tax Rate (%)</label>
            <input type="number" class="form-input" id="set-tax-rate" value="${settings.tax_rate || 0}" min="0" step="0.5" />
          </div>
        </div>
        <div class="form-group">
          <label class="form-label">Default Payment Terms</label>
          <select class="form-select" id="set-payment-terms">
            ${['Net 30', 'Net 15', 'Net 60', 'Due on Receipt'].map(t =>
                `<option ${settings.payment_terms === t ? 'selected' : ''}>${t}</option>`
            ).join('')}
          </select>
        </div>

        <button class="btn btn-primary mt-6" id="save-settings">${icons.check} Save Changes</button>
      `;

        case 'appearance':
            const currentTheme = document.documentElement.getAttribute('data-theme') || 'dark';
            return `
        <h3 class="settings-section-title">Appearance</h3>
        <p class="settings-section-desc">Customize the look and feel</p>

        <div class="form-group">
          <label class="form-label">Theme</label>
          <div style="display:flex;gap:var(--space-4);margin-top:var(--space-2)">
            <div data-theme-select="dark" style="flex:1;padding:var(--space-6);border-radius:var(--radius-lg);border:2px solid ${currentTheme === 'dark' ? 'var(--brand-primary)' : 'var(--border-primary)'};cursor:pointer;text-align:center;background:#0F0F1A;transition:all var(--transition-fast)">
              <div style="font-size:24px;margin-bottom:var(--space-2)">🌙</div>
              <div style="font-weight:600;color:#EAEAF0;font-size:var(--font-sm);">Dark Mode</div>
              <div style="font-size:var(--font-xs);color:#9494AA;">Easy on the eyes</div>
            </div>
            <div data-theme-select="light" style="flex:1;padding:var(--space-6);border-radius:var(--radius-lg);border:2px solid ${currentTheme === 'light' ? 'var(--brand-primary)' : 'var(--border-primary)'};cursor:pointer;text-align:center;background:#F5F6FA;transition:all var(--transition-fast)">
              <div style="font-size:24px;margin-bottom:var(--space-2)">☀️</div>
              <div style="font-weight:600;color:#1A1A2E;font-size:var(--font-sm);">Light Mode</div>
              <div style="font-size:var(--font-xs);color:#6B6B80;">Clean and bright</div>
            </div>
          </div>
        </div>

        <button class="btn btn-primary mt-6" id="save-settings">${icons.check} Save Changes</button>
      `;

        default:
            return '';
    }
}

function getFormData() {
    const data = {};
    const fields = {
        'set-business-name': 'business_name',
        'set-business-email': 'business_email',
        'set-business-phone': 'business_phone',
        'set-business-address': 'business_address',
        'set-business-city': 'business_city',
        'set-business-country': 'business_country',
        'set-invoice-prefix': 'invoice_prefix',
        'set-next-invoice-number': 'next_invoice_number',
        'set-currency': 'currency',
        'set-tax-rate': 'tax_rate',
        'set-payment-terms': 'payment_terms',
    };

    for (const [elementId, key] of Object.entries(fields)) {
        const el = document.getElementById(elementId);
        if (el) data[key] = el.value;
    }

    // Theme
    const selectedTheme = document.querySelector('[data-theme-select][style*="brand-primary"]') ||
        document.querySelector('[data-selected="true"]');
    if (selectedTheme) {
        data.theme = selectedTheme.dataset.themeSelect;
    }

    return data;
}
