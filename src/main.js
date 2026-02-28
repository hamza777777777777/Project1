import { renderLanding } from './pages/landing.js';
import { renderDashboard } from './pages/dashboard.js';
import { renderInvoices } from './pages/invoices.js';
import { renderInvoiceBuilder } from './pages/invoice-builder.js';
import { renderClients } from './pages/clients.js';
import { renderSettings } from './pages/settings.js';
import { renderSidebar } from './components/sidebar.js';
import { renderHeader } from './components/header.js';

const app = document.getElementById('app');

const routes = {
    '': 'landing',
    'dashboard': 'dashboard',
    'invoices': 'invoices',
    'invoice-builder': 'invoice-builder',
    'clients': 'clients',
    'settings': 'settings'
};

function getRoute() {
    const hash = window.location.hash.replace('#/', '').replace('#', '');
    return hash || '';
}

function isAppPage(route) {
    return route !== '' && route !== 'landing';
}

async function render() {
    const route = getRoute();
    const page = routes[route] || 'landing';

    if (isAppPage(route)) {
        // App layout with sidebar
        app.innerHTML = `
      <div class="app-layout">
        <aside id="sidebar" class="sidebar"></aside>
        <main class="app-main">
          <header id="app-header" class="app-header"></header>
          <div id="page-content" class="app-content"></div>
        </main>
      </div>
    `;

        renderSidebar(document.getElementById('sidebar'), page);
        renderHeader(document.getElementById('app-header'), page);

        const content = document.getElementById('page-content');
        content.innerHTML = '<div class="loading-spinner"></div>';

        try {
            switch (page) {
                case 'dashboard': await renderDashboard(content); break;
                case 'invoices': await renderInvoices(content); break;
                case 'invoice-builder': await renderInvoiceBuilder(content); break;
                case 'clients': await renderClients(content); break;
                case 'settings': await renderSettings(content); break;
            }
        } catch (err) {
            content.innerHTML = `<div class="empty-state"><h3>Something went wrong</h3><p>${err.message}</p></div>`;
        }
    } else {
        // Landing page (no sidebar)
        renderLanding(app);
    }
}

window.addEventListener('hashchange', render);
window.addEventListener('load', render);

// Theme initialization
const savedTheme = localStorage.getItem('invoiceforge-theme') || 'dark';
document.documentElement.setAttribute('data-theme', savedTheme);
