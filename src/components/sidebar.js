import { icons } from '../utils/helpers.js';

export function renderSidebar(container, activePage) {
    const navItems = [
        { id: 'dashboard', label: 'Dashboard', icon: icons.dashboard },
        { id: 'invoices', label: 'Invoices', icon: icons.invoice },
        { id: 'invoice-builder', label: 'Create Invoice', icon: icons.plus },
        { id: 'clients', label: 'Clients', icon: icons.clients },
        { id: 'settings', label: 'Settings', icon: icons.settings },
    ];

    container.innerHTML = `
    <div class="sidebar-brand">
      <div class="sidebar-brand-icon">⚡</div>
      <div class="sidebar-brand-text">
        <h1>InvoiceForge</h1>
        <span>Smart Billing</span>
      </div>
    </div>

    <nav class="sidebar-nav">
      <div class="sidebar-nav-label">Menu</div>
      ${navItems.map(item => `
        <a href="#/${item.id}" class="sidebar-nav-item ${activePage === item.id ? 'active' : ''}" data-page="${item.id}">
          ${item.icon}
          <span>${item.label}</span>
        </a>
      `).join('')}
    </nav>

    <div class="sidebar-footer">
      <div class="sidebar-user">
        <div class="sidebar-avatar">JD</div>
        <div class="sidebar-user-info">
          <div class="sidebar-user-name">John Doe</div>
          <div class="sidebar-user-plan">Pro Plan</div>
        </div>
      </div>
    </div>
  `;
}
