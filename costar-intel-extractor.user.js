// ==UserScript==
// @name         Cresa - CoStar Intel Extractor
// @version      1.0
// @description  Right-click any CoStar page to extract deal intel and email yourself a terse CRE digest
// @author       itsbrex
// @match        https://*.costar.com/*
// @grant        TW_contextMenu
// @grant        TW_inference
// @grant        TW_email
// @grant        TW_notifications
// ==/UserScript==

(function () {
  'use strict';

  TW.contextMenu('📋 Extract CRE Intel → Email Digest', async () => {
    await TW.toast('Reading CoStar page...', 'info', 'Cresa Intel', 2500);

    const pageText = document.body.innerText.slice(0, 7500);
    const url = location.href;
    const title = document.title;

    const digest = await TW.inference(
      `CRE tenant-rep AI for Brian Roach at Cresa (SoCal - industrial, lab, HQ; tenant-only rep).
Extract structured intel from this CoStar page and return a terse INTERNAL email digest using en-dashes (never em-dashes).
Include:
- Property: address, market, submarket, size (SF), property type
- Deal: type (lease/sale/listing), asking rate ($/SF/yr or mo), term, status
- Tenant or company name if visible; landlord/owner if visible
- Trigger signals: new listing, lease expiry, expansion, distress
- One outreach angle for a tenant-only rep (one sentence, ≤15 words)
Return only the email body text. No subject line. No preamble.`,
      { title, url, text: pageText }
    );

    const subject = 'CoStar Intel: ' + title.slice(0, 120);
    await TW.email(subject, `Source: ${url}\n\n${digest}`);
    await TW.toast('Digest sent to your inbox!', 'success', 'Cresa Intel', 3500);
  }, {
    contexts: ['page', 'selection'],
  });

}());
