// ==UserScript==
// @name         Cresa - CRE Email Voice & Tone Checker
// @version      1.0
// @description  Right-click a selected email draft (or open compose window) in Outlook Web to check it against Brian Roach's Cresa communication principles
// @author       itsbrex
// @match        https://outlook.office.com/*
// @match        https://outlook.live.com/*
// @match        https://outlook.office365.com/*
// @grant        TW_contextMenu
// @grant        TW_inference
// @grant        TW_notifications
// ==/UserScript==

(function () {
  'use strict';

  TW.contextMenu('🎙️ Check CRE Voice & Tone', async () => {
    // Try selection first, then compose window body
    const selection = window.getSelection()?.toString()?.trim();
    const composeBody = document.querySelector(
      '[aria-label="Message body"], [contenteditable="true"][data-offset-key], .dFCbN, [role="textbox"]'
    )?.innerText?.trim();

    const draft = selection || composeBody || '';

    if (!draft || draft.length < 20) {
      await TW.toast('Select some email text or open a compose window first.', 'warning', 'Voice Check', 3000);
      return;
    }

    const isInternal = /cresa\.com|cresa\.email/i.test(
      document.querySelector('[data-testid="to-field"], [aria-label="To"]')?.innerText || ''
    );

    await TW.toast('Checking against Cresa voice principles...', 'info', 'Voice Check', 3000);

    const feedback = await TW.inference(
      `You are Brian Roach's editorial AI at Cresa (SoCal tenant-only CRE advisor).
This is ${isInternal ? 'an INTERNAL email (peer-to-peer)' : 'an EXTERNAL email (prospect or client)'}.

Check this draft against these principles:
${isInternal
  ? `INTERNAL: Write with an eraser (cut every word that doesn't move the conversation forward). Lead with conclusion. Do not perform knowledge. End with one concrete ask. Sound like a person, not a memo.`
  : `EXTERNAL: Earn attention immediately - lead with relevance not preamble. Use specificity to build credibility. Translate research into judgment (conclusion first, then logic). Make stakes visible. End with one clear, low-friction ask. Match message to relationship stage.`
}
Always flag: em-dashes (should be en-dashes), vague openers, missing CTA, over-explanation.

Return:
1. 3-5 SPECIFIC bullet fixes (≤15 words each, cite the actual phrase)
2. A revised subject line if the current one is weak
3. A rewritten opener if the first sentence fails

Be direct. No preamble.`,
      { draft: draft.slice(0, 4500) }
    );

    const { confirmed } = await TW.alert(
      feedback,
      'info',
      isInternal ? 'Internal Voice Check' : 'External Voice Check',
      'Copy Feedback',
      'Close'
    );

    if (confirmed) {
      navigator.clipboard.writeText(feedback).catch(() => {});
      await TW.toast('Feedback copied to clipboard!', 'success', 'Voice Check', 2500);
    }
  }, {
    contexts: ['selection', 'page'],
  });

}());
