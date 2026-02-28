import { icons } from '../utils/helpers.js';

const pageTitles = {
    'dashboard': 'Dashboard',
    'invoices': 'Invoices',
    'invoice-builder': 'New Invoice',
    'clients': 'Clients',
    'settings': 'Settings'
};

export function renderHeader(container, activePage) {
    const theme = document.documentElement.getAttribute('data-theme') || 'dark';

    container.innerHTML = `
    <div class="header-left">
      <button class="header-icon-btn" id="mobile-menu-btn" style="display:none;">
        ${icons.menu}
      </button>
      <h2 class="header-title">${pageTitles[activePage] || 'Dashboard'}</h2>
    </div>

    <div class="header-right">
      <div class="header-search">
        ${icons.search}
        <input type="text" placeholder="Search..." id="header-search" />
      </div>

      <button class="header-icon-btn" id="theme-toggle" title="Toggle theme">
        ${theme === 'dark' ? icons.sun : icons.moon}
      </button>

      <button class="header-icon-btn" title="Notifications">
        ${icons.bell}
        <span class="badge"></span>
      </button>
    </div>
  `;

    // Theme toggle
    document.getElementById('theme-toggle').addEventListener('click', () => {
        const current = document.documentElement.getAttribute('data-theme');
        const next = current === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', next);
        localStorage.setItem('invoiceforge-theme', next);
        // Re-render header to update icon
        renderHeader(container, activePage);
    });

    // Mobile menu
    const mobileBtn = document.getElementById('mobile-menu-btn');
    if (window.innerWidth <= 768) {
        mobileBtn.style.display = 'flex';
        mobileBtn.addEventListener('click', () => {
            document.querySelector('.sidebar')?.classList.toggle('open');
        });
    }
}
