/**
 * Public play URL — Render Static Site (primary).
 * Used by Live Server / file:// to open the hosted version in a browser.
 * On Node servers, RENDER_EXTERNAL_URL may still be injected in index.html.
 */
(function(global) {
  'use strict';
  if (global.__WEATHER_PUBLIC_PLAY_URL == null)
    global.__WEATHER_PUBLIC_PLAY_URL = 'https://sadra-2d-weather-sandbox-extra.onrender.com/';
})(typeof window !== 'undefined' ? window : global);
