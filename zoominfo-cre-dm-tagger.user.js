// ==UserScript==
// @name         Cresa - ZoomInfo CRE Decision-Maker Tagger
// @version      1.0
// @description  Visually tags ZoomInfo contact results as DM or Non-DM for SoCal CRE tenant rep prospecting. Keyword-based instant tags + optional AI deep-classification via context menu.
// @author       itsbrex
// @match        https://app.zoominfo.com/*
// @grant        TW_contextMenu
// @grant        TW_inference
// @grant        TW_notifications
// ==/UserScript==

(function () {
  'use strict';

  // Fast keyword-based classification (no API call, instant)
  const DM_PATTERN = /CEO|COO|CFO|CTO|CIO|CISO|CPO|President|Chief\s|VP\s|Vice\s+Pres|SVP|EVP|Director|Head\s+of|General\s+Manager|Managing\s+Dir|Principal|Facilities|Real\s+Estate\s+|Operations\s+Dir|Site\s+Ops/i;
  const NON_DM_PATTERN = /Coordinator|Analyst|Associate|Specialist|Intern|Junior|Representative|Account\s+Rep|Sales\s+Rep/i;
  const RE_FUNCTION_PATTERN = /Facilities|Real\s+Estate|Workplace|Space\s+Plan|Office\s+Ops|Site\s+Select|Property|Lease\s+Admin/i;

  function classifyTitle(title) {
    if (!title) return { isDM: false, tier: 'Other', reFlag: false };
    const isDM = DM_PATTERN.test(title) && !NON_DM_PATTERN.test(title);
    const tier = /CEO|COO|CFO|CTO|CIO|President|Chief\s/i.test(title) ? 'C'
      : /VP\s|SVP|EVP|Vice\s+Pres/i.test(title) ? 'VP'
      : /Director|Head\s+of|Managing/i.test(title) ? 'DIR'
      : /Manager/i.test(title) ? 'MGR' : 'OTH';
    const reFlag = RE_FUNCTION_PATTERN.test(title);
    return { isDM, tier, reFlag };
  }

  function injectTags() {
    // ZoomInfo's DOM varies; try multiple selectors
    const titleCandidates = document.querySelectorAll(
      '[class*="jobTitle"], [class*="job-title"], [data-testid*="title"], [class*="Title"]:not([class*="page"]):not([class*="header"])'
    );

    titleCandidates.forEach(el => {
      const card = el.closest('[class*="card"], [class*="contact"], [class*="result"], li, article');
      if (!card || card.dataset.cresaTagged) return;
      card.dataset.cresaTagged = '1';

      const title = el.innerText.trim();
      const { isDM, tier, reFlag } = classifyTitle(title);

      const chip = document.createElement('span');
      chip.textContent = isDM ? `✅ ${tier}` : `⬜`;
      chip.title = isDM
        ? `Decision Maker (${tier})${reFlag ? ' - RE function' : ''}`
        : `Non-DM - ${title.slice(0, 40)}`;
      Object.assign(chip.style, {
        display: 'inline-block',
        marginLeft: '6px',
        padding: '1px 7px',
        borderRadius: '20px',
        fontSize: '10px',
        fontWeight: '700',
        letterSpacing: '0.3px',
        verticalAlign: 'middle',
        background: isDM ? '#00ff8820' : '#ff6b3515',
        border: `1px solid ${isDM ? '#00ff88' : '#ff6b35'}`,
        color: isDM ? '#00ff88' : '#ff6b35',
      });
      if (reFlag) chip.style.borderStyle = 'dashed';
      el.appendChild(chip);
    });
  }

  // Run on load and re-run on DOM changes (ZoomInfo is a SPA)
  injectTags();
  new MutationObserver(() => injectTags())
    .observe(document.body, { childList: true, subtree: true });

  // AI deep-classify visible contacts via context menu
  TW.contextMenu('🤖 AI-Classify Visible Contacts', async () => {
    const titles = [...document.querySelectorAll(
      '[class*="jobTitle"], [class*="job-title"], [data-testid*="title"]'
    )]
      .map(el => el.innerText.trim())
      .filter(Boolean)
      .slice(0, 30);

    if (!titles.length) {
      await TW.toast('No contact titles found on this page.', 'warning', 'ZI Tagger', 2500);
      return;
    }

    await TW.toast(`Classifying ${titles.length} titles with AI...`, 'info', 'ZI Tagger', 3000);

    const result = await TW.inference(
      `CRE decision-maker classifier for Brian Roach at Cresa (SoCal tenant rep - industrial/lab/HQ).
For each job title, output one line: TITLE | DM | TIER | RE_FN
Where:
  DM = yes or no (can authorize real estate decisions)
  TIER = C / VP / DIR / MGR / IC
  RE_FN = yes if the role likely owns or influences facilities/real estate
Format: one result per line, pipe-separated. No headers.`,
      { titles }
    );

    const { confirmed } = await TW.alert(
      result.slice(0, 1200),
      'info',
      'AI Decision-Maker Classification',
      'Copy Results',
      'Close'
    );

    if (confirmed) {
      await navigator.clipboard.writeText(result);
      await TW.toast('Results copied!', 'success', 'ZI Tagger', 2000);
    }
  }, { contexts: ['page'] });

}());
