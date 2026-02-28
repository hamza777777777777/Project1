import { icons } from '../utils/helpers.js';

export function renderLanding(container) {
    container.innerHTML = `
    <div class="landing-page">
      <!-- Navigation -->
      <nav class="landing-nav" id="landing-nav">
        <div class="landing-nav-brand">
          <div class="landing-nav-brand-icon">⚡</div>
          <span class="landing-nav-brand-name">InvoiceForge</span>
        </div>
        <div class="landing-nav-links">
          <a href="#features">Features</a>
          <a href="#pricing">Pricing</a>
          <a href="#/" class="btn btn-primary btn-sm">Get Started Free</a>
        </div>
      </nav>

      <!-- Hero Section -->
      <section class="landing-hero">
        <div class="animate-fadeIn">
          <div class="landing-hero-badge">
            <span class="dot"></span>
            New: AI-Powered Invoice Insights — Learn More
          </div>
          <h1>
            Get Paid Faster with<br>
            <span class="gradient-text">Smart Invoicing</span>
          </h1>
          <p>Create professional invoices in seconds, track payments effortlessly, and grow your freelance business with powerful analytics.</p>
          <div class="landing-hero-actions">
            <a href="#/dashboard" class="btn btn-primary btn-lg">
              Start Free Trial
              ${icons.arrowRight}
            </a>
            <a href="#features" class="btn btn-secondary btn-lg">
              See Features
            </a>
          </div>
          <div class="landing-hero-stats">
            <div class="landing-hero-stat">
              <div class="landing-hero-stat-value">10K+</div>
              <div class="landing-hero-stat-label">Freelancers Trust Us</div>
            </div>
            <div class="landing-hero-stat">
              <div class="landing-hero-stat-value">$2.4M</div>
              <div class="landing-hero-stat-label">Invoiced Monthly</div>
            </div>
            <div class="landing-hero-stat">
              <div class="landing-hero-stat-value">98%</div>
              <div class="landing-hero-stat-label">Payment Success</div>
            </div>
          </div>
        </div>
      </section>

      <!-- Features Section -->
      <section class="landing-section" id="features" style="background: var(--bg-secondary);">
        <div class="landing-section-header animate-slideUp">
          <h2>Everything You Need to <span class="gradient-text">Get Paid</span></h2>
          <p>Powerful features designed specifically for freelancers and small businesses</p>
        </div>
        <div class="landing-features-grid">
          <div class="landing-feature-card animate-slideUp stagger-1">
            <div class="landing-feature-icon">⚡</div>
            <h3>Instant Invoices</h3>
            <p>Create professional invoices in under 60 seconds with our intuitive builder. Add line items, taxes, and discounts effortlessly.</p>
          </div>
          <div class="landing-feature-card animate-slideUp stagger-2">
            <div class="landing-feature-icon">📊</div>
            <h3>Revenue Analytics</h3>
            <p>Real-time dashboards showing your revenue trends, payment rates, and client insights to help you make smarter decisions.</p>
          </div>
          <div class="landing-feature-card animate-slideUp stagger-3">
            <div class="landing-feature-icon">💜</div>
            <h3>Client Management</h3>
            <p>Keep all your client information organized. Track invoice history, outstanding balances, and communication in one place.</p>
          </div>
          <div class="landing-feature-card animate-slideUp stagger-4">
            <div class="landing-feature-icon">📄</div>
            <h3>PDF Export</h3>
            <p>Generate beautiful, professional PDF invoices that impress your clients. Customize with your brand colors and logo.</p>
          </div>
          <div class="landing-feature-card animate-slideUp stagger-5">
            <div class="landing-feature-icon">🔒</div>
            <h3>Secure & Private</h3>
            <p>Your financial data is encrypted and secure. We never share your information with third parties. GDPR compliant.</p>
          </div>
          <div class="landing-feature-card animate-slideUp stagger-5">
            <div class="landing-feature-icon">🌙</div>
            <h3>Dark Mode</h3>
            <p>Work comfortably day or night with our beautiful dark and light themes. Easy on the eyes, gorgeous on screen.</p>
          </div>
        </div>
      </section>

      <!-- Pricing Section -->
      <section class="landing-section" id="pricing">
        <div class="landing-section-header">
          <h2>Simple, Transparent <span class="gradient-text">Pricing</span></h2>
          <p>Start free, upgrade when you're ready. No hidden fees, cancel anytime.</p>
        </div>
        <div class="landing-pricing-grid">
          <div class="pricing-card">
            <h3>Starter</h3>
            <div class="price">$0<span>/month</span></div>
            <p class="price-desc">Perfect for getting started</p>
            <ul class="pricing-features">
              <li>${icons.check} 3 invoices per month</li>
              <li>${icons.check} 1 client</li>
              <li>${icons.check} Basic PDF export</li>
              <li>${icons.check} Email support</li>
            </ul>
            <a href="#/dashboard" class="btn btn-secondary w-full">Get Started</a>
          </div>
          <div class="pricing-card popular">
            <h3>Professional</h3>
            <div class="price">$9<span>/month</span></div>
            <p class="price-desc">Best for freelancers</p>
            <ul class="pricing-features">
              <li>${icons.check} Unlimited invoices</li>
              <li>${icons.check} Unlimited clients</li>
              <li>${icons.check} Custom branding</li>
              <li>${icons.check} Revenue analytics</li>
              <li>${icons.check} Priority support</li>
              <li>${icons.check} Recurring invoices</li>
            </ul>
            <a href="#/dashboard" class="btn btn-primary w-full">Start Free Trial</a>
          </div>
          <div class="pricing-card">
            <h3>Business</h3>
            <div class="price">$29<span>/month</span></div>
            <p class="price-desc">For teams & agencies</p>
            <ul class="pricing-features">
              <li>${icons.check} Everything in Pro</li>
              <li>${icons.check} Team collaboration</li>
              <li>${icons.check} API access</li>
              <li>${icons.check} Multiple currencies</li>
              <li>${icons.check} White-label option</li>
              <li>${icons.check} Dedicated support</li>
            </ul>
            <a href="#/dashboard" class="btn btn-secondary w-full">Contact Sales</a>
          </div>
        </div>
      </section>

      <!-- Footer -->
      <footer class="landing-footer">
        <div>© 2026 InvoiceForge. All rights reserved.</div>
        <div class="flex-gap-3">
          <a href="#">Privacy</a>
          <a href="#">Terms</a>
          <a href="#">Support</a>
        </div>
      </footer>
    </div>
  `;

    // Scroll nav effect
    window.addEventListener('scroll', () => {
        const nav = document.getElementById('landing-nav');
        if (nav) {
            nav.classList.toggle('scrolled', window.scrollY > 50);
        }
    });
}
