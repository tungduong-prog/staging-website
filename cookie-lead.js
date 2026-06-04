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
    window._aiqua = window._aiqua || [];
    window._aiqua.push(['track', 'profile', attributes]);
    console.log('[CookieLib] Fired AIQUA profile tag →', attributes);
  }

  // ── On load: write the demo cookie ───────────────────────────────────────

  function writeDemoCookie() {
    // Write a cookie called "lead_email" with a sample value.
    // The user can then type "lead_email" in the input to look it up.
    CookieLib.set('lead_email', 'visitor@shopwave.com');
  }

  // ── Form wiring ───────────────────────────────────────────────────────────

  function wireUpForm() {
    var btn = document.getElementById('cl-submit-btn');
    if (!btn) return; // no form on this page

    btn.addEventListener('click', function () {
      var cookieNameInput = document.getElementById('cl-cookie-name-input');
      var msg             = document.getElementById('cl-lead-msg');
      var cookieName      = (cookieNameInput.value || '').trim();

      if (!cookieName) {
        msg.style.color = '#ff6b6b';
        msg.textContent = 'Please enter a cookie name.';
        return;
      }

      // 1. Read the cookie whose name the user typed
      var cookieValue = CookieLib.get(cookieName);

      if (!cookieValue) {
        msg.style.color = '#ff6b6b';
        msg.textContent = 'No cookie found with name "' + cookieName + '".';
        return;
      }

      // 2. Fire AIQUA profile tag with that cookie's value
      fireAiquaProfileTag({ cookie_value: cookieValue });

      msg.style.color = '#4ade80';
      msg.textContent = '✓ Sent to AIQUA! Cookie "' + cookieName + '" = ' + cookieValue;
    });
  }

  // ── Init ──────────────────────────────────────────────────────────────────

  function init() {
    writeDemoCookie(); // always write the cookie when the library loads
    wireUpForm();      // wire up button if the form exists on this page
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  global.CookieLib = CookieLib;

})(window);
