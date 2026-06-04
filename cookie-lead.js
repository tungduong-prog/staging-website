/**
 * cookie-lead.js
 * A library for writing/reading cookies and firing Appier AIQUA profile tags.
 *
 * Cookie settings:
 *   - Expires: 24 hours from time of writing
 *   - Domain:  top-level domain (e.g. .rococo-stroopwafel-66b320.netlify.app)
 *   - Path:    /mypass
 */

(function (global) {
  'use strict';

  // ── Helpers ──────────────────────────────────────────────────────────────

  /**
   * Derive the top-level domain from the current hostname.
   * "www.example.com" → ".example.com"
   * "rococo-stroopwafel-66b320.netlify.app" → ".rococo-stroopwafel-66b320.netlify.app"
   */
  function getTopLevelDomain() {
    var parts = location.hostname.split('.');
    // Keep everything except the first segment if it is "www"
    if (parts[0] === 'www') {
      parts.shift();
    }
    return '.' + parts.join('.');
  }

  /**
   * Format a Date as a UTC string suitable for the cookie Expires attribute.
   */
  function toUTCString(date) {
    return date.toUTCString();
  }

  // ── CookieLib ─────────────────────────────────────────────────────────────

  var CookieLib = {

    DOMAIN: getTopLevelDomain(),
    PATH: '/mypass',

    /**
     * Write a cookie.
     * @param {string} name   Cookie name
     * @param {string} value  Cookie value
     * @param {object} [opts] Optional overrides: { domain, path, hours }
     */
    set: function (name, value, opts) {
      opts = opts || {};
      var hours  = opts.hours  !== undefined ? opts.hours  : 24;
      var domain = opts.domain !== undefined ? opts.domain : this.DOMAIN;
      var path   = opts.path   !== undefined ? opts.path   : this.PATH;

      var expires = new Date(Date.now() + hours * 60 * 60 * 1000);

      var cookie =
        encodeURIComponent(name) + '=' + encodeURIComponent(value) +
        '; expires=' + toUTCString(expires) +
        '; domain=' + domain +
        '; path=' + path;

      document.cookie = cookie;
      console.log('[CookieLib] Set cookie →', cookie);
    },

    /**
     * Read a cookie by name.
     * @param  {string} name
     * @return {string|null}
     */
    get: function (name) {
      var key = encodeURIComponent(name) + '=';
      var pairs = document.cookie.split(';');
      for (var i = 0; i < pairs.length; i++) {
        var pair = pairs[i].trim();
        if (pair.indexOf(key) === 0) {
          return decodeURIComponent(pair.substring(key.length));
        }
      }
      return null;
    }
  };

  // ── AIQUA helper ─────────────────────────────────────────────────────────

  /**
   * Fire an Appier AIQUA profile tag.
   * @param {object} attributes  Key/value profile attributes
   */
  function fireAiquaProfileTag(attributes) {
    window._aiqua = window._aiqua || [];
    window._aiqua.push(['track', 'profile', attributes]);
    console.log('[CookieLib] Fired AIQUA profile tag →', attributes);
  }

  // ── Email lead UI ─────────────────────────────────────────────────────────

  /**
   * Wire up (or inject) the email lead capture form.
   * If #cl-submit-btn already exists in the HTML, skip injection and just wire up.
   * On submit: saves email as cookie → reads it back → fires AIQUA profile tag.
   */
  function injectLeadForm() {
    var COOKIE_NAME = 'lead_email';

    // If the form is already in the HTML, skip injection and go straight to wiring
    if (document.getElementById('cl-submit-btn')) {
      wireUpForm(COOKIE_NAME);
      return;
    }

    // Build styles
    var style = document.createElement('style');
    style.textContent = [
      '#cl-lead-section {',
      '  background: #1a1a2e;',
      '  color: #fff;',
      '  padding: 48px 24px;',
      '  text-align: center;',
      '  font-family: inherit;',
      '}',
      '#cl-lead-section h2 {',
      '  margin: 0 0 8px;',
      '  font-size: 1.6rem;',
      '}',
      '#cl-lead-section p {',
      '  margin: 0 0 24px;',
      '  opacity: 0.75;',
      '  font-size: 0.95rem;',
      '}',
      '#cl-lead-form {',
      '  display: flex;',
      '  justify-content: center;',
      '  gap: 10px;',
      '  flex-wrap: wrap;',
      '}',
      '#cl-email-input {',
      '  padding: 12px 16px;',
      '  border: none;',
      '  border-radius: 4px;',
      '  font-size: 1rem;',
      '  width: 280px;',
      '  max-width: 100%;',
      '  box-sizing: border-box;',
      '}',
      '#cl-submit-btn {',
      '  padding: 12px 24px;',
      '  background: #e94560;',
      '  color: #fff;',
      '  border: none;',
      '  border-radius: 4px;',
      '  font-size: 1rem;',
      '  cursor: pointer;',
      '  white-space: nowrap;',
      '}',
      '#cl-submit-btn:hover { background: #c73652; }',
      '#cl-lead-msg {',
      '  margin-top: 16px;',
      '  font-size: 0.9rem;',
      '  min-height: 1.2em;',
      '}'
    ].join('\n');
    document.head.appendChild(style);

    // Build HTML
    var section = document.createElement('section');
    section.id = 'cl-lead-section';
    section.innerHTML = [
      '<h2>Stay in the Loop</h2>',
      '<p>Subscribe to get exclusive deals, new arrivals, and style inspiration.</p>',
      '<div id="cl-lead-form">',
      '  <input id="cl-email-input" type="email" placeholder="Enter your email address" autocomplete="email" />',
      '  <button id="cl-submit-btn" type="button">Subscribe</button>',
      '</div>',
      '<div id="cl-lead-msg"></div>'
    ].join('');

    // Insert after footer (or append to body)
    var footer = document.querySelector('footer') || document.querySelector('#footer');
    if (footer && footer.parentNode) {
      footer.parentNode.insertBefore(section, footer.nextSibling);
    } else {
      document.body.appendChild(section);
    }

    wireUpForm(COOKIE_NAME);
  }

  function wireUpForm(COOKIE_NAME) {
    document.getElementById('cl-submit-btn').addEventListener('click', function () {
      var emailInput = document.getElementById('cl-email-input');
      var msg        = document.getElementById('cl-lead-msg');
      var email      = (emailInput.value || '').trim();

      if (!email) {
        msg.style.color = '#ff6b6b';
        msg.textContent = 'Please enter a valid email address.';
        return;
      }

      // 1. Write the cookie
      CookieLib.set(COOKIE_NAME, email);

      // 2. Read the cookie back
      var cookieValue = CookieLib.get(COOKIE_NAME);

      // 3. Fire AIQUA profile tag
      if (cookieValue) {
        fireAiquaProfileTag({ cookie_value: cookieValue });
        msg.style.color = '#4ade80';
        msg.textContent = '✓ Subscribed! Thank you, ' + email;
        emailInput.value = '';
      } else {
        // Cookie may not be readable if path/domain doesn't match current page
        msg.style.color = '#fbbf24';
        msg.textContent = 'Cookie saved (readable on /mypass path). AIQUA tag fired with: ' + email;
        fireAiquaProfileTag({ cookie_value: email });
      }
    });
  }

  // ── Init ──────────────────────────────────────────────────────────────────

  function init() {
    injectLeadForm();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  // Expose CookieLib globally for manual use / console testing
  global.CookieLib = CookieLib;

})(window);
