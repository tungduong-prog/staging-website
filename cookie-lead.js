/**
 * cookie-lead.js
 * Handles cookie writing/reading and fires Appier AIQUA profile tags.
 *
 * Cookie settings:
 *   - Expires: 24 hours
 *   - Domain:  top-level domain (e.g. .rococo-stroopwafel-66b320.netlify.app)
 *   - Path:    /mypath
 *
 * On load: writes a demo cookie named "lead_email" with a sample value.
 * On button click: reads the cookie whose name the user typed → fires AIQUA.
 */

(function (global) {
  'use strict';

  // ── Helpers ───────────────────────────────────────────────────────────────

  function getTopLevelDomain() {
    var parts = location.hostname.split('.');
    if (parts[0] === 'www') parts.shift();
    return '.' + parts.join('.');
  }

  // ── CookieLib ─────────────────────────────────────────────────────────────

  var CookieLib = {

    DOMAIN: getTopLevelDomain(),
    PATH: '/mypath',

    /**
     * Write a cookie.
     * @param {string} name
     * @param {string} value
     * @param {object} [opts]  { domain, path, hours }
     */
    set: function (name, value, opts) {
      opts = opts || {};
      var hours   = opts.hours  !== undefined ? opts.hours  : 24;
      var domain  = opts.domain !== undefined ? opts.domain : this.DOMAIN;
      var path    = opts.path   !== undefined ? opts.path   : this.PATH;
      var expires = new Date(Date.now() + hours * 60 * 60 * 1000);

      var cookie =
        encodeURIComponent(name)  + '=' + encodeURIComponent(value) +
        '; expires=' + expires.toUTCString() +
        '; domain='  + domain +
        '; path='    + path;

      document.cookie = cookie;
      console.log('[CookieLib] Set cookie →', cookie);
    },

    /**
     * Read a cookie by name.
     * @param  {string} name
     * @return {string|null}
     */
    get: function (name) {
      var key   = encodeURIComponent(name) + '=';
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

  // ── AIQUA ─────────────────────────────────────────────────────────────────

  function fireAiquaProfileTag(attributes) {
    if (typeof appier === 'function') {
      appier('identify', attributes);
      console.log('[CookieLib] Fired AIQUA profile tag →', attributes);
    } else {
      console.warn('[CookieLib] appier() not found — is the AIQUA Web SDK loaded?');
    }
  }

  // ── Form wiring ───────────────────────────────────────────────────────────

  var COOKIE_NAME = 'email'; // fixed cookie name

  function wireUpForm() {
    var btn = document.getElementById('cl-submit-btn');
    if (!btn) return; // no form on this page

    btn.addEventListener('click', function () {
      var emailInput = document.getElementById('cl-email-input');
      var msg        = document.getElementById('cl-lead-msg');
      var email      = (emailInput.value || '').trim();

      if (!email) {
        msg.style.color = '#ff6b6b';
        msg.textContent = 'Please enter your email address.';
        return;
      }

      // 1. Write cookie: name = "email", value = what user typed
      CookieLib.set(COOKIE_NAME, email);

      // 2. Read cookie back by the fixed name "email"
      var cookieValue = CookieLib.get(COOKIE_NAME);

      // 3. Fire AIQUA profile tag with the cookie value
      fireAiquaProfileTag({ cookie_value: cookieValue });

      // 4. Fire AIQUA event
      if (typeof appier === 'function') {
        appier('event', 'lead_collected', { email: email });
      }

      msg.style.color = '#4ade80';
      msg.textContent = '✓ Subscribed! Thank you, ' + email;
      emailInput.value = '';
    });
  }

  // ── Init ──────────────────────────────────────────────────────────────────

  function init() {
    wireUpForm();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  global.CookieLib = CookieLib;

})(window);
