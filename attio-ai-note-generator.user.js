// ==UserScript==
// @name         Cresa - Attio AI CRM Note Generator
// @version      1.0
// @description  Right-click any Attio record to auto-generate a concise internal CRM note from page context, then copy it to clipboard for pasting
// @author       itsbrex
// @match        https://app.attio.com/*
// @grant        TW_contextMenu
// @grant        TW_inference
// @grant        TW_notifications
// ==/UserScript==

(function () {
  'use strict';

  TW.contextMenu('📝 Generate CRM Note (AI)', async () => {
    await TW.toast('Reading Attio record...', 'info', 'Attio AI', 2000);

    const pageText = document.body.innerText.slice(0, 5000);
    const url = location.href;

    // Try to extract structured fields from the page
    const companyEl = document.querySelector('[data-testid="record-name"], h1, .record-title');
    const company = companyEl?.innerText?.trim() || '';

    const note = await TW.inference(
      `You are a CRM note writer for Brian Roach at Cresa (SoCal tenant-only CRE advisor - industrial, lab, HQ).
Write a concise INTERNAL CRM note (≤90 words) based on this Attio record page.
Requirements:
- Lead with the most important real estate signal or trigger
- Include: company name, stage/size indicator, key decision-maker name+title if visible
- Call out deal signals: lease expiry, funding round, headcount growth, new office need, expansion
- End with one recommended next action (≤10 words)
- Use en-dashes. No em-dashes. No filler. No bullet points. Prose only.
- Do NOT reveal internal strategy or concession positions`,
      { company, url, context: pageText }
    );

    const { confirmed } = await TW.alert(
      note,
      'info',
      `CRM Note${company ? ' - ' + company.slice(0, 40) : ''}`,
      'Copy Note',
      'Dismiss'
    );

    if (confirmed) {
      await navigator.clipboard.writeText(note);
      await TW.toast('Note copied - paste into Attio Activities!', 'success', 'Attio AI', 3000);
    }
  }, {
    contexts: ['page'],
  });

}());
