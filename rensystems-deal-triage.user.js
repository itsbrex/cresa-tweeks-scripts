// ==UserScript==
// @name         Cresa - Ren Systems Deal Alert Triage
// @version      1.0
// @description  Right-click the Ren Systems alerts page to AI-triage bookmarked alerts by urgency and email yourself an "Act Today" CRE action digest
// @author       itsbrex
// @match        https://app.rensystems.com/*
// @grant        TW_contextMenu
// @grant        TW_inference
// @grant        TW_email
// @grant        TW_notifications
// ==/UserScript==

(function () {
  'use strict';

  TW.contextMenu('🔴 Triage Alerts → Act Today Email', async () => {
    await TW.toast('Triaging Ren Systems alerts...', 'info', 'Cresa Triage', 3000);

    const pageText = document.body.innerText.slice(0, 9000);
    const today = new Date().toLocaleDateString('en-US', {
      weekday: 'long', month: 'short', day: 'numeric', year: 'numeric'
    });

    const digest = await TW.inference(
      `You are Brian Roach's outreach triage AI at Cresa (SoCal tenant-only CRE advisor - industrial, lab, HQ).
Extract and triage the visible Ren Systems alerts into an "Act Today" action plan.

For each alert/signal:
- Classify urgency: 🔴 CALL TODAY / 🟡 EMAIL TODAY / 🟢 MONITOR
- State: contact name, company, the trigger (funding, expansion, spin-off, new hire, restructure, etc.)
- Write one specific outreach action (≤20 words)
- Note time sensitivity if a deadline is visible

Prioritize: corporate events with real estate implications (spin-offs, relocations, expansions, PE events, exec changes affecting space).
Deprioritize: general news with no direct RE angle.

Format as a compact email digest using en-dashes. Start directly with the highest-urgency item.`,
      { date: today, alerts: pageText }
    );

    await TW.email(
      `✨ Act On Today - Ren Systems Triage ${today}`,
      digest
    );

    await TW.toast('Triage digest sent to your inbox!', 'success', 'Cresa Triage', 4000);
  }, {
    contexts: ['page'],
  });

  // Also add a secondary context menu item for just copying the triage (no email)
  TW.contextMenu('📋 Triage Alerts → Copy Digest', async () => {
    await TW.toast('Triaging...', 'info', 'Cresa Triage', 2500);

    const pageText = document.body.innerText.slice(0, 9000);
    const today = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

    const digest = await TW.inference(
      `Triage these Ren Systems CRE alerts for Brian Roach at Cresa SoCal tenant rep. Classify each as 🔴 CALL / 🟡 EMAIL / 🟢 MONITOR. One line per alert: icon, contact, company, trigger, action (≤15 words). En-dashes only. Highest urgency first.`,
      { text: pageText }
    );

    const { confirmed } = await TW.alert(digest.slice(0, 1200), 'info', `Triage - ${today}`, 'Copy', 'Close');
    if (confirmed) {
      await navigator.clipboard.writeText(digest);
      await TW.toast('Copied!', 'success', 'Cresa Triage', 2000);
    }
  }, { contexts: ['page'] });

}());
