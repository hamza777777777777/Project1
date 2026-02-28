const BASE_URL = '/api';

async function request(url, options = {}) {
    const res = await fetch(`${BASE_URL}${url}`, {
        headers: { 'Content-Type': 'application/json', ...options.headers },
        ...options
    });
    if (!res.ok) {
        const err = await res.json().catch(() => ({ error: 'Request failed' }));
        throw new Error(err.error || 'Request failed');
    }
    return res.json();
}

export const api = {
    // Dashboard
    getDashboard: () => request('/dashboard'),

    // Invoices
    getInvoices: (params = {}) => {
        const qs = new URLSearchParams(params).toString();
        return request(`/invoices${qs ? '?' + qs : ''}`);
    },
    getInvoice: (id) => request(`/invoices/${id}`),
    createInvoice: (data) => request('/invoices', { method: 'POST', body: JSON.stringify(data) }),
    updateInvoice: (id, data) => request(`/invoices/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    updateInvoiceStatus: (id, status) => request(`/invoices/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
    deleteInvoice: (id) => request(`/invoices/${id}`, { method: 'DELETE' }),

    // Clients
    getClients: (params = {}) => {
        const qs = new URLSearchParams(params).toString();
        return request(`/clients${qs ? '?' + qs : ''}`);
    },
    getClient: (id) => request(`/clients/${id}`),
    createClient: (data) => request('/clients', { method: 'POST', body: JSON.stringify(data) }),
    updateClient: (id, data) => request(`/clients/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    deleteClient: (id) => request(`/clients/${id}`, { method: 'DELETE' }),

    // Settings
    getSettings: () => request('/settings'),
    updateSettings: (data) => request('/settings', { method: 'PUT', body: JSON.stringify(data) }),
};
