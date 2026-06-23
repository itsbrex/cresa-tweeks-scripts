// ==UserScript==
// @name         Cresa - LinkedIn CRE Decision-Maker Classifier
// @version      1.0
// @description  Auto-classifies LinkedIn profiles as CRE decision-makers for SoCal tenant rep prospecting. Shows a floating badge with tier, RE function, and outreach angle.
// @author       itsbrex
// @match        https://www.linkedin.com/in/*
// @grant        TW_inference
// @grant        TW_notifications
// ==/UserScript==

(async function () {
  'use strict';

  const wait = ms => new Promise(r => setTimeout(r, ms));

  async function classifyProfile() {
    const name = document.querySelector('h1')?.innerText?.trim() || '';
    const headline = document.querySelector('.text-body-medium.break-words, .pv-text-details__left-panel h2')?.innerText?.trim() || '';
    const location = document.querySelector('.pb2 .t-black--light, .pv-text-details__left-panel .t-black--light')?.innerText?.trim() || '';
    const about = document.body.innerText.slice(0, 2500);

    if (!name) return;

    await TW.toast(`Classifying ${name}...`, 'info', 'Cresa DM Check', 2000);

    const raw = await TW.inference(
      `CRE decision-maker classifier for Brian Roach at Cresa (SoCal tenant rep - industrial, lab, HQ).
Analyze this LinkedIn profile and return ONLY valid JSON with these keys:
{
  "is_dm": boolean,  // can authorize or meaningfully influence real estate decisions
  "dm_confidence": "high" | "medium" | "low",
  "tier": "C-Level" | "VP" | "Director" | "Manager" | "IC",
  "re_function": "Facilities" | "Finance" | "Operations" | "Executive" | "Legal" | "None",
  "angle": string  // 1-sentence outreach hook for CRE tenant rep, ≤15 words
}
No markdown, no explanation. JSON only.`,
      { name, headline, location, context: about }
    );

    let p = {};
    try { p = JSON.parse(raw); }
    catch (e) { p = { is_dm: false, tier: '?', re_function: '?', dm_confidence: 'low', angle: raw.slice(0, 100) }; }

    const color = p.is_dm ? '#00ff88' : '#ff6b35';
    const icon = p.is_dm ? '✅' : '⬜';
    const label = p.is_dm ? 'Decision Maker' : 'Non-DM';

    const badge = document.createElement('div');
    badge.className = 'cresa-dm-badge';
    badge.innerHTML = `
      <div style="font-weight:700;margin-bottom:5px;font-size:14px">
        ${icon} ${label} <span style="opacity:.55;font-size:12px">${p.dm_confidence || ''}</span>
      </div>
      <div style="margin-bottom:4px;font-size:12px">${p.tier || ''} &middot; ${p.re_function || ''}</div>
      <div style="opacity:.8;font-size:12px;line-height:1.4;margin-bottom:6px">${p.angle || ''}</div>
      <button class="cresa-dismiss" style="font-size:10px;opacity:.4;background:none;border:none;color:#fff;cursor:pointer;padding:0">dismiss &times;</button>
    `;
    Object.assign(badge.style, {
      position: 'fixed', top: '72px', right: '16px', zIndex: '99999',
      background: color + '15', border: `2px solid ${color}`,
      borderRadius: '12px', padding: '12px 16px', maxWidth: '260px',
      fontFamily: 'system-ui, -apple-system, sans-serif', color: '#fff',
      backdropFilter: 'blur(16px)', lineHeight: '1.5',
      boxShadow: `0 4px 24px ${color}33`
    });

    badge.querySelector('.cresa-dismiss').onclick = () => badge.remove();
    document.querySelector('.cresa-dm-badge')?.remove();
    document.body.appendChild(badge);
    setTimeout(() => badge?.remove(), 45000);
  }

  // Auto-run after LinkedIn profile content loads
  if (/^\/in\/[^/]+\/?$/.test(location.pathname)) {
    await wait(2800);
    await classifyProfile();
  }

}());
