/**
 * counter.js — realistic, gently-randomized live viewer counters.
 * No backend: numbers drift with small random deltas at random intervals
 * so they feel alive without ever looking fake or jumping wildly.
 */
(function (window) {
  'use strict';

  function formatNumber(n) {
    return n.toLocaleString('en-US');
  }

  /**
   * Attach a "live drifting" counter to an element.
   * @param {HTMLElement} el
   * @param {Object} opts { base, min, max, step, intervalMin, intervalMax }
   */
  function attachLiveCounter(el, opts) {
    if (!el) return;
    const cfg = Object.assign({
      base: 8400,
      min: 400,
      max: 20000,
      step: 40,
      intervalMin: 1400,
      intervalMax: 3200,
    }, opts || {});

    let value = cfg.base;
    render();

    function render() {
      el.textContent = formatNumber(Math.round(value));
    }

    function tick() {
      const drift = (Math.random() * 2 - 1) * cfg.step; // +/- step
      // slight upward bias so streams feel like they're "picking up"
      const bias = Math.random() < 0.55 ? 1 : -1;
      value += drift * (bias > 0 ? 1.1 : 0.9);
      value = Math.min(cfg.max, Math.max(cfg.min, value));
      render();
      schedule();
    }

    function schedule() {
      const delay = cfg.intervalMin + Math.random() * (cfg.intervalMax - cfg.intervalMin);
      window.setTimeout(tick, delay);
    }

    schedule();
  }

  window.LFCCounter = { attachLiveCounter, formatNumber };
})(window);
