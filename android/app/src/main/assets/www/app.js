/* =========================================================
   Eduvia — Application Controller & State Management
   ========================================================= */

(function () {
  'use strict';

  const STORAGE_KEY = 'eduvia_state_v1';
  const ACCOUNTS_KEY = 'eduvia_accounts_v1';
  const SESSION_KEY = 'eduvia_session_v1';
  const LOCKOUT_KEY = 'eduvia_login_lock_v1';
  const MAX_LOGIN_ATTEMPTS = 5;
  const LOCKOUT_MS = 30000;
  const TODAY = new Date('2026-12-31T00:00:00');

  const CATEGORIES = window.EDUVIA_CATEGORIES || [];
  const BENEFITS = window.EDUVIA_BENEFITS || [];
  const DOCUMENTS = window.EDUVIA_DOCUMENTS || [];
  const UPDATES = window.EDUVIA_UPDATES || [];
  const PILLARS = window.EDUVIA_PILLARS || [];
  const QUIZ = window.EDUVIA_QUIZ || [];

  const DEFAULT_STATE = {
    theme: 'light',
    profile: {
      name: 'Maya Sharma',
      university: 'State University',
      email: 'maya.s@state.edu',
      degree: 'undergraduate',
      enrollment: 'full-time',
      residency: 'domestic',
      campus: 'off-campus',
      gpa: 3.7,
      financialNeed: true,
      priorities: ['scholarships', 'tech']
    },
    tracker: {
      'github-student-pack': { status: 'approved', checks: [0, 1] },
      'merit-scholars-grant': { status: 'in-progress', checks: [0] },
      'metro-campus-pass': { status: 'saved', checks: [] }
    },
    activities: [
      { id: 'act-1', type: 'benefit', title: 'Approved: Student Developer Pack & Cloud Credits', detail: 'Unlocked $1,200+ in developer tools and cloud perks', time: 'Today, 09:40 AM' },
      { id: 'act-2', type: 'benefit', title: 'Started: Horizon Academic Merit Scholarship', detail: '1 of 3 checklist items marked ready', time: 'Yesterday' },
      { id: 'act-3', type: 'document', title: 'Verified Student ID Card ready', detail: 'Added to your Universal Document Vault', time: '2 days ago' },
      { id: 'act-4', type: 'profile', title: 'Student profile verified', detail: 'Match scores updated for Undergraduate · Full-time', time: '3 days ago' }
    ],
    docVault: ['edu-email', 'student-id'],
    quizBest: 0,
    dismissedUpdates: [],
    bookmarkedUpdates: [],
    readNotifications: [],
    filters: {
      category: 'all',
      search: '',
      sort: 'match',
      quick: []
    },
    trackerTab: 'all',
    activityFilter: 'all',
    docFilter: 'all',
    savedFilter: 'all',
    activeView: 'home',
    wizardStep: 1
  };

  let state = loadState();
  let activeBenefitId = null;

  // ---------- Utilities ----------
  function deepClone(obj) {
    if (typeof structuredClone === 'function') {
      try { return structuredClone(obj); } catch { /* fallback below */ }
    }
    return JSON.parse(JSON.stringify(obj));
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return deepClone(DEFAULT_STATE);
      const parsed = JSON.parse(raw);
      return {
        ...deepClone(DEFAULT_STATE),
        ...parsed,
        profile: { ...DEFAULT_STATE.profile, ...(parsed.profile || {}) },
        filters: { ...DEFAULT_STATE.filters, ...(parsed.filters || {}) },
        tracker: parsed.tracker || deepClone(DEFAULT_STATE.tracker),
        activities: Array.isArray(parsed.activities) ? parsed.activities : deepClone(DEFAULT_STATE.activities),
        dismissedUpdates: Array.isArray(parsed.dismissedUpdates) ? parsed.dismissedUpdates : [],
        bookmarkedUpdates: Array.isArray(parsed.bookmarkedUpdates) ? parsed.bookmarkedUpdates : [],
        readNotifications: Array.isArray(parsed.readNotifications) ? parsed.readNotifications : [],
        docVault: Array.isArray(parsed.docVault) ? parsed.docVault : [...DEFAULT_STATE.docVault]
      };
    } catch {
      return deepClone(DEFAULT_STATE);
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors in restricted browsing modes
    }
    if (window.EduviaDB) {
      window.EduviaDB.saveProgress('student_progress', {
        profile: state.profile,
        tracker: state.tracker,
        docVault: state.docVault,
        bookmarkedUpdates: state.bookmarkedUpdates,
        readNotifications: state.readNotifications,
        quizBest: state.quizBest
      });
    }
  }

  function esc(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatMoney(num) {
    return '$' + Number(num || 0).toLocaleString('en-US');
  }

  function getCategoryLabel(id) {
    const cat = CATEGORIES.find((c) => c.id === id);
    return cat ? cat.label : id;
  }

  function getCategoryIcon(cat) {
    const icons = {
      scholarships: '<path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/>',
      tech: '<rect width="18" height="12" x="3" y="4" rx="2"/><path d="M2 20h20"/>',
      transit: '<rect width="16" height="14" x="4" y="3" rx="2"/><path d="M4 11h16M8 17l-1 3M16 17l1 3"/><circle cx="8.5" cy="14.5" r="0.8"/><circle cx="15.5" cy="14.5" r="0.8"/>',
      housing: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20h14V9.5"/><path d="M9 20v-6h6v6"/>',
      health: '<path d="M19 14c1.5-1.5 3-3.2 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.8 0-3 .5-4.5 2-1.5-1.5-2.7-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4 3 5.5l7 7Z"/>',
      career: '<rect width="20" height="14" x="2" y="7" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/>'
    };
    const path = icons[cat] || icons.scholarships;
    return `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`;
  }

  function getDeadlineInfo(deadline) {
    if (!deadline || deadline === 'Rolling') {
      return { text: 'Rolling', days: 999, urgent: false };
    }
    const target = new Date(deadline + 'T00:00:00');
    const days = Math.ceil((target - TODAY) / (1000 * 60 * 60 * 24));
    if (days < 0) return { text: 'Closed', days, urgent: false };
    if (days === 0) return { text: 'Ends today', days, urgent: true };
    if (days <= 25) return { text: `Ends in ${days}d`, days, urgent: true };
    const formatted = target.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    return { text: `Due ${formatted}`, days, urgent: false };
  }

  function computeMatch(benefit) {
    const p = state.profile;
    let score = 62;

    if (benefit.degrees.includes(p.degree)) score += 16;
    else score -= 28;

    if (benefit.enrollments.includes(p.enrollment)) score += 8;
    else score -= 18;

    if (p.residency === 'international') {
      if (benefit.internationalEligible) score += 8;
      else score -= 42;
    } else {
      score += 4;
    }

    if (benefit.minGpa > 0) {
      if (Number(p.gpa) >= benefit.minGpa) score += 6;
      else score -= 22;
    }

    if (benefit.needBased && p.financialNeed) score += 10;
    if (p.firstGen && benefit.id === 'first-gen-bridge') score += 12;
    if (p.major && /comp|soft|data|eng|it|tech|ai|cyber/i.test(p.major) && benefit.category === 'tech') score += 5;
    if (Array.isArray(p.priorities) && p.priorities.includes(benefit.category)) score += 9;
    if (benefit.instantClaim) score += 4;

    return Math.max(18, Math.min(99, Math.round(score)));
  }

  function getEligibilityReasons(benefit) {
    const p = state.profile;
    const reasons = [];
    const degLabel = { undergraduate: 'Undergraduate', graduate: 'Graduate', phd: 'Doctoral', highschool: 'Pre-College' };

    if (benefit.degrees.includes(p.degree)) reasons.push(`Fits ${degLabel[p.degree] || p.degree}`);
    if (benefit.minGpa > 0 && Number(p.gpa) >= benefit.minGpa) reasons.push(`GPA ${benefit.minGpa.toFixed(1)}+ met`);
    if (p.residency === 'international' && benefit.internationalEligible) reasons.push('International OK');
    if (benefit.needBased && p.financialNeed) reasons.push('Need-based match');
    if (p.firstGen && benefit.id === 'first-gen-bridge') reasons.push('First-gen priority');
    if (benefit.instantClaim) reasons.push('Instant approval');
    else if (Array.isArray(p.priorities) && p.priorities.includes(benefit.category)) reasons.push('Priority area');

    return reasons.slice(0, 4);
  }

  function getMatchClass(score) {
    if (score >= 80) return 'match-high';
    if (score >= 60) return 'match-mid';
    return 'match-low';
  }

  function getInitials(name) {
    const parts = (name || 'Student').trim().split(/\s+/);
    return parts.slice(0, 2).map((p) => p[0]).join('').toUpperCase();
  }

  function showToast(message) {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = message;
    container.appendChild(el);
    setTimeout(() => el.remove(), 2600);
  }

  // ---------- Theme & Navigation ----------
  function applyTheme(theme) {
    state.theme = theme;
    document.documentElement.setAttribute('data-theme', theme);
    saveState();
  }

  function closeMobileMenu() {
    const panel = document.getElementById('mobile-menu-panel');
    const btn = document.getElementById('mobile-menu-btn');
    if (panel) panel.hidden = true;
    if (btn) btn.setAttribute('aria-expanded', 'false');
  }

  function switchView(viewId, skipHash) {
    if (!viewId || !document.getElementById(`view-${viewId}`)) return;
    state.activeView = viewId;
    closeMobileMenu();
    document.querySelectorAll('.view').forEach((sec) => {
      const match = sec.id === `view-${viewId}`;
      sec.hidden = !match;
      sec.classList.toggle('active', match);
    });
    document.querySelectorAll('[data-nav]').forEach((btn) => {
      if (
        btn.classList.contains('nav-link') ||
        btn.classList.contains('mobile-nav-btn') ||
        btn.classList.contains('mobile-menu-link')
      ) {
        btn.classList.toggle('active', btn.getAttribute('data-nav') === viewId);
      }
    });
    if (!skipHash && window.location.hash !== `#${viewId}`) {
      history.replaceState(null, '', `#${viewId}`);
    }
    const VIEW_TITLES = {
      home: 'Home',
      dashboard: 'Student Dashboard',
      discover: 'Student Benefits',
      eligibility: 'Eligibility Check',
      guides: 'Required Documents',
      activities: 'Activities & Quiz',
      saved: 'Saved Items',
      tracker: 'Progress Tracking',
      login: 'Sign In',
      register: 'Student Registration'
    };
    document.title = VIEW_TITLES[viewId]
      ? `${VIEW_TITLES[viewId]} — Eduvia`
      : 'Eduvia — Student Benefits Assistance Platform';
    if (viewId === 'home') renderHome();
    if (viewId === 'dashboard') renderDashboard();
    if (viewId === 'saved') renderSavedItems();
    if (viewId === 'tracker') renderTracker();
    if (viewId === 'guides') renderDocVault();
    if (viewId === 'activities') renderActivities();
    if (viewId === 'login') clearLoginAlert();
    if (viewId === 'register') resetRegisterView();
    if (viewId === 'eligibility') syncWizardFromProfile();
    window.scrollTo({ top: 0, behavior: 'smooth' });
    saveState();
  }

  function logActivity(type, title, detail) {
    const time = new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
    const entry = {
      id: 'act-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
      type,
      title,
      detail,
      time: `Today, ${time}`,
      createdAt: new Date().toISOString()
    };
    state.activities.unshift(entry);
    if (state.activities.length > 30) state.activities.length = 30;
    if (window.EduviaDB) window.EduviaDB.addActivity(entry);
    saveState();
  }

  function renderHome() {
    const p = state.profile;
    const first = p.name.split(/\s+/)[0] || 'Student';
    const degreeMap = {
      undergraduate: 'Undergraduate',
      graduate: 'Graduate',
      phd: 'Doctoral',
      highschool: 'Incoming Student'
    };
    const enrollText = p.enrollment === 'full-time' ? 'Full-time' : 'Part-time';
    const intlText = p.residency === 'international' ? ' · International' : '';

    document.getElementById('home-first-name').textContent = first;
    const session = getActiveSession();
    const authLabel = session ? 'Signed in' : 'Guest';
    document.getElementById('home-profile-summary').textContent = `${degreeMap[p.degree] || p.degree} · ${enrollText}${intlText} · ${authLabel}`;
    const dot = document.getElementById('home-auth-dot');
    const authBtn = document.getElementById('home-auth-action');
    if (dot) dot.classList.toggle('guest', !session);
    if (authBtn) {
      authBtn.textContent = session ? 'Sign Out' : 'Sign In';
      authBtn.setAttribute('data-nav', session ? '' : 'login');
    }

    const highMatches = BENEFITS.filter((b) => computeMatch(b) >= 80).length;
    const trackedCount = Object.keys(state.tracker).length;
    const approvedCount = Object.values(state.tracker).filter((t) => t.status === 'approved').length;
    const docsReady = state.docVault.length;
    const docsTotal = DOCUMENTS.length || 1;

    document.getElementById('home-stat-benefits').textContent = `${BENEFITS.length} available`;
    document.getElementById('home-stat-matches').textContent = `${highMatches} high matches`;
    document.getElementById('home-stat-docs').textContent = `${docsReady}/${docsTotal} ready`;
    document.getElementById('home-stat-activities').textContent = `${state.activities.length} logged`;
    document.getElementById('home-stat-progress').textContent = approvedCount > 0
      ? `${approvedCount} approved · ${trackedCount} tracked`
      : `${trackedCount} tracked`;

    const docRatio = docsReady / docsTotal;
    const trackRatio = Math.min(1, trackedCount / 4);
    const pct = Math.round((docRatio * 0.55 + trackRatio * 0.45) * 100);
    document.getElementById('home-readiness-pct').textContent = `${pct}%`;
    document.getElementById('home-readiness-fill').style.width = `${pct}%`;
    document.getElementById('home-progress-text').textContent =
      pct >= 80
        ? 'Great momentum! You are well prepared to claim your top student benefits.'
        : 'Complete your document vault and track saved benefits to raise your readiness.';
  }

  const CATEGORY_DESCRIPTIONS = {
    scholarships: 'Merit awards, first-generation grants, research stipends, and tuition support.',
    tech: 'Developer packs, cloud credits, productivity suites, and laptop subsidies.',
    transit: 'Discounted metro, bus, intercity rail, and bike-share commuting programs.',
    housing: 'Emergency financial aid, meal & grocery vouchers, and rent/utility relief.',
    health: 'Free teletherapy, crisis support, dental coverage, and vision vouchers.',
    career: 'Peer tutoring, certification exam vouchers, and conference travel grants.'
  };

  function renderDashboard() {
    const dashCatBar = document.getElementById('dash-category-pills');
    if (dashCatBar) {
      dashCatBar.innerHTML = CATEGORIES.map((cat) => {
        const count = cat.id === 'all'
          ? BENEFITS.length
          : BENEFITS.filter((b) => b.category === cat.id).length;
        return `<button type="button" class="category-chip" data-dash-cat="${esc(cat.id)}">${cat.id !== 'all' ? getCategoryIcon(cat.id) : ''}${esc(cat.label)} <span class="chip-count">${count}</span></button>`;
      }).join('');
      dashCatBar.querySelectorAll('[data-dash-cat]').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.filters.category = btn.getAttribute('data-dash-cat');
          renderCategoryChips();
          renderBenefitsGrid();
          saveState();
          switchView('discover');
        });
      });
    }
    const enriched = BENEFITS.map((b) => ({
      ...b,
      match: computeMatch(b),
      dl: getDeadlineInfo(b.deadline)
    })).sort((a, b) => b.match - a.match || b.estimatedSavings - a.estimatedSavings);

    const highMatches = enriched.filter((b) => b.match >= 80);
    const totalValue = highMatches.reduce((sum, b) => sum + b.estimatedSavings, 0);
    const closingSoon = enriched.filter((b) => b.dl.urgent).length;
    const activeUpdates = UPDATES.filter((u) => !state.dismissedUpdates.includes(u.id));

    document.getElementById('dash-kpi-grid').innerHTML = `
      <div class="dash-kpi-card">
        <div class="dash-kpi-label">Available Benefits</div>
        <div class="dash-kpi-val">${BENEFITS.length}</div>
        <div class="dash-kpi-sub">${highMatches.length} high matches for you</div>
      </div>
      <div class="dash-kpi-card">
        <div class="dash-kpi-label">Estimated Annual Value</div>
        <div class="dash-kpi-val" style="color: var(--emerald)">${formatMoney(totalValue)}</div>
        <div class="dash-kpi-sub">Across eligible programs</div>
      </div>
      <div class="dash-kpi-card">
        <div class="dash-kpi-label">Ending Soon</div>
        <div class="dash-kpi-val" style="color: var(--rose)">${closingSoon}</div>
        <div class="dash-kpi-sub">Next 25 days</div>
      </div>
      <div class="dash-kpi-card">
        <div class="dash-kpi-label">Important Updates</div>
        <div class="dash-kpi-val" style="color: var(--primary)">${activeUpdates.length}</div>
        <div class="dash-kpi-sub">${state.docVault.length}/${DOCUMENTS.length} documents ready</div>
      </div>
    `;

    // Available benefits spotlight (top 6)
    const benList = document.getElementById('dash-benefit-list');
    benList.innerHTML = enriched.slice(0, 6).map((b) => {
      const isSaved = Boolean(state.tracker[b.id]);
      return `
      <article class="dash-benefit-item">
        <div class="dash-benefit-left">
          <div class="card-icon cat-${esc(b.category)}">${getCategoryIcon(b.category)}</div>
          <div class="dash-benefit-info">
            <h4>${esc(b.title)}</h4>
            <p class="dash-benefit-meta">${esc(b.provider)} &middot; <strong>${esc(b.valueLabel)}</strong> &middot; <span class="${b.dl.urgent ? 'card-deadline urgent' : ''}">${esc(b.dl.text)}</span></p>
          </div>
        </div>
        <div class="dash-benefit-right">
          <span class="match-chip ${getMatchClass(b.match)}">${b.match}%</span>
          <button type="button" class="bookmark-btn ${isSaved ? 'saved' : ''}" data-dash-save="${esc(b.id)}" aria-label="${isSaved ? 'Remove bookmark' : 'Bookmark benefit'}" title="${isSaved ? 'Bookmarked' : 'Bookmark'}">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
            </svg>
          </button>
          <button type="button" class="btn btn-secondary btn-sm" data-dash-open="${esc(b.id)}">View</button>
        </div>
      </article>`;
    }).join('');

    benList.querySelectorAll('[data-dash-open]').forEach((btn) => {
      btn.addEventListener('click', () => openBenefitDetail(btn.getAttribute('data-dash-open')));
    });

    benList.querySelectorAll('[data-dash-save]').forEach((btn) => {
      btn.addEventListener('click', () => {
        toggleSaveBenefit(btn.getAttribute('data-dash-save'));
        renderDashboard();
      });
    });

    // Important updates feed
    const updSub = document.getElementById('dash-updates-sub');
    const resetUpd = document.getElementById('dash-reset-updates');
    const updList = document.getElementById('dash-updates-list');

    resetUpd.hidden = state.dismissedUpdates.length === 0;
    updSub.textContent = activeUpdates.length > 0
      ? `${activeUpdates.length} active announcement${activeUpdates.length === 1 ? '' : 's'}`
      : 'All caught up!';

    const badgeClass = { urgent: 'pill-rose', new: 'pill-emerald', reminder: 'pill-amber', tip: 'pill-indigo' };

    if (activeUpdates.length === 0) {
      updList.innerHTML = `<p class="dash-benefit-meta">No pending updates right now. Click "Restore all" to view previous announcements.</p>`;
    } else {
      updList.innerHTML = activeUpdates.map((u) => {
        const isBookmarked = state.bookmarkedUpdates.includes(u.id);
        return `
        <article class="update-card">
          <div class="update-card-top">
            <span class="pill ${badgeClass[u.type] || 'pill-indigo'}">${esc(u.badge)}</span>
            <span class="update-date">${esc(u.date)}</span>
          </div>
          <h4>${esc(u.title)}</h4>
          <p>${esc(u.detail)}</p>
          <div class="update-card-actions">
            <button type="button" class="text-link" ${u.benefitId ? `data-upd-benefit="${esc(u.benefitId)}"` : `data-upd-nav="${esc(u.navTarget || 'discover')}"`}>${esc(u.actionLabel)} &rarr;</button>
            <div class="update-card-right">
              <button type="button" class="bookmark-btn ${isBookmarked ? 'saved' : ''}" data-upd-bookmark="${esc(u.id)}" aria-label="${isBookmarked ? 'Remove bookmarked update' : 'Bookmark update'}" title="${isBookmarked ? 'Bookmarked' : 'Bookmark update'}">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
                </svg>
              </button>
              <button type="button" class="update-dismiss" data-upd-dismiss="${esc(u.id)}">Dismiss</button>
            </div>
          </div>
        </article>`;
      }).join('');

      updList.querySelectorAll('[data-upd-benefit]').forEach((btn) => {
        btn.addEventListener('click', () => openBenefitDetail(btn.getAttribute('data-upd-benefit')));
      });
      updList.querySelectorAll('[data-upd-nav]').forEach((btn) => {
        btn.addEventListener('click', () => switchView(btn.getAttribute('data-upd-nav')));
      });
      updList.querySelectorAll('[data-upd-bookmark]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.getAttribute('data-upd-bookmark');
          const upd = UPDATES.find((x) => x.id === id);
          const idx = state.bookmarkedUpdates.indexOf(id);
          if (idx >= 0) {
            state.bookmarkedUpdates.splice(idx, 1);
            showToast('Removed bookmarked update');
          } else {
            state.bookmarkedUpdates.push(id);
            if (upd) logActivity('benefit', `Bookmarked update: ${upd.title}`, 'Saved in your Dashboard bookmarks');
            showToast('Update bookmarked');
          }
          saveState();
          renderDashboard();
        });
      });
      updList.querySelectorAll('[data-upd-dismiss]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.getAttribute('data-upd-dismiss');
          if (!state.dismissedUpdates.includes(id)) state.dismissedUpdates.push(id);
          saveState();
          renderDashboard();
          showToast('Update dismissed');
        });
      });
    }

    // Saved Bookmarks panel (benefits + important updates)
    const bmSub = document.getElementById('dash-bookmarks-sub');
    const bmList = document.getElementById('dash-bookmarks-list');
    if (bmList && bmSub) {
      const bmBenefits = Object.keys(state.tracker)
        .map((id) => BENEFITS.find((b) => b.id === id))
        .filter(Boolean)
        .map((b) => ({ kind: 'benefit', id: b.id, title: b.title, meta: `Benefit · ${b.valueLabel}` }));
      const bmUpdates = state.bookmarkedUpdates
        .map((id) => UPDATES.find((u) => u.id === id))
        .filter(Boolean)
        .map((u) => ({ kind: 'update', id: u.id, title: u.title, meta: `Update · ${u.date}`, benefitId: u.benefitId, navTarget: u.navTarget }));
      const allBookmarks = [...bmUpdates, ...bmBenefits];

      bmSub.textContent = allBookmarks.length
        ? `${bmBenefits.length} benefit${bmBenefits.length === 1 ? '' : 's'} · ${bmUpdates.length} update${bmUpdates.length === 1 ? '' : 's'}`
        : 'Bookmark benefits or updates for quick access';

      if (allBookmarks.length === 0) {
        bmList.innerHTML = `<p class="dash-benefit-meta">No bookmarks yet. Tap the bookmark icon on any benefit or update to save it here.</p>`;
      } else {
        bmList.innerHTML = allBookmarks.slice(0, 6).map((item) => `
          <div class="bookmark-row">
            <div class="bookmark-row-info">
              <strong>${esc(item.title)}</strong>
              <span>${esc(item.meta)}</span>
            </div>
            <div class="bookmark-row-actions">
              <button type="button" class="text-link" data-bm-open-kind="${item.kind}" data-bm-open-id="${esc(item.benefitId || item.id)}" data-bm-open-nav="${esc(item.navTarget || '')}">Open</button>
              <button type="button" class="update-dismiss" data-bm-rem-kind="${item.kind}" data-bm-rem-id="${esc(item.id)}" aria-label="Remove bookmark">&times;</button>
            </div>
          </div>
        `).join('');

        bmList.querySelectorAll('[data-bm-open-kind]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const kind = btn.getAttribute('data-bm-open-kind');
            const id = btn.getAttribute('data-bm-open-id');
            const nav = btn.getAttribute('data-bm-open-nav');
            if (kind === 'benefit' || (id && BENEFITS.some((b) => b.id === id))) openBenefitDetail(id);
            else if (nav) switchView(nav);
          });
        });

        bmList.querySelectorAll('[data-bm-rem-kind]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const kind = btn.getAttribute('data-bm-rem-kind');
            const id = btn.getAttribute('data-bm-rem-id');
            if (kind === 'benefit') {
              toggleSaveBenefit(id);
            } else {
              state.bookmarkedUpdates = state.bookmarkedUpdates.filter((x) => x !== id);
              saveState();
              showToast('Removed bookmarked update');
            }
            renderDashboard();
          });
        });
      }
    }

    // Application status bars
    const counts = { approved: 0, submitted: 0, 'in-progress': 0, saved: 0 };
    Object.values(state.tracker).forEach((t) => {
      if (counts[t.status] !== undefined) counts[t.status] += 1;
    });
    const denom = Math.max(1, Object.keys(state.tracker).length);
    const rows = [
      { key: 'approved', label: 'Approved' },
      { key: 'submitted', label: 'Submitted' },
      { key: 'in-progress', label: 'In Progress' },
      { key: 'saved', label: 'Saved' }
    ];
    document.getElementById('dash-status-bars').innerHTML = rows.map((r) => {
      const pct = Math.round((counts[r.key] / denom) * 100);
      return `
        <div class="status-bar-row">
          <div class="status-bar-top">
            <span>${r.label}</span>
            <strong>${counts[r.key]}</strong>
          </div>
          <div class="status-bar-track">
            <div class="status-bar-fill ${r.key}" style="width: ${pct}%"></div>
          </div>
        </div>
      `;
    }).join('');
  }

  function renderSavedItems() {
    const grid = document.getElementById('saved-items-grid');
    const empty = document.getElementById('saved-empty');
    const statsEl = document.getElementById('saved-stats-grid');
    const clearBtn = document.getElementById('saved-clear-all-btn');
    if (!grid || !empty || !statsEl) return;

    const bmBenefits = Object.keys(state.tracker)
      .map((id) => BENEFITS.find((b) => b.id === id))
      .filter(Boolean)
      .map((b) => ({
        kind: 'benefit',
        id: b.id,
        title: b.title,
        provider: b.provider,
        badge: getCategoryLabel(b.category),
        badgeClass: 'pill-indigo',
        meta: `${b.valueLabel} · ${getDeadlineInfo(b.deadline).text}`,
        desc: b.summary,
        value: b.estimatedSavings
      }));

    const bmUpdates = state.bookmarkedUpdates
      .map((id) => UPDATES.find((u) => u.id === id))
      .filter(Boolean)
      .map((u) => ({
        kind: 'update',
        id: u.id,
        title: u.title,
        provider: 'Important Update',
        badge: u.badge,
        badgeClass: 'pill-amber',
        meta: u.date,
        desc: u.detail,
        benefitId: u.benefitId,
        navTarget: u.navTarget,
        value: 0
      }));

    const all = [...bmUpdates, ...bmBenefits];
    const totalSavedValue = bmBenefits.reduce((sum, b) => sum + b.value, 0);

    if (clearBtn) clearBtn.hidden = all.length === 0;

    statsEl.innerHTML = `
      <div class="stat-tile">
        <div class="stat-tile-label">Total Saved</div>
        <div class="stat-tile-num">${all.length}</div>
      </div>
      <div class="stat-tile">
        <div class="stat-tile-label">Saved Benefits</div>
        <div class="stat-tile-num" style="color: var(--primary)">${bmBenefits.length}</div>
      </div>
      <div class="stat-tile">
        <div class="stat-tile-label">Saved Updates</div>
        <div class="stat-tile-num" style="color: var(--amber)">${bmUpdates.length}</div>
      </div>
      <div class="stat-tile">
        <div class="stat-tile-label">Saved Value</div>
        <div class="stat-tile-num" style="color: var(--emerald)">${formatMoney(totalSavedValue)}</div>
      </div>
    `;

    document.querySelectorAll('[data-sfilter]').forEach((tab) => {
      tab.classList.toggle('active', tab.getAttribute('data-sfilter') === state.savedFilter);
    });

    const filtered = state.savedFilter === 'all'
      ? all
      : all.filter((item) => item.kind === state.savedFilter);

    if (filtered.length === 0) {
      grid.innerHTML = '';
      empty.hidden = false;
      return;
    }

    empty.hidden = true;
    grid.innerHTML = filtered.map((item) => `
      <article class="saved-item-card">
        <div class="saved-item-top">
          <span class="pill ${item.badgeClass}">${esc(item.badge)}</span>
          <span class="saved-item-meta">${esc(item.kind === 'benefit' ? 'Benefit' : 'Update')}</span>
        </div>
        <h4>${esc(item.title)}</h4>
        <p class="saved-item-meta">${esc(item.provider)} &middot; ${esc(item.meta)}</p>
        <p class="saved-item-desc">${esc(item.desc)}</p>
        <div class="saved-item-footer">
          <button type="button" class="btn btn-primary btn-sm" data-sv-open-kind="${item.kind}" data-sv-open-id="${esc(item.benefitId || item.id)}" data-sv-open-nav="${esc(item.navTarget || '')}">Open</button>
          <button type="button" class="btn btn-secondary btn-sm" data-sv-rem-kind="${item.kind}" data-sv-rem-id="${esc(item.id)}">Remove</button>
        </div>
      </article>
    `).join('');

    grid.querySelectorAll('[data-sv-open-kind]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const kind = btn.getAttribute('data-sv-open-kind');
        const id = btn.getAttribute('data-sv-open-id');
        const nav = btn.getAttribute('data-sv-open-nav');
        if (kind === 'benefit' || (id && BENEFITS.some((b) => b.id === id))) openBenefitDetail(id);
        else if (nav) switchView(nav);
      });
    });

    grid.querySelectorAll('[data-sv-rem-kind]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const kind = btn.getAttribute('data-sv-rem-kind');
        const id = btn.getAttribute('data-sv-rem-id');
        if (kind === 'benefit') {
          toggleSaveBenefit(id);
        } else {
          state.bookmarkedUpdates = state.bookmarkedUpdates.filter((x) => x !== id);
          saveState();
          showToast('Removed saved update');
        }
        renderSavedItems();
      });
    });
  }

  function renderActivities() {
    document.querySelectorAll('[data-afilter]').forEach((tab) => {
      tab.classList.toggle('active', tab.getAttribute('data-afilter') === state.activityFilter);
    });
    const listEl = document.getElementById('activities-list');
    const emptyEl = document.getElementById('activities-empty');
    const filtered = state.activityFilter === 'all'
      ? state.activities
      : state.activities.filter((a) => a.type === state.activityFilter);

    if (filtered.length === 0) {
      listEl.innerHTML = '';
      emptyEl.hidden = false;
      return;
    }
    emptyEl.hidden = true;
    listEl.innerHTML = filtered.map((a) => `
      <article class="activity-row">
        <div class="activity-main">
          <span class="activity-dot ${esc(a.type)}" aria-hidden="true"></span>
          <div>
            <p class="activity-title">${esc(a.title)}</p>
            <p class="activity-detail">${esc(a.detail)}</p>
          </div>
        </div>
        <span class="activity-time">${esc(a.time)}</span>
      </article>
    `).join('');
  }

  // ---------- Header & Hero Stats ----------
  function renderSummary() {
    const p = state.profile;
    const first = p.name.split(/\s+/)[0] || 'Student';
    const lastInit = (p.name.split(/\s+/)[1] || '').charAt(0);
    document.getElementById('header-avatar').textContent = getInitials(p.name);
    document.getElementById('header-profile-label').textContent = lastInit ? `${first} ${lastInit}.` : first;

    const degreeMap = {
      undergraduate: 'Undergraduate',
      graduate: 'Graduate',
      phd: 'Doctoral',
      highschool: 'Incoming Student'
    };
    const enrollText = p.enrollment === 'full-time' ? 'Full-time' : 'Part-time';
    const intlText = p.residency === 'international' ? ' · International' : '';
    document.getElementById('summary-profile-line').textContent = `${degreeMap[p.degree] || p.degree} · ${enrollText}${intlText}`;
    document.getElementById('summary-university-line').textContent = p.university;

    const enriched = BENEFITS.map((b) => ({
      ...b,
      match: computeMatch(b),
      dl: getDeadlineInfo(b.deadline)
    }));

    const highMatches = enriched.filter((b) => b.match >= 80);
    const totalValue = highMatches.reduce((sum, b) => sum + b.estimatedSavings, 0);
    const savedCount = Object.keys(state.tracker).length;
    const closingSoon = enriched.filter((b) => b.dl.urgent).length;

    document.getElementById('stat-total-value').textContent = formatMoney(totalValue);
    document.getElementById('stat-match-pill').textContent = `${highMatches.length} high matches`;
    document.getElementById('stat-available-count').textContent = BENEFITS.length;
    document.getElementById('stat-saved-count').textContent = savedCount;
    document.getElementById('stat-closing-soon').textContent = closingSoon;

    const navBadge = document.getElementById('nav-tracker-count');
    const mobBadge = document.getElementById('mobile-tracker-count');
    [navBadge, mobBadge].forEach((el) => {
      if (!el) return;
      el.textContent = savedCount;
      el.hidden = savedCount === 0;
    });
  }

  function renderPillars() {
    const grid = document.getElementById('benefits-pillars-grid');
    if (!grid || !PILLARS.length) return;
    const badgeMap = { indigo: 'pill-indigo', emerald: 'pill-emerald', sky: 'pill-indigo' };

    grid.innerHTML = PILLARS.map((p) => {
      const count = BENEFITS.filter((b) =>
        p.id === 'educational-support'
          ? (b.category === 'career' || b.category === 'tech')
          : b.category === p.filterCategory
      ).length;
      return `
        <article class="pillar-card accent-${esc(p.accent)}">
          <div class="pillar-card-top">
            <h3>${esc(p.title)}</h3>
            <span class="pill ${badgeMap[p.accent] || 'pill-indigo'}">${count} programs</span>
          </div>
          <p class="pillar-desc">${esc(p.description)}</p>
          <ul class="pillar-list">
            ${p.highlights.map((h) => `<li>${esc(h)}</li>`).join('')}
          </ul>
          <button type="button" class="btn btn-secondary btn-sm pillar-btn" data-pillar-cat="${esc(p.filterCategory)}">
            ${esc(p.ctaLabel)} &rarr;
          </button>
        </article>`;
    }).join('');

    grid.querySelectorAll('[data-pillar-cat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.filters.category = btn.getAttribute('data-pillar-cat');
        state.filters.search = '';
        document.getElementById('search-input').value = '';
        renderCategoryChips();
        renderBenefitsGrid();
        saveState();
        const catalog = document.querySelector('.catalog-section');
        if (catalog) catalog.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });
  }

  // ---------- Categories & Discover Grid ----------
  function renderCategoryChips() {
    const container = document.getElementById('category-chips');
    container.innerHTML = CATEGORIES.map((cat) => {
      const count = cat.id === 'all'
        ? BENEFITS.length
        : BENEFITS.filter((b) => b.category === cat.id).length;
      const active = state.filters.category === cat.id ? 'active' : '';
      return `
        <button type="button" class="category-chip ${active}" role="tab" aria-selected="${active ? 'true' : 'false'}" data-category="${esc(cat.id)}">
          ${cat.id !== 'all' ? getCategoryIcon(cat.id) : ''}
          ${esc(cat.label)}
          <span class="chip-count">${count}</span>
        </button>`;
    }).join('');

    container.querySelectorAll('.category-chip').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.filters.category = btn.getAttribute('data-category');
        renderCategoryChips();
        renderBenefitsGrid();
        saveState();
      });
    });
  }

  function getFilteredBenefits() {
    const q = state.filters.search.trim().toLowerCase();
    const quick = state.filters.quick || [];

    let list = BENEFITS.map((b) => ({
      ...b,
      match: computeMatch(b),
      dl: getDeadlineInfo(b.deadline)
    }));

    if (state.filters.category !== 'all') {
      list = list.filter((b) => b.category === state.filters.category);
    }

    if (q) {
      list = list.filter((b) =>
        b.title.toLowerCase().includes(q) ||
        b.provider.toLowerCase().includes(q) ||
        b.summary.toLowerCase().includes(q) ||
        b.tags.some((t) => t.toLowerCase().includes(q)) ||
        getCategoryLabel(b.category).toLowerCase().includes(q)
      );
    }

    if (quick.includes('high-match')) list = list.filter((b) => b.match >= 80);
    if (quick.includes('ending-soon')) list = list.filter((b) => b.dl.urgent);
    if (quick.includes('international')) list = list.filter((b) => b.internationalEligible);
    if (quick.includes('instant')) list = list.filter((b) => b.instantClaim);
    if (quick.includes('saved')) list = list.filter((b) => Boolean(state.tracker[b.id]));

    switch (state.filters.sort) {
      case 'value':
        list.sort((a, b) => b.estimatedSavings - a.estimatedSavings);
        break;
      case 'deadline':
        list.sort((a, b) => a.dl.days - b.dl.days);
        break;
      case 'alpha':
        list.sort((a, b) => a.title.localeCompare(b.title));
        break;
      case 'match':
      default:
        list.sort((a, b) => b.match - a.match || b.estimatedSavings - a.estimatedSavings);
        break;
    }

    return list;
  }

  function renderBenefitsGrid() {
    const grid = document.getElementById('benefits-grid');
    const empty = document.getElementById('empty-state');
    const countEl = document.getElementById('results-count');
    const resetBtn = document.getElementById('reset-filters-btn');
    const clearSearch = document.getElementById('search-clear');

    const hasFilters = state.filters.category !== 'all' || state.filters.search.trim() !== '' || state.filters.quick.length > 0;
    resetBtn.hidden = !hasFilters;
    clearSearch.hidden = state.filters.search.trim() === '';

    document.querySelectorAll('.filter-pill').forEach((pill) => {
      pill.classList.toggle('active', state.filters.quick.includes(pill.getAttribute('data-quick')));
    });

    const activeCatBar = document.getElementById('active-category-bar');
    if (activeCatBar) {
      if (state.filters.category !== 'all') {
        activeCatBar.hidden = false;
        document.getElementById('active-cat-title').textContent = getCategoryLabel(state.filters.category);
        document.getElementById('active-cat-desc').textContent = CATEGORY_DESCRIPTIONS[state.filters.category] || 'Benefits filtered by selected type.';
      } else {
        activeCatBar.hidden = true;
      }
    }

    const items = getFilteredBenefits();
    countEl.textContent = items.length === BENEFITS.length
      ? `Showing all ${BENEFITS.length} student benefits`
      : `Showing ${items.length} of ${BENEFITS.length} benefits`;

    if (items.length === 0) {
      grid.innerHTML = '';
      empty.hidden = false;
      return;
    }

    empty.hidden = true;
    grid.innerHTML = items.map((b) => {
      const isSaved = Boolean(state.tracker[b.id]);
      return `
        <article class="benefit-card" data-benefit-id="${esc(b.id)}" tabindex="0" role="button" aria-label="View details for ${esc(b.title)}">
          <div class="card-top">
            <div class="card-icon cat-${esc(b.category)}">${getCategoryIcon(b.category)}</div>
            <div class="card-top-right">
              <span class="match-chip ${getMatchClass(b.match)}">${b.match}% Match</span>
              <button type="button" class="bookmark-btn ${isSaved ? 'saved' : ''}" data-save-id="${esc(b.id)}" aria-label="${isSaved ? 'Remove from tracker' : 'Save benefit'}" title="${isSaved ? 'Saved' : 'Save benefit'}">
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
                </svg>
              </button>
            </div>
          </div>
          <div>
            <h3 class="card-title">${esc(b.title)}</h3>
            <p class="card-provider">${esc(b.provider)}</p>
          </div>
          <p class="card-desc">${esc(b.summary)}</p>
          <div class="card-tags">
            ${b.tags.slice(0, 3).map((t) => `<span class="mini-tag">${esc(t)}</span>`).join('')}
          </div>
          <div class="card-footer">
            <span class="card-value">${esc(b.valueLabel)}</span>
            <span class="card-deadline ${b.dl.urgent ? 'urgent' : ''}">${esc(b.dl.text)}</span>
          </div>
        </article>`;
    }).join('');

    grid.querySelectorAll('.benefit-card').forEach((card) => {
      const id = card.getAttribute('data-benefit-id');
      card.addEventListener('click', (e) => {
        if (e.target.closest('[data-save-id]')) return;
        openBenefitDetail(id);
      });
      card.addEventListener('keydown', (e) => {
        if ((e.key === 'Enter' || e.key === ' ') && !e.target.closest('[data-save-id]')) {
          e.preventDefault();
          openBenefitDetail(id);
        }
      });
    });

    grid.querySelectorAll('[data-save-id]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleSaveBenefit(btn.getAttribute('data-save-id'));
      });
    });
  }

  function resetAllFilters() {
    state.filters = { category: 'all', search: '', sort: state.filters.sort, quick: [] };
    document.getElementById('search-input').value = '';
    renderCategoryChips();
    renderPillars();
    renderBenefitsGrid();
    saveState();
  }

  function toggleSaveBenefit(id) {
    const benefit = BENEFITS.find((b) => b.id === id);
    if (!benefit) return;
    if (state.tracker[id]) {
      delete state.tracker[id];
      logActivity('benefit', `Removed: ${benefit.title}`, 'Removed from your Progress tracker');
      showToast(`Removed "${benefit.title}" from progress`);
    } else {
      state.tracker[id] = { status: 'saved', checks: [] };
      logActivity('benefit', `Saved: ${benefit.title}`, `${benefit.valueLabel} · Added to your Progress tracker`);
      showToast(`Saved "${benefit.title}" to Progress`);
    }
    saveState();
    renderSummary();
    renderHome();
    renderBenefitsGrid();
    if (state.activeView === 'tracker') renderTracker();
    if (state.activeView === 'activities') renderActivities();
    if (activeBenefitId === id) updateDrawerSaveButton(id);
  }

  // ---------- Benefit Detail Drawer ----------
  function openBenefitDetail(id) {
    const b = BENEFITS.find((item) => item.id === id);
    if (!b) return;
    activeBenefitId = id;

    const match = computeMatch(b);
    const dl = getDeadlineInfo(b.deadline);
    const entry = state.tracker[id] || { status: 'saved', checks: [], stepsDone: [] };
    if (!Array.isArray(entry.stepsDone)) entry.stepsDone = [];

    document.getElementById('drawer-category').textContent = getCategoryLabel(b.category);
    const matchEl = document.getElementById('drawer-match');
    matchEl.textContent = `${match}% Match`;
    matchEl.className = `match-chip ${getMatchClass(match)}`;

    const body = document.getElementById('drawer-body');
    body.innerHTML = `
      <div class="drawer-hero">
        <h2 id="drawer-title">${esc(b.title)}</h2>
        <p class="drawer-provider">${esc(b.provider)}</p>
      </div>

      <div class="detail-kv-grid">
        <div class="kv-box">
          <span>Estimated Value</span>
          <strong>${esc(b.valueLabel)}</strong>
        </div>
        <div class="kv-box">
          <span>Deadline</span>
          <strong>${esc(dl.text)}</strong>
        </div>
        <div class="kv-box">
          <span>Effort Level</span>
          <strong>${esc(b.effort)}</strong>
        </div>
        <div class="kv-box">
          <span>International Students</span>
          <strong>${b.internationalEligible ? 'Eligible' : 'Domestic Only'}</strong>
        </div>
      </div>

      <div class="drawer-section">
        <h4>Purpose</h4>
        <p>${esc(b.summary)}</p>
      </div>

      <div class="drawer-section">
        <h4>Eligibility Criteria</h4>
        <ul class="eligibility-list">
          ${(() => {
            const p = state.profile;
            const degreeLabels = { undergraduate: 'Undergraduate', graduate: 'Graduate', phd: 'Doctoral', highschool: 'Pre-College' };
            const degreeMet = b.degrees.includes(p.degree);
            const enrollMet = b.enrollments.includes(p.enrollment);
            const gpaMet = b.minGpa <= 0 || Number(p.gpa) >= b.minGpa;
            const resMet = p.residency !== 'international' || b.internationalEligible;
            const rows = [
              { label: 'Academic Level', val: b.degrees.map((d) => degreeLabels[d] || d).join(', '), met: degreeMet },
              { label: 'Enrollment', val: b.enrollments.map((e) => e === 'full-time' ? 'Full-time' : 'Part-time').join(' or '), met: enrollMet },
              { label: 'Minimum GPA', val: b.minGpa > 0 ? `${b.minGpa.toFixed(1)}+ GPA` : 'No minimum GPA', met: gpaMet },
              { label: 'Residency Status', val: b.internationalEligible ? 'Domestic & International students' : 'Domestic students only', met: resMet },
              { label: 'Financial Need', val: b.needBased ? 'Need-based documentation preferred' : 'Open regardless of income', met: true }
            ];
            return rows.map((r) => `
              <li class="elig-row">
                <span class="elig-badge ${r.met ? 'met' : 'check'}">${r.met ? 'Met' : 'Check'}</span>
                <span class="elig-text"><strong>${esc(r.label)}:</strong> ${esc(r.val)}</span>
              </li>`).join('');
          })()}
        </ul>
      </div>

      <div class="drawer-section">
        <h4>Required Documents Checklist</h4>
        <div class="checklist-group">
          ${b.requirements.map((req, idx) => {
            const checked = entry.checks.includes(idx);
            return `
              <label class="check-item ${checked ? 'checked' : ''}">
                <input type="checkbox" data-req-idx="${idx}" ${checked ? 'checked' : ''} />
                <span>
                  <span class="check-title">${esc(req)}</span>
                </span>
              </label>`;
          }).join('')}
        </div>
      </div>

      <div class="drawer-section">
        <div class="drawer-section-head">
          <h4>Step-by-Step Application Guidance</h4>
          <span class="pill pill-indigo" id="drawer-steps-progress">${entry.stepsDone.length}/${b.steps.length} done</span>
        </div>
        <div class="step-guide-list">
          ${b.steps.map((s, idx) => {
            const done = entry.stepsDone.includes(idx);
            return `
              <label class="step-guide-item ${done ? 'done' : ''}">
                <input type="checkbox" data-step-idx="${idx}" ${done ? 'checked' : ''} />
                <span class="step-num" aria-hidden="true">${done ? '&#10003;' : idx + 1}</span>
                <span class="step-copy">
                  <span class="step-kicker">Step ${idx + 1}</span>
                  <span class="step-text">${esc(s)}</span>
                </span>
              </label>`;
          }).join('')}
        </div>
        <p class="proc-note">${b.instantClaim ? 'Processing: Usually approved instantly via academic email or campus SSO.' : 'Processing: Standard committee review — complete each step above before the deadline.'}</p>
      </div>

      ${state.tracker[id] ? `
      <div class="drawer-section">
        <h4>Application Status</h4>
        <select id="drawer-status-select" class="form-control">
          <option value="saved" ${entry.status === 'saved' ? 'selected' : ''}>Saved</option>
          <option value="in-progress" ${entry.status === 'in-progress' ? 'selected' : ''}>In Progress</option>
          <option value="submitted" ${entry.status === 'submitted' ? 'selected' : ''}>Submitted</option>
          <option value="approved" ${entry.status === 'approved' ? 'selected' : ''}>Approved</option>
        </select>
      </div>` : ''}
    `;

    body.querySelectorAll('[data-req-idx]').forEach((input) => {
      input.addEventListener('change', () => {
        const idx = Number(input.getAttribute('data-req-idx'));
        if (!state.tracker[id]) {
          state.tracker[id] = { status: 'in-progress', checks: [] };
        }
        const checks = new Set(state.tracker[id].checks);
        if (input.checked) checks.add(idx);
        else checks.delete(idx);
        state.tracker[id].checks = Array.from(checks);
        input.closest('.check-item').classList.toggle('checked', input.checked);
        saveState();
        renderSummary();
        updateDrawerSaveButton(id);
      });
    });

    body.querySelectorAll('[data-step-idx]').forEach((input) => {
      input.addEventListener('change', () => {
        const idx = Number(input.getAttribute('data-step-idx'));
        if (!state.tracker[id]) {
          state.tracker[id] = { status: 'in-progress', checks: [], stepsDone: [] };
        }
        if (!Array.isArray(state.tracker[id].stepsDone)) {
          state.tracker[id].stepsDone = [];
        }
        const doneSet = new Set(state.tracker[id].stepsDone);
        if (input.checked) doneSet.add(idx);
        else doneSet.delete(idx);
        state.tracker[id].stepsDone = Array.from(doneSet);
        const item = input.closest('.step-guide-item');
        if (item) {
          item.classList.toggle('done', input.checked);
          const num = item.querySelector('.step-num');
          if (num) num.innerHTML = input.checked ? '&#10003;' : String(idx + 1);
        }
        const progEl = document.getElementById('drawer-steps-progress');
        if (progEl) progEl.textContent = `${state.tracker[id].stepsDone.length}/${b.steps.length} done`;
        saveState();
        renderSummary();
        updateDrawerSaveButton(id);
      });
    });

    const statusSel = document.getElementById('drawer-status-select');
    if (statusSel) {
      statusSel.addEventListener('change', () => {
        state.tracker[id].status = statusSel.value;
        saveState();
        showToast('Application status updated');
        if (state.activeView === 'tracker') renderTracker();
      });
    }

    const applyBtn = document.getElementById('drawer-apply-btn');
    applyBtn.href = b.officialUrl;

    updateDrawerSaveButton(id);
    document.getElementById('detail-overlay').hidden = false;
    document.body.style.overflow = 'hidden';
  }

  function updateDrawerSaveButton(id) {
    const btn = document.getElementById('drawer-save-btn');
    if (!btn) return;
    btn.textContent = state.tracker[id] ? 'Saved in Tracker' : 'Save Benefit';
  }

  function closeDetailDrawer() {
    document.getElementById('detail-overlay').hidden = true;
    document.body.style.overflow = '';
    activeBenefitId = null;
  }

  // ---------- Tracker View ----------
  function renderTracker() {
    const entries = Object.entries(state.tracker)
      .map(([id, meta]) => {
        const b = BENEFITS.find((x) => x.id === id);
        if (!b) return null;
        return { ...b, ...meta, dl: getDeadlineInfo(b.deadline) };
      })
      .filter(Boolean);

    const counts = { all: entries.length, saved: 0, 'in-progress': 0, submitted: 0, approved: 0 };
    let approvedValue = 0;
    let totalTrackedValue = 0;

    entries.forEach((e) => {
      counts[e.status] = (counts[e.status] || 0) + 1;
      totalTrackedValue += e.estimatedSavings;
      if (e.status === 'approved') approvedValue += e.estimatedSavings;
    });

    // Learning Progress & Completed Activities Panel
    const lpPanel = document.getElementById('learning-progress-panel');
    if (lpPanel) {
      const quizTotal = QUIZ.length || 1;
      const quizBest = state.quizBest || 0;
      const quizPct = Math.round((quizBest / quizTotal) * 100);

      const docsTotal = DOCUMENTS.length || 1;
      const docsDone = state.docVault.length;
      const docsPct = Math.round((docsDone / docsTotal) * 100);

      const stepsCompleted = entries.reduce((sum, e) => sum + (Array.isArray(e.stepsDone) ? e.stepsDone.length : 0), 0);
      const stepsTotal = Math.max(1, entries.reduce((sum, e) => sum + e.steps.length, 0));
      const stepsPct = entries.length ? Math.round((stepsCompleted / stepsTotal) * 100) : 0;

      const benefitsPct = entries.length ? Math.round(((counts.approved + counts.submitted) / Math.max(1, entries.length)) * 100) : 0;
      const overallPct = Math.round(quizPct * 0.3 + docsPct * 0.3 + stepsPct * 0.2 + benefitsPct * 0.2);

      const milestones = [
        {
          title: 'Create Student Account',
          sub: state.profile.registered ? 'Account registered & active' : 'Complete registration with your details',
          done: Boolean(state.profile.registered),
          nav: 'register'
        },
        {
          title: 'Complete Eligibility Check',
          sub: state.profile.major ? `Major: ${state.profile.major} · GPA ${state.profile.gpa}` : 'Enter academic & financial details',
          done: Boolean(state.profile.major || state.activities.some((a) => a.title.toLowerCase().includes('eligibility'))),
          nav: 'eligibility'
        },
        {
          title: 'Prepare Core Documents',
          sub: `${docsDone}/${DOCUMENTS.length} documents ready in vault`,
          done: DOCUMENTS.filter((d) => d.required).every((d) => state.docVault.includes(d.id)),
          nav: 'guides'
        },
        {
          title: 'Complete Awareness Quiz',
          sub: quizBest > 0 ? `Best score: ${quizBest}/${QUIZ.length} (${quizPct}%)` : 'Take the 8-question interactive quiz',
          done: quizBest > 0,
          nav: 'activities'
        }
      ];
      const doneMilestones = milestones.filter((m) => m.done).length;

      lpPanel.innerHTML = `
        <div class="lp-head">
          <div>
            <h3>Learning Progress &amp; Completed Activities</h3>
            <p>${doneMilestones} of ${milestones.length} core milestones completed &middot; ${state.activities.length} total activities logged</p>
          </div>
          <div class="lp-pct-badge">${overallPct}%</div>
        </div>

        <div class="overview-meter" aria-hidden="true">
          <div class="overview-meter-fill" style="width: ${overallPct}%"></div>
        </div>

        <div class="lp-bars-grid">
          <div class="lp-bar-card">
            <div class="status-bar-top">
              <span>Awareness Quiz (Best)</span>
              <strong>${quizBest}/${QUIZ.length} (${quizPct}%)</strong>
            </div>
            <div class="status-bar-track" style="margin-top:6px;">
              <div class="status-bar-fill approved" style="width: ${quizPct}%"></div>
            </div>
          </div>
          <div class="lp-bar-card">
            <div class="status-bar-top">
              <span>Document Preparation</span>
              <strong>${docsDone}/${DOCUMENTS.length} (${docsPct}%)</strong>
            </div>
            <div class="status-bar-track" style="margin-top:6px;">
              <div class="status-bar-fill saved" style="width: ${docsPct}%"></div>
            </div>
          </div>
          <div class="lp-bar-card">
            <div class="status-bar-top">
              <span>Application Guidance Steps</span>
              <strong>${stepsCompleted}/${entries.length ? stepsTotal : 0} (${stepsPct}%)</strong>
            </div>
            <div class="status-bar-track" style="margin-top:6px;">
              <div class="status-bar-fill in-progress" style="width: ${stepsPct}%"></div>
            </div>
          </div>
          <div class="lp-bar-card">
            <div class="status-bar-top">
              <span>Submitted / Approved Benefits</span>
              <strong>${counts.approved + counts.submitted}/${entries.length} (${benefitsPct}%)</strong>
            </div>
            <div class="status-bar-track" style="margin-top:6px;">
              <div class="status-bar-fill submitted" style="width: ${benefitsPct}%"></div>
            </div>
          </div>
        </div>

        <h4 class="lp-milestones-title">Completed Activities &amp; Milestones</h4>
        <div class="lp-milestones-grid">
          ${milestones.map((m) => `
            <div class="lp-milestone ${m.done ? 'is-done' : ''}">
              <div class="lp-milestone-info">
                <strong>${esc(m.title)}</strong>
                <span>${esc(m.sub)}</span>
              </div>
              <button type="button" class="pill ${m.done ? 'pill-emerald' : 'pill-amber'}" style="border:0;cursor:pointer;" data-lp-nav="${esc(m.nav)}">${m.done ? 'Done' : 'Start'}</button>
            </div>
          `).join('')}
        </div>
      `;

      lpPanel.querySelectorAll('[data-lp-nav]').forEach((btn) => {
        btn.addEventListener('click', () => switchView(btn.getAttribute('data-lp-nav')));
      });
    }

    document.getElementById('tracker-stats-grid').innerHTML = `
      <div class="stat-tile">
        <div class="stat-tile-label">Tracked Benefits</div>
        <div class="stat-tile-num">${entries.length}</div>
      </div>
      <div class="stat-tile">
        <div class="stat-tile-label">Pipeline Value</div>
        <div class="stat-tile-num">${formatMoney(totalTrackedValue)}</div>
      </div>
      <div class="stat-tile">
        <div class="stat-tile-label">Approved Value</div>
        <div class="stat-tile-num" style="color: var(--emerald)">${formatMoney(approvedValue)}</div>
      </div>
      <div class="stat-tile">
        <div class="stat-tile-label">In Progress</div>
        <div class="stat-tile-num">${counts['in-progress'] || 0}</div>
      </div>
    `;

    document.querySelectorAll('[data-tstatus]').forEach((tab) => {
      tab.classList.toggle('active', tab.getAttribute('data-tstatus') === state.trackerTab);
    });

    const filtered = state.trackerTab === 'all'
      ? entries
      : entries.filter((e) => e.status === state.trackerTab);

    const listEl = document.getElementById('tracker-list');
    const emptyEl = document.getElementById('tracker-empty');

    if (filtered.length === 0) {
      listEl.innerHTML = '';
      emptyEl.hidden = false;
      return;
    }

    emptyEl.hidden = true;
    filtered.sort((a, b) => a.dl.days - b.dl.days);

    listEl.innerHTML = filtered.map((e) => `
      <article class="tracker-row">
        <div class="tracker-row-main">
          <div class="card-icon cat-${esc(e.category)}">${getCategoryIcon(e.category)}</div>
          <div>
            <h4>${esc(e.title)}</h4>
            <p class="tracker-row-meta">${esc(e.provider)} &middot; ${esc(e.valueLabel)} &middot; <span class="${e.dl.urgent ? 'card-deadline urgent' : ''}">${esc(e.dl.text)}</span></p>
            <p class="tracker-row-meta">${e.checks.length}/${e.requirements.length} checklist items ready</p>
          </div>
        </div>
        <div class="tracker-row-controls">
          <select class="status-select" data-track-status="${esc(e.id)}" aria-label="Status for ${esc(e.title)}">
            <option value="saved" ${e.status === 'saved' ? 'selected' : ''}>Saved</option>
            <option value="in-progress" ${e.status === 'in-progress' ? 'selected' : ''}>In Progress</option>
            <option value="submitted" ${e.status === 'submitted' ? 'selected' : ''}>Submitted</option>
            <option value="approved" ${e.status === 'approved' ? 'selected' : ''}>Approved</option>
          </select>
          <button type="button" class="btn btn-secondary btn-sm" data-open-id="${esc(e.id)}">Checklist</button>
          <button type="button" class="icon-btn" data-remove-id="${esc(e.id)}" aria-label="Remove ${esc(e.title)}" title="Remove">&times;</button>
        </div>
      </article>
    `).join('');

    listEl.querySelectorAll('[data-track-status]').forEach((sel) => {
      sel.addEventListener('change', () => {
        const id = sel.getAttribute('data-track-status');
        if (state.tracker[id]) {
          state.tracker[id].status = sel.value;
          saveState();
          renderTracker();
          showToast('Updated application status');
        }
      });
    });

    listEl.querySelectorAll('[data-open-id]').forEach((btn) => {
      btn.addEventListener('click', () => openBenefitDetail(btn.getAttribute('data-open-id')));
    });

    listEl.querySelectorAll('[data-remove-id]').forEach((btn) => {
      btn.addEventListener('click', () => toggleSaveBenefit(btn.getAttribute('data-remove-id')));
    });
  }

  // ---------- Guides & Document Vault ----------
  function renderDocVault() {
    const list = document.getElementById('doc-vault-list');
    const prog = document.getElementById('doc-vault-progress');
    const readyCount = state.docVault.length;
    const totalCount = DOCUMENTS.length || 1;
    const pct = Math.round((readyCount / totalCount) * 100);

    prog.textContent = `${readyCount}/${DOCUMENTS.length} ready`;
    const pctEl = document.getElementById('doc-progress-pct');
    const fillEl = document.getElementById('doc-progress-fill');
    const lblEl = document.getElementById('doc-progress-label');
    if (pctEl) pctEl.textContent = `${pct}%`;
    if (fillEl) fillEl.style.width = `${pct}%`;
    if (lblEl) lblEl.textContent = `${readyCount} of ${DOCUMENTS.length} documents prepared`;

    document.querySelectorAll('[data-dfilter]').forEach((tab) => {
      tab.classList.toggle('active', tab.getAttribute('data-dfilter') === state.docFilter);
    });

    const filtered = DOCUMENTS.filter((doc) => {
      const ready = state.docVault.includes(doc.id);
      if (state.docFilter === 'ready') return ready;
      if (state.docFilter === 'missing') return !ready;
      return true;
    });

    if (filtered.length === 0) {
      list.innerHTML = `<p class="check-sub" style="padding: 12px 4px;">No documents in this filter.</p>`;
      return;
    }

    list.innerHTML = filtered.map((doc) => {
      const checked = state.docVault.includes(doc.id);
      return `
        <label class="check-item ${checked ? 'checked' : ''}">
          <input type="checkbox" data-doc-id="${esc(doc.id)}" ${checked ? 'checked' : ''} />
          <span>
            <span class="doc-card-head">
              <span class="check-title">${esc(doc.title)}</span>
              <span class="doc-req-badge ${doc.required ? 'required' : 'optional'}">${doc.required ? 'Core' : 'Situational'}</span>
              <span class="doc-status-badge ${checked ? 'ready' : 'pending'}">${checked ? 'Ready' : 'To Prepare'}</span>
            </span>
            <span class="check-sub">${esc(doc.sub)}</span>
            <span class="doc-meta-row">
              ${doc.format ? `<span class="doc-tag">${esc(doc.format)}</span>` : ''}
              ${doc.usedFor ? `<span class="doc-tag">Used for: ${esc(doc.usedFor)}</span>` : ''}
            </span>
          </span>
        </label>`;
    }).join('');

    list.querySelectorAll('[data-doc-id]').forEach((input) => {
      input.addEventListener('change', () => {
        const id = input.getAttribute('data-doc-id');
        const doc = DOCUMENTS.find((d) => d.id === id);
        const set = new Set(state.docVault);
        if (input.checked) {
          set.add(id);
          if (doc) logActivity('document', `Document ready: ${doc.title}`, 'Checked off in your Document Vault');
        } else {
          set.delete(id);
        }
        state.docVault = Array.from(set);
        saveState();
        renderDocVault();
        renderHome();
      });
    });
  }

  // ---------- Eligibility Wizard ----------
  function syncWizardFromProfile() {
    const p = state.profile;
    const deg = document.querySelector(`input[name="degree"][value="${p.degree}"]`);
    if (deg) deg.checked = true;
    document.getElementById('wiz-enrollment').value = p.enrollment;
    document.getElementById('wiz-residency').value = p.residency;
    document.getElementById('wiz-campus').value = p.campus || 'off-campus';
    document.getElementById('wiz-gpa').value = String(p.gpa >= 3.7 ? '3.7' : p.gpa >= 3.2 ? '3.3' : '2.8');
    document.getElementById('wiz-major').value = p.major || '';
    document.getElementById('wiz-income').value = p.incomeRange || 'unspecified';
    document.getElementById('wiz-financial-need').checked = Boolean(p.financialNeed);
    document.getElementById('wiz-first-gen').checked = Boolean(p.firstGen);

    document.querySelectorAll('input[name="priorities"]').forEach((cb) => {
      cb.checked = (p.priorities || []).includes(cb.value);
    });
    updateWizardUI();
  }

  function collectWizardIntoProfile() {
    const deg = document.querySelector('input[name="degree"]:checked');
    if (deg) state.profile.degree = deg.value;
    state.profile.enrollment = document.getElementById('wiz-enrollment').value;
    state.profile.residency = document.getElementById('wiz-residency').value;
    state.profile.campus = document.getElementById('wiz-campus').value;
    state.profile.gpa = Number(document.getElementById('wiz-gpa').value);
    state.profile.major = document.getElementById('wiz-major').value.trim();
    state.profile.incomeRange = document.getElementById('wiz-income').value;
    state.profile.financialNeed = document.getElementById('wiz-financial-need').checked || state.profile.incomeRange === 'low';
    state.profile.firstGen = document.getElementById('wiz-first-gen').checked;
    state.profile.priorities = Array.from(document.querySelectorAll('input[name="priorities"]:checked')).map((c) => c.value);
    saveState();
    renderSummary();
    renderBenefitsGrid();
  }

  function updateWizardUI() {
    const step = state.wizardStep;
    document.getElementById('wizard-progress-bar').style.width = `${step * 25}%`;

    document.querySelectorAll('.w-step').forEach((el) => {
      const n = Number(el.getAttribute('data-wstep'));
      el.classList.toggle('active', n === step);
      el.classList.toggle('done', n < step);
    });
    document.querySelectorAll('.wizard-panel').forEach((panel) => {
      panel.classList.toggle('active', Number(panel.getAttribute('data-panel')) === step);
    });

    document.getElementById('wiz-prev-btn').hidden = step === 1;
    document.getElementById('wiz-save-top-btn').hidden = step !== 4;
    document.getElementById('wiz-next-btn').hidden = step === 4;
    document.getElementById('wiz-finish-btn').hidden = step !== 4;

    if (step === 4) {
      renderWizardResults();
      logActivity('profile', 'Completed eligibility check', `${state.profile.degree} · GPA ${state.profile.gpa}${state.profile.major ? ' · ' + state.profile.major : ''}`);
    }
  }

  function renderWizardResults() {
    const allRanked = BENEFITS
      .map((b) => ({ ...b, match: computeMatch(b), dl: getDeadlineInfo(b.deadline) }))
      .sort((a, b) => b.match - a.match || b.estimatedSavings - a.estimatedSavings);
    const matches = allRanked.slice(0, 6);

    const eligibleCount = allRanked.filter((m) => m.match >= 65).length;
    const highCount = allRanked.filter((m) => m.match >= 80).length;
    const needCount = allRanked.filter((m) => m.needBased && m.match >= 65).length;
    const total = allRanked.filter((m) => m.match >= 80).reduce((s, m) => s + m.estimatedSavings, 0);

    document.getElementById('wizard-results-value').textContent = formatMoney(total);
    document.getElementById('wizard-results-summary').textContent =
      `We found ${highCount} high-match opportunities tailored to your entered student details.`;

    const metricsEl = document.getElementById('wizard-summary-metrics');
    if (metricsEl) {
      metricsEl.innerHTML = `
        <div class="wiz-metric-box"><strong>${eligibleCount}</strong><span>Eligible Benefits</span></div>
        <div class="wiz-metric-box"><strong>${highCount}</strong><span>High Matches (80%+)</span></div>
        <div class="wiz-metric-box"><strong>${needCount}</strong><span>Need-Based Matched</span></div>
      `;
    }

    const container = document.getElementById('wizard-results-list');
    container.innerHTML = matches.map((b) => {
      const reasons = getEligibilityReasons(b);
      const isSaved = Boolean(state.tracker[b.id]);
      const statusLabel = b.match >= 85 ? 'Strong Match' : b.match >= 70 ? 'Suitable' : 'Check Criteria';
      return `
      <div class="wiz-result-row wiz-result-detailed">
        <div class="wiz-result-info">
          <div class="wiz-result-title-row">
            <strong>${esc(b.title)}</strong>
            <span class="pill ${b.match >= 70 ? 'pill-emerald' : 'pill-amber'}">${statusLabel}</span>
          </div>
          <span>${esc(b.provider)} &middot; <strong>${esc(b.valueLabel)}</strong> &middot; ${esc(b.dl.text)}</span>
          ${reasons.length ? `<div class="wiz-reasons">${reasons.map((r) => `<span class="mini-tag">${esc(r)}</span>`).join('')}</div>` : ''}
        </div>
        <div class="wiz-result-actions">
          <span class="match-chip ${getMatchClass(b.match)}">${b.match}% Match</span>
          <button type="button" class="btn ${isSaved ? 'btn-secondary' : 'btn-primary'} btn-sm" data-wiz-save="${esc(b.id)}">${isSaved ? 'Saved' : 'Save'}</button>
          <button type="button" class="btn btn-secondary btn-sm" data-wiz-open="${esc(b.id)}">Details</button>
        </div>
      </div>`;
    }).join('');

    container.querySelectorAll('[data-wiz-open]').forEach((btn) => {
      btn.addEventListener('click', () => openBenefitDetail(btn.getAttribute('data-wiz-open')));
    });

    container.querySelectorAll('[data-wiz-save]').forEach((btn) => {
      btn.addEventListener('click', () => {
        toggleSaveBenefit(btn.getAttribute('data-wiz-save'));
        renderWizardResults();
      });
    });
  }

  // ---------- Profile Modal ----------
  function openProfileModal() {
    const p = state.profile;
    document.getElementById('prof-name').value = p.name;
    document.getElementById('prof-university').value = p.university;
    document.getElementById('prof-email').value = p.email || '';
    document.getElementById('prof-degree').value = p.degree;
    document.getElementById('prof-enrollment').value = p.enrollment;
    document.getElementById('prof-residency').value = p.residency;
    document.getElementById('profile-overlay').hidden = false;
    document.body.style.overflow = 'hidden';
  }

  function closeProfileModal() {
    document.getElementById('profile-overlay').hidden = true;
    document.body.style.overflow = '';
  }

  // ---------- Eduvia Smart Assistant ----------
  let chatInitialized = false;

  function openAssistant() {
    if (!chatInitialized) {
      appendChat('bot', `Hi ${esc(state.profile.name.split(/\s+/)[0] || 'there')}! I can recommend scholarships, software discounts, upcoming deadlines, or international-eligible student aid. What are you looking for?`);
      chatInitialized = true;
    }
    document.getElementById('assistant-overlay').hidden = false;
    document.body.style.overflow = 'hidden';
    document.getElementById('chat-input').focus();
  }

  function closeAssistant() {
    document.getElementById('assistant-overlay').hidden = true;
    document.body.style.overflow = '';
  }

  function appendChat(role, html) {
    const box = document.getElementById('chat-messages');
    const div = document.createElement('div');
    div.className = `chat-bubble ${role}`;
    div.innerHTML = html;
    box.appendChild(div);
    box.scrollTop = box.scrollHeight;
  }

  function answerAssistant(prompt) {
    const q = prompt.toLowerCase();
    const ranked = BENEFITS.map((b) => ({ ...b, match: computeMatch(b), dl: getDeadlineInfo(b.deadline) }));

    let picks = [];
    let intro = '';

    if (q.includes('scholar') || q.includes('grant') || q.includes('money') || q.includes('aid')) {
      intro = 'Here are your strongest scholarship and grant matches:';
      picks = ranked.filter((b) => b.category === 'scholarships').sort((a, b) => b.match - a.match).slice(0, 3);
    } else if (q.includes('tech') || q.includes('soft') || q.includes('laptop') || q.includes('cloud') || q.includes('free')) {
      intro = 'Top tech and software perks you can claim quickly:';
      picks = ranked.filter((b) => b.category === 'tech').sort((a, b) => b.match - a.match).slice(0, 3);
    } else if (q.includes('deadline') || q.includes('soon') || q.includes('due') || q.includes('urgent')) {
      intro = 'These benefits have the soonest upcoming deadlines:';
      picks = ranked.filter((b) => b.dl.days < 900).sort((a, b) => a.dl.days - b.dl.days).slice(0, 3);
    } else if (q.includes('internat') || q.includes('visa') || q.includes('f-1') || q.includes('j-1')) {
      intro = 'Benefits explicitly open to international students:';
      picks = ranked.filter((b) => b.internationalEligible).sort((a, b) => b.estimatedSavings - a.estimatedSavings).slice(0, 3);
    } else if (q.includes('transit') || q.includes('bus') || q.includes('rail') || q.includes('commut') || q.includes('bike')) {
      intro = 'Transit and commuting discounts available right now:';
      picks = ranked.filter((b) => b.category === 'transit');
    } else if (q.includes('food') || q.includes('meal') || q.includes('rent') || q.includes('housing')) {
      intro = 'Food and housing support programs you can check:';
      picks = ranked.filter((b) => b.category === 'housing');
    } else if (q.includes('health') || q.includes('therapy') || q.includes('dental') || q.includes('mental')) {
      intro = 'Health and wellness benefits available to students:';
      picks = ranked.filter((b) => b.category === 'health');
    } else if (q.includes('document') || q.includes('paper') || q.includes('verify')) {
      return `Most applications only need your <strong>.edu email</strong>, <strong>student ID card</strong>, and an <strong>enrollment verification letter</strong>. Open the <em>Documents</em> tab to check off your Document Checklist!`;
    } else {
      intro = 'Based on your current profile, these are your top 3 overall matches:';
      picks = ranked.sort((a, b) => b.match - a.match || b.estimatedSavings - a.estimatedSavings).slice(0, 3);
    }

    const itemsHtml = picks.map((b) => `<li><strong>${esc(b.title)}</strong> — ${esc(b.valueLabel)} (${b.match}% match, ${esc(b.dl.text)})</li>`).join('');
    return `${intro}<ul>${itemsHtml}</ul>`;
  }

  // ---------- Wire Events ----------
  function bindEvents() {
    document.querySelectorAll('[data-nav]').forEach((el) => {
      el.addEventListener('click', (e) => {
        const target = el.getAttribute('data-nav');
        if (!target) return;
        if (el.tagName === 'A') e.preventDefault();
        switchView(target);
      });
    });

    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const mobileMenuPanel = document.getElementById('mobile-menu-panel');
    if (mobileMenuBtn && mobileMenuPanel) {
      mobileMenuBtn.addEventListener('click', () => {
        const willOpen = mobileMenuPanel.hidden;
        mobileMenuPanel.hidden = !willOpen;
        mobileMenuBtn.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
      });
    }

    window.addEventListener('hashchange', () => {
      const hashView = window.location.hash.replace('#', '');
      if (hashView && document.getElementById(`view-${hashView}`)) {
        switchView(hashView, true);
      }
    });

    document.getElementById('theme-toggle').addEventListener('click', () => {
      applyTheme(state.theme === 'dark' ? 'light' : 'dark');
    });

    const searchInput = document.getElementById('search-input');
    searchInput.value = state.filters.search;
    searchInput.addEventListener('input', () => {
      state.filters.search = searchInput.value;
      renderBenefitsGrid();
      saveState();
    });

    document.getElementById('search-clear').addEventListener('click', () => {
      state.filters.search = '';
      searchInput.value = '';
      searchInput.focus();
      renderBenefitsGrid();
      saveState();
    });

    const sortSelect = document.getElementById('sort-select');
    sortSelect.value = state.filters.sort;
    sortSelect.addEventListener('change', () => {
      state.filters.sort = sortSelect.value;
      renderBenefitsGrid();
      saveState();
    });

    document.querySelectorAll('.filter-pill').forEach((pill) => {
      pill.addEventListener('click', () => {
        const key = pill.getAttribute('data-quick');
        const set = new Set(state.filters.quick);
        if (set.has(key)) set.delete(key);
        else set.add(key);
        state.filters.quick = Array.from(set);
        renderBenefitsGrid();
        saveState();
      });
    });

    document.getElementById('reset-filters-btn').addEventListener('click', resetAllFilters);
    document.getElementById('empty-reset-btn').addEventListener('click', resetAllFilters);
    const activeCatReset = document.getElementById('active-cat-reset');
    if (activeCatReset) {
      activeCatReset.addEventListener('click', () => {
        state.filters.category = 'all';
        renderCategoryChips();
        renderBenefitsGrid();
        saveState();
      });
    }

    // Drawer
    document.getElementById('drawer-close').addEventListener('click', closeDetailDrawer);
    document.getElementById('detail-overlay').addEventListener('click', (e) => {
      if (e.target.id === 'detail-overlay') closeDetailDrawer();
    });
    document.getElementById('drawer-save-btn').addEventListener('click', () => {
      if (activeBenefitId) toggleSaveBenefit(activeBenefitId);
    });

    // Tracker tabs
    document.querySelectorAll('[data-tstatus]').forEach((tab) => {
      tab.addEventListener('click', () => {
        state.trackerTab = tab.getAttribute('data-tstatus');
        renderTracker();
        saveState();
      });
    });

    // Activity filter tabs
    document.querySelectorAll('[data-afilter]').forEach((tab) => {
      tab.addEventListener('click', () => {
        state.activityFilter = tab.getAttribute('data-afilter');
        renderActivities();
        saveState();
      });
    });

    // Document filter tabs & bulk checklist actions
    document.querySelectorAll('[data-dfilter]').forEach((tab) => {
      tab.addEventListener('click', () => {
        state.docFilter = tab.getAttribute('data-dfilter');
        renderDocVault();
        saveState();
      });
    });

    const markCoreBtn = document.getElementById('doc-mark-core-btn');
    if (markCoreBtn) {
      markCoreBtn.addEventListener('click', () => {
        const set = new Set(state.docVault);
        DOCUMENTS.filter((d) => d.required).forEach((d) => set.add(d.id));
        state.docVault = Array.from(set);
        logActivity('document', 'Marked core documents ready', 'All core verification documents checked off');
        saveState();
        renderDocVault();
        renderHome();
        showToast('All core documents marked ready');
      });
    }

    const resetDocBtn = document.getElementById('doc-reset-btn');
    if (resetDocBtn) {
      resetDocBtn.addEventListener('click', () => {
        state.docVault = [];
        saveState();
        renderDocVault();
        renderHome();
        showToast('Document checklist reset');
      });
    }

    // Wizard
    document.getElementById('wiz-next-btn').addEventListener('click', () => {
      collectWizardIntoProfile();
      if (state.wizardStep < 4) {
        state.wizardStep += 1;
        updateWizardUI();
      }
    });
    document.getElementById('wiz-prev-btn').addEventListener('click', () => {
      if (state.wizardStep > 1) {
        state.wizardStep -= 1;
        updateWizardUI();
      }
    });
    document.getElementById('wiz-save-top-btn').addEventListener('click', () => {
      const top = BENEFITS
        .map((b) => ({ ...b, match: computeMatch(b) }))
        .filter((b) => b.match >= 80 && !state.tracker[b.id])
        .sort((a, b) => b.match - a.match)
        .slice(0, 3);
      if (top.length === 0) {
        showToast('Your top matches are already saved in Progress');
        return;
      }
      top.forEach((b) => {
        state.tracker[b.id] = { status: 'saved', checks: [] };
      });
      logActivity('benefit', `Saved ${top.length} eligible matches`, 'Added from your Eligibility Check results');
      saveState();
      renderSummary();
      renderHome();
      renderBenefitsGrid();
      showToast(`Saved ${top.length} top matches to Progress`);
    });

    document.getElementById('wiz-finish-btn').addEventListener('click', () => {
      state.wizardStep = 1;
      state.filters.sort = 'match';
      document.getElementById('sort-select').value = 'match';
      switchView('discover');
      renderBenefitsGrid();
      showToast('Matches updated with your profile');
    });

    // Profile modal
    ['open-profile-btn', 'edit-profile-inline'].forEach((id) => {
      document.getElementById(id).addEventListener('click', openProfileModal);
    });
    ['profile-close', 'profile-cancel'].forEach((id) => {
      document.getElementById(id).addEventListener('click', closeProfileModal);
    });
    document.getElementById('profile-overlay').addEventListener('click', (e) => {
      if (e.target.id === 'profile-overlay') closeProfileModal();
    });
    document.getElementById('profile-form').addEventListener('submit', (e) => {
      e.preventDefault();
      state.profile.name = document.getElementById('prof-name').value.trim() || 'Student';
      state.profile.university = document.getElementById('prof-university').value.trim() || 'University';
      state.profile.email = document.getElementById('prof-email').value.trim();
      state.profile.degree = document.getElementById('prof-degree').value;
      state.profile.enrollment = document.getElementById('prof-enrollment').value;
      state.profile.residency = document.getElementById('prof-residency').value;
      logActivity('profile', 'Updated student profile', `${state.profile.degree} · ${state.profile.enrollment}`);
      saveState();
      renderSummary();
      renderHome();
      renderBenefitsGrid();
      closeProfileModal();
      showToast('Profile saved & match scores updated');
    });
    document.getElementById('reset-demo-btn').addEventListener('click', () => {
      localStorage.removeItem(STORAGE_KEY);
      if (window.EduviaDB) window.EduviaDB.clearAll();
      state = deepClone(DEFAULT_STATE);
      applyTheme(state.theme);
      renderSummary();
      renderCategoryChips();
      renderBenefitsGrid();
      renderTracker();
      renderDocVault();
      closeProfileModal();
      showToast('Demo data restored');
    });

    // Assistant drawer
    ['open-assistant-header', 'hero-assistant-btn'].forEach((id) => {
      document.getElementById(id).addEventListener('click', openAssistant);
    });
    document.getElementById('assistant-close').addEventListener('click', closeAssistant);
    document.getElementById('assistant-overlay').addEventListener('click', (e) => {
      if (e.target.id === 'assistant-overlay') closeAssistant();
    });
    document.getElementById('chat-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const input = document.getElementById('chat-input');
      const text = input.value.trim();
      if (!text) return;
      input.value = '';
      appendChat('user', esc(text));
      setTimeout(() => appendChat('bot', answerAssistant(text)), 180);
    });
    document.querySelectorAll('#chat-suggestions .chip-sm').forEach((chip) => {
      chip.addEventListener('click', () => {
        const prompt = chip.getAttribute('data-prompt');
        appendChat('user', esc(prompt));
        setTimeout(() => appendChat('bot', answerAssistant(prompt)), 180);
      });
    });

    document.getElementById('dash-reset-updates').addEventListener('click', () => {
      state.dismissedUpdates = [];
      saveState();
      renderDashboard();
      showToast('All updates restored');
    });

    const dashViewSaved = document.getElementById('dash-view-saved-btn');
    if (dashViewSaved) {
      dashViewSaved.addEventListener('click', () => switchView('saved'));
    }

    document.querySelectorAll('[data-sfilter]').forEach((tab) => {
      tab.addEventListener('click', () => {
        state.savedFilter = tab.getAttribute('data-sfilter');
        renderSavedItems();
        saveState();
      });
    });

    const savedClearBtn = document.getElementById('saved-clear-all-btn');
    if (savedClearBtn) {
      savedClearBtn.addEventListener('click', () => {
        state.tracker = {};
        state.bookmarkedUpdates = [];
        saveState();
        renderSummary();
        renderHome();
        renderBenefitsGrid();
        renderSavedItems();
        showToast('Cleared all saved items');
      });
    }

    function runKeywordSearch(term) {
      state.filters.category = 'all';
      state.filters.search = term;
      searchInput.value = term;
      renderCategoryChips();
      renderBenefitsGrid();
      saveState();
      if (state.activeView !== 'discover') switchView('discover');
    }

    const homeSearchForm = document.getElementById('home-search-form');
    if (homeSearchForm) {
      homeSearchForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const term = document.getElementById('home-search-input').value.trim();
        runKeywordSearch(term);
        searchInput.focus();
      });
    }

    document.querySelectorAll('[data-keyword]').forEach((chip) => {
      chip.addEventListener('click', () => {
        runKeywordSearch(chip.getAttribute('data-keyword'));
      });
    });

    // Global Escape & quick search '/' shortcut
    document.addEventListener('keydown', (e) => {
      if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) {
        e.preventDefault();
        if (state.activeView !== 'discover') switchView('discover');
        searchInput.focus();
      }
      if (e.key === 'Escape') {
        closeDetailDrawer();
        closeProfileModal();
        closeAssistant();
        closeNotifications();
        closeMobileMenu();
      }
    });
  }

  // ---------- Splash Screen ----------
  let splashTimer = null;

  function initSplashScreen() {
    const splash = document.getElementById('splash-screen');
    if (!splash) return;

    const startBtn = document.getElementById('splash-start-btn');
    const bar = document.getElementById('splash-loader-bar');
    const hint = document.getElementById('splash-hint');

    document.body.classList.add('splash-active');

    const dismiss = () => {
      if (splash.classList.contains('is-leaving')) return;
      if (splashTimer) {
        clearTimeout(splashTimer);
        splashTimer = null;
      }
      splash.classList.add('is-leaving');
      document.body.classList.remove('splash-active');
      setTimeout(() => {
        splash.hidden = true;
      }, 440);
    };

    if (bar) {
      requestAnimationFrame(() => {
        bar.style.width = '100%';
      });
    }

    splashTimer = setTimeout(() => {
      if (hint) hint.textContent = 'Ready to explore!';
      dismiss();
    }, 3400);

    if (startBtn) {
      startBtn.addEventListener('click', dismiss);
    }

    const onEsc = (e) => {
      if (e.key === 'Escape' && !splash.hidden) {
        dismiss();
        document.removeEventListener('keydown', onEsc);
      }
    };
    document.addEventListener('keydown', onEsc);
  }

  // ---------- Auth & Crypto Utilities ----------
  function bytesToHex(bytes) {
    return Array.from(bytes).map((b) => b.toString(16).padStart(2, '0')).join('');
  }

  function hexToBytes(hex) {
    const out = new Uint8Array(hex.length / 2);
    for (let i = 0; i < out.length; i++) {
      out[i] = parseInt(hex.substr(i * 2, 2), 16);
    }
    return out;
  }

  function randomHex(byteLen) {
    const buf = new Uint8Array(byteLen);
    crypto.getRandomValues(buf);
    return bytesToHex(buf);
  }

  function timingSafeEqual(a, b) {
    if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
    let diff = 0;
    for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
    return diff === 0;
  }

  async function derivePasswordHash(password, saltHex) {
    if (!window.crypto || !window.crypto.subtle) {
      throw new Error('Secure Web Crypto API is unavailable in this browser context.');
    }
    const enc = new TextEncoder();
    const keyMaterial = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']);
    const bits = await crypto.subtle.deriveBits(
      { name: 'PBKDF2', salt: hexToBytes(saltHex), iterations: 100000, hash: 'SHA-256' },
      keyMaterial,
      256
    );
    return bytesToHex(new Uint8Array(bits));
  }

  function loadAccounts() {
    try {
      return JSON.parse(localStorage.getItem(ACCOUNTS_KEY) || '{}');
    } catch {
      return {};
    }
  }

  function saveAccounts(accounts) {
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
    if (window.EduviaDB) {
      Object.values(accounts).forEach((acc) => window.EduviaDB.saveAccount(acc));
    }
  }

  function getActiveSession() {
    try {
      const raw = sessionStorage.getItem(SESSION_KEY) || localStorage.getItem(SESSION_KEY);
      if (!raw) return null;
      const sess = JSON.parse(raw);
      if (!sess || !sess.token || !sess.email || Date.now() > sess.expiresAt) {
        sessionStorage.removeItem(SESSION_KEY);
        localStorage.removeItem(SESSION_KEY);
        return null;
      }
      return sess;
    } catch {
      return null;
    }
  }

  function createSession(email, remember) {
    const ttl = remember ? 24 * 60 * 60 * 1000 : 2 * 60 * 60 * 1000;
    const sess = {
      token: randomHex(32),
      email: email.toLowerCase(),
      expiresAt: Date.now() + ttl
    };
    sessionStorage.removeItem(SESSION_KEY);
    localStorage.removeItem(SESSION_KEY);
    if (remember) localStorage.setItem(SESSION_KEY, JSON.stringify(sess));
    else sessionStorage.setItem(SESSION_KEY, JSON.stringify(sess));
    updateAuthHeader();
    return sess;
  }

  function clearSession() {
    sessionStorage.removeItem(SESSION_KEY);
    localStorage.removeItem(SESSION_KEY);
    updateAuthHeader();
  }

  function updateAuthHeader() {
    const session = getActiveSession();
    const loginBtn = document.getElementById('header-login-btn');
    const regBtn = document.getElementById('header-register-btn');
    const logoutBtn = document.getElementById('header-logout-btn');
    const mobLogin = document.getElementById('mob-login-btn');
    const mobReg = document.getElementById('mob-register-btn');
    const mobLogout = document.getElementById('mob-logout-btn');
    if (loginBtn) loginBtn.hidden = Boolean(session);
    if (regBtn) regBtn.hidden = Boolean(session);
    if (logoutBtn) logoutBtn.hidden = !session;
    if (mobLogin) mobLogin.hidden = Boolean(session);
    if (mobReg) mobReg.hidden = Boolean(session);
    if (mobLogout) mobLogout.hidden = !session;
  }

  function getLockState() {
    try {
      return JSON.parse(localStorage.getItem(LOCKOUT_KEY) || '{"fails":0,"until":0}');
    } catch {
      return { fails: 0, until: 0 };
    }
  }

  function saveLockState(lock) {
    localStorage.setItem(LOCKOUT_KEY, JSON.stringify(lock));
  }

  function clearLoginAlert() {
    const alert = document.getElementById('login-alert');
    if (alert) {
      alert.hidden = true;
      alert.textContent = '';
    }
  }

  function showLoginAlert(msg) {
    const alert = document.getElementById('login-alert');
    if (alert) {
      alert.textContent = msg;
      alert.hidden = false;
    }
  }

  function logoutUser() {
    const prevEmail = getActiveSession()?.email || state.profile.email;
    clearSession();
    logActivity('profile', 'Signed out of student account', prevEmail || 'Session ended securely');
    renderHome();
    renderActivities();
    switchView('login');
    showToast('You have been signed out');
  }

  function bindAuth() {
    const logoutBtn = document.getElementById('header-logout-btn');
    if (logoutBtn) logoutBtn.addEventListener('click', logoutUser);
    const mobLogoutBtn = document.getElementById('mob-logout-btn');
    if (mobLogoutBtn) mobLogoutBtn.addEventListener('click', logoutUser);

    const homeAuthBtn = document.getElementById('home-auth-action');
    if (homeAuthBtn) {
      homeAuthBtn.addEventListener('click', (e) => {
        if (getActiveSession()) {
          e.stopPropagation();
          logoutUser();
        }
      });
    }

    const form = document.getElementById('login-form');
    if (!form) return;

    const pwInput = document.getElementById('login-password');
    const pwToggle = document.getElementById('login-pw-toggle');
    pwToggle.addEventListener('click', () => {
      const show = pwInput.type === 'password';
      pwInput.type = show ? 'text' : 'password';
      pwToggle.textContent = show ? 'Hide' : 'Show';
      pwToggle.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
    });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      clearLoginAlert();

      const lock = getLockState();
      if (lock.until && Date.now() < lock.until) {
        const secs = Math.ceil((lock.until - Date.now()) / 1000);
        showLoginAlert(`Too many failed attempts. Please wait ${secs}s before trying again.`);
        return;
      }

      const email = document.getElementById('login-email').value.trim().toLowerCase();
      const pw = pwInput.value;
      const remember = document.getElementById('login-remember').checked;

      const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
      setFieldError('login-email', emailOk ? '' : 'Please enter a valid email address.');
      setFieldError('login-password', pw ? '' : 'Please enter your password.');
      if (!emailOk || !pw) return;

      const accounts = loadAccounts();
      const account = accounts[email];

      const submitBtn = document.getElementById('login-submit-btn');
      submitBtn.disabled = true;
      submitBtn.textContent = 'Verifying…';

      try {
        let ok = false;
        if (account && account.saltHex && account.hashHex) {
          const derived = await derivePasswordHash(pw, account.saltHex);
          ok = timingSafeEqual(derived, account.hashHex);
        } else {
          // Perform dummy hash to reduce timing variance on unknown emails
          await derivePasswordHash(pw, '00112233445566778899aabbccddeeff');
        }

        if (!ok) {
          const fails = (lock.until && Date.now() >= lock.until ? 0 : lock.fails) + 1;
          const nextLock = fails >= MAX_LOGIN_ATTEMPTS
            ? { fails: 0, until: Date.now() + LOCKOUT_MS }
            : { fails, until: 0 };
          saveLockState(nextLock);
          showLoginAlert(
            nextLock.until
              ? 'Too many failed attempts. Sign-in is paused for 30 seconds.'
              : `Invalid email or password. (${MAX_LOGIN_ATTEMPTS - fails} attempt${MAX_LOGIN_ATTEMPTS - fails === 1 ? '' : 's'} remaining)`
          );
          return;
        }

        saveLockState({ fails: 0, until: 0 });
        createSession(email, remember);
        if (account.profile) {
          state.profile = { ...state.profile, ...account.profile };
          saveState();
        }
        logActivity('profile', 'Signed in to student account', `${email}`);
        form.reset();
        renderSummary();
        renderHome();
        renderBenefitsGrid();
        renderActivities();
        switchView('home');
        showToast(`Welcome back, ${state.profile.name.split(/\s+/)[0]}!`);
      } catch (err) {
        showLoginAlert(err.message || 'Unable to verify credentials.');
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Sign In';
      }
    });
  }

  // ---------- Student Registration ----------
  function evaluatePassword(pw) {
    let score = 0;
    if (pw.length >= 8) score += 1;
    if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score += 1;
    if (/\d/.test(pw)) score += 1;
    if (/[^A-Za-z0-9]/.test(pw)) score += 1;
    return score;
  }

  function updateStrengthMeter() {
    const pw = document.getElementById('reg-password').value;
    const fill = document.getElementById('reg-strength-fill');
    const label = document.getElementById('reg-strength-label');
    if (!pw) {
      fill.style.width = '0%';
      label.textContent = 'Min 8 characters';
      return;
    }
    const score = evaluatePassword(pw);
    const meta = [
      { w: '22%', c: '#e11d48', t: 'Weak' },
      { w: '45%', c: '#d97706', t: 'Fair' },
      { w: '72%', c: '#0284c7', t: 'Good' },
      { w: '100%', c: '#059669', t: 'Strong' }
    ][Math.max(0, score - 1)];
    fill.style.width = meta.w;
    fill.style.background = meta.c;
    label.textContent = meta.t;
  }

  function setFieldError(id, msg) {
    const err = document.getElementById('err-' + id);
    const input = document.getElementById(id);
    if (err) err.textContent = msg;
    if (input) input.classList.toggle('invalid', Boolean(msg));
  }

  function resetRegisterView() {
    const form = document.getElementById('register-form');
    const success = document.getElementById('register-success');
    if (form && success) {
      form.hidden = false;
      success.hidden = true;
    }
  }

  function bindRegistration() {
    const form = document.getElementById('register-form');
    if (!form) return;

    const pwInput = document.getElementById('reg-password');
    const pwToggle = document.getElementById('reg-pw-toggle');

    pwInput.addEventListener('input', updateStrengthMeter);
    pwToggle.addEventListener('click', () => {
      const show = pwInput.type === 'password';
      pwInput.type = show ? 'text' : 'password';
      pwToggle.textContent = show ? 'Hide' : 'Show';
      pwToggle.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
    });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = document.getElementById('reg-name').value.trim();
      const email = document.getElementById('reg-email').value.trim();
      const pw = pwInput.value;
      const confirm = document.getElementById('reg-confirm').value;
      const university = document.getElementById('reg-university').value.trim();
      const studentId = document.getElementById('reg-student-id').value.trim();
      const degree = document.getElementById('reg-degree').value;
      const enrollment = document.getElementById('reg-enrollment').value;
      const residency = document.getElementById('reg-residency').value;
      const phone = document.getElementById('reg-phone').value.trim();
      const terms = document.getElementById('reg-terms').checked;

      let valid = true;
      const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

      setFieldError('reg-name', name.length >= 2 ? '' : 'Please enter your full name.');
      if (name.length < 2) valid = false;

      setFieldError('reg-email', emailOk ? '' : 'Please enter a valid email address.');
      if (!emailOk) valid = false;

      setFieldError('reg-password', pw.length >= 8 ? '' : 'Password must be at least 8 characters.');
      if (pw.length < 8) valid = false;

      setFieldError('reg-confirm', confirm === pw && confirm.length > 0 ? '' : 'Passwords do not match.');
      if (confirm !== pw || confirm.length === 0) valid = false;

      setFieldError('reg-university', university.length >= 2 ? '' : 'Please enter your university or college.');
      if (university.length < 2) valid = false;

      setFieldError('reg-terms', terms ? '' : 'Please accept the terms to continue.');
      if (!terms) valid = false;

      if (!valid) return;

      // Save salted PBKDF2-SHA256 hash (never persist plaintext password)
      const normEmail = email.toLowerCase();
      try {
        const saltHex = randomHex(16);
        const hashHex = await derivePasswordHash(pw, saltHex);
        const accounts = loadAccounts();
        const profileData = {
          name,
          email: normEmail,
          university,
          studentId,
          degree,
          enrollment,
          residency,
          phone,
          registered: true,
          registeredAt: new Date().toISOString()
        };
        accounts[normEmail] = { email: normEmail, saltHex, hashHex, profile: profileData };
        saveAccounts(accounts);

        state.profile = { ...state.profile, ...profileData };
        createSession(normEmail, false);
      } catch (err) {
        setFieldError('reg-password', err.message || 'Unable to secure password.');
        return;
      }

      logActivity('profile', `Registered student account: ${name}`, `${university} · ${normEmail}`);
      saveState();
      renderSummary();
      renderHome();
      renderBenefitsGrid();
      renderActivities();

      form.reset();
      updateStrengthMeter();
      form.hidden = true;
      document.getElementById('register-success-msg').textContent =
        `Welcome to Eduvia, ${name.split(/\s+/)[0]}! You are now signed in and your benefit matches are updated.`;
      document.getElementById('register-success').hidden = false;
      showToast('Account created & signed in');
    });
  }

  function populateGuidePicker() {
    const sel = document.getElementById('guide-benefit-select');
    const btn = document.getElementById('guide-open-btn');
    if (!sel || !btn) return;
    sel.innerHTML = BENEFITS.map((b) => `<option value="${esc(b.id)}">${esc(b.title)}</option>`).join('');
    btn.addEventListener('click', () => {
      if (sel.value) openBenefitDetail(sel.value);
    });
  }

  // ---------- Interactive Awareness Quiz ----------
  let quizIndex = 0;
  let quizScore = 0;
  let quizAnswered = false;
  let quizHistory = [];

  function renderQuiz() {
    const body = document.getElementById('quiz-body');
    const fill = document.getElementById('quiz-progress-fill');
    const bestEl = document.getElementById('quiz-best-score');
    if (!body || !QUIZ.length) return;

    if (bestEl) bestEl.textContent = `${state.quizBest || 0}/${QUIZ.length}`;

    if (quizIndex >= QUIZ.length) {
      if (fill) fill.style.width = '100%';
      const pct = Math.round((quizScore / QUIZ.length) * 100);
      const wrongCount = QUIZ.length - quizScore;
      const badge = pct === 100
        ? 'Eduvia Champion'
        : pct >= 70
          ? 'Smart Scholar'
          : 'Benefits Explorer';
      const feedbackMsg = pct === 100
        ? 'Outstanding! You have complete awareness of student benefits, eligibility rules, and preparation steps.'
        : pct >= 70
          ? 'Great job! You understand most student benefit essentials. Review the explanations below to lock in the rest.'
          : 'Good start! Read through the correct answers and feedback below to discover benefits you may be missing.';

      const reviewHtml = quizHistory.map((h, i) => `
        <div class="quiz-review-item ${h.isRight ? 'is-correct' : 'is-wrong'}">
          <div class="quiz-review-head">
            <span class="quiz-review-qnum">Question ${i + 1}</span>
            <span class="pill ${h.isRight ? 'pill-emerald' : 'pill-rose'}">${h.isRight ? 'Correct' : 'Incorrect'}</span>
          </div>
          <p class="quiz-review-q">${esc(h.q)}</p>
          <p class="quiz-review-ans">
            <strong>Your answer:</strong> ${String.fromCharCode(65 + h.chosen)}. ${esc(h.chosenText)}
          </p>
          ${!h.isRight ? `<p class="quiz-review-correct"><strong>Correct answer:</strong> ${String.fromCharCode(65 + h.answer)}. ${esc(h.correctText)}</p>` : ''}
          <p class="quiz-review-fact"><strong>Feedback:</strong> ${esc(h.fact)}</p>
        </div>
      `).join('');

      body.innerHTML = `
        <div class="quiz-summary">
          <span class="pill pill-emerald" style="margin-bottom:10px;">${badge}</span>
          <h4>Activity Results: ${quizScore} out of ${QUIZ.length} (${pct}%)</h4>
          <p>${feedbackMsg}</p>

          <div class="quiz-results-metrics">
            <div class="quiz-metric-tile">
              <strong>${quizScore}/${QUIZ.length}</strong>
              <span>Total Score</span>
            </div>
            <div class="quiz-metric-tile is-good">
              <strong>${quizScore}</strong>
              <span>Correct</span>
            </div>
            <div class="quiz-metric-tile is-miss">
              <strong>${wrongCount}</strong>
              <span>Incorrect</span>
            </div>
          </div>

          <div class="register-success-actions">
            <button type="button" class="btn btn-secondary" id="quiz-retake-btn">Retake Quiz</button>
            <button type="button" class="btn btn-primary" data-quiz-explore="discover">Explore Benefits</button>
          </div>
        </div>

        <div class="quiz-review-wrap">
          <h5 class="quiz-review-title">Answer Review &amp; Feedback</h5>
          <div class="quiz-review-list">
            ${reviewHtml}
          </div>
        </div>
      `;
      document.getElementById('quiz-retake-btn').addEventListener('click', () => {
        quizIndex = 0;
        quizScore = 0;
        quizAnswered = false;
        quizHistory = [];
        renderQuiz();
      });
      body.querySelector('[data-quiz-explore]').addEventListener('click', () => switchView('discover'));
      return;
    }

    const item = QUIZ[quizIndex];
    if (fill) fill.style.width = `${Math.round((quizIndex / QUIZ.length) * 100)}%`;

    body.innerHTML = `
      <div class="quiz-q-meta">Question ${quizIndex + 1} of ${QUIZ.length} &middot; Score: ${quizScore}</div>
      <p class="quiz-question">${esc(item.q)}</p>
      <div class="quiz-options">
        ${item.options.map((opt, idx) => `<button type="button" class="quiz-opt" data-qopt="${idx}"><span class="quiz-opt-letter" aria-hidden="true">${String.fromCharCode(65 + idx)}</span><span>${esc(opt)}</span></button>`).join('')}
      </div>
      <div id="quiz-feedback-wrap"></div>
      <div class="quiz-actions" id="quiz-next-wrap" hidden>
        <button type="button" class="btn btn-primary btn-sm" id="quiz-next-btn">${quizIndex + 1 === QUIZ.length ? 'See Results' : 'Next Question &rarr;'}</button>
      </div>
    `;

    body.querySelectorAll('[data-qopt]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (quizAnswered) return;
        quizAnswered = true;
        const chosen = Number(btn.getAttribute('data-qopt'));
        const isRight = chosen === item.answer;
        if (isRight) quizScore += 1;

        quizHistory.push({
          q: item.q,
          chosen,
          chosenText: item.options[chosen],
          answer: item.answer,
          correctText: item.options[item.answer],
          isRight,
          fact: item.fact
        });

        body.querySelectorAll('[data-qopt]').forEach((b, i) => {
          b.disabled = true;
          if (i === item.answer) b.classList.add('correct');
          else if (i === chosen && !isRight) b.classList.add('wrong');
        });

        document.getElementById('quiz-feedback-wrap').innerHTML = `
          <div class="quiz-feedback">
            <strong>${isRight ? 'Correct!' : 'Incorrect — Correct answer is ' + String.fromCharCode(65 + item.answer) + '.'}</strong> ${esc(item.fact)}
          </div>`;

        const nextWrap = document.getElementById('quiz-next-wrap');
        nextWrap.hidden = false;
        document.getElementById('quiz-next-btn').addEventListener('click', () => {
          quizIndex += 1;
          quizAnswered = false;
          if (quizIndex >= QUIZ.length) {
            if (quizScore > (state.quizBest || 0)) {
              state.quizBest = quizScore;
            }
            if (window.EduviaDB) {
              window.EduviaDB.saveResult({
                id: 'res-' + Date.now(),
                type: 'awareness_quiz',
                score: quizScore,
                total: QUIZ.length,
                percentage: Math.round((quizScore / QUIZ.length) * 100),
                answers: quizHistory,
                completedAt: new Date().toISOString()
              });
            }
            logActivity('profile', `Completed Awareness Quiz (${quizScore}/${QUIZ.length})`, 'Student benefits & educational awareness activity');
            saveState();
            renderActivities();
          }
          renderQuiz();
        });
      });
    });
  }

  // ---------- Notifications ----------
  let notifFilter = 'all';

  function getNotifications() {
    const items = [];
    UPDATES.forEach((u) => {
      items.push({
        id: 'upd-' + u.id,
        kind: u.type === 'new' ? 'new' : u.type === 'urgent' || u.type === 'reminder' ? 'reminder' : 'update',
        badge: u.badge,
        title: u.title,
        detail: u.detail,
        time: u.date,
        benefitId: u.benefitId,
        navTarget: u.navTarget
      });
    });

    BENEFITS.forEach((b) => {
      const dl = getDeadlineInfo(b.deadline);
      if (dl.urgent) {
        items.push({
          id: 'dl-' + b.id,
          kind: 'reminder',
          badge: 'Deadline',
          title: `${b.title} (${dl.text})`,
          detail: `Value: ${b.valueLabel}. Check your required documents before the closing date.`,
          time: dl.text,
          benefitId: b.id
        });
      }
    });

    items.push({
      id: 'new-emergency-aid',
      kind: 'new',
      badge: 'New Benefit',
      title: 'Rapid Emergency Financial Assistance Fund added',
      detail: 'Non-repayable support up to $1,500 is now available in Food & Housing.',
      time: 'Just added',
      benefitId: 'emergency-financial-aid'
    });

    return items;
  }

  function updateNotifBadge() {
    const all = getNotifications();
    const unread = all.filter((n) => !state.readNotifications.includes(n.id)).length;
    const badge = document.getElementById('notif-badge');
    if (!badge) return;
    badge.textContent = unread;
    badge.hidden = unread === 0;
  }

  function renderNotifications() {
    const list = document.getElementById('notifications-list');
    const sub = document.getElementById('notifications-sub');
    if (!list) return;

    const all = getNotifications();
    const unreadCount = all.filter((n) => !state.readNotifications.includes(n.id)).length;
    if (sub) sub.textContent = unreadCount ? `${unreadCount} unread notification${unreadCount === 1 ? '' : 's'}` : 'You are all caught up!';

    document.querySelectorAll('[data-nfilter]').forEach((tab) => {
      tab.classList.toggle('active', tab.getAttribute('data-nfilter') === notifFilter);
    });

    const filtered = all.filter((n) => {
      const isUnread = !state.readNotifications.includes(n.id);
      if (notifFilter === 'unread') return isUnread;
      if (notifFilter === 'reminder') return n.kind === 'reminder';
      if (notifFilter === 'new') return n.kind === 'new';
      return true;
    });

    const badgeMap = { Deadline: 'pill-rose', Urgent: 'pill-rose', New: 'pill-emerald', 'New Benefit': 'pill-emerald', Reminder: 'pill-amber', Tip: 'pill-indigo' };

    if (filtered.length === 0) {
      list.innerHTML = `<p class="dash-benefit-meta" style="padding: 18px 4px; text-align:center;">No notifications in this filter.</p>`;
      return;
    }

    list.innerHTML = filtered.map((n) => {
      const isUnread = !state.readNotifications.includes(n.id);
      return `
        <article class="notif-item ${isUnread ? 'unread' : ''}" data-notif-id="${esc(n.id)}" data-notif-benefit="${esc(n.benefitId || '')}" data-notif-nav="${esc(n.navTarget || '')}" tabindex="0" role="button">
          <div class="notif-item-top">
            <span class="pill ${badgeMap[n.badge] || 'pill-indigo'}">${esc(n.badge)}</span>
            <span class="notif-item-right">
              <span class="update-date">${esc(n.time)}</span>
              ${isUnread ? '<span class="notif-unread-dot" aria-label="Unread"></span>' : ''}
            </span>
          </div>
          <h4>${esc(n.title)}</h4>
          <p>${esc(n.detail)}</p>
        </article>`;
    }).join('');

    list.querySelectorAll('[data-notif-id]').forEach((card) => {
      const openItem = () => {
        const id = card.getAttribute('data-notif-id');
        if (!state.readNotifications.includes(id)) {
          state.readNotifications.push(id);
          saveState();
          updateNotifBadge();
        }
        closeNotifications();
        const bid = card.getAttribute('data-notif-benefit');
        const nav = card.getAttribute('data-notif-nav');
        if (bid) openBenefitDetail(bid);
        else if (nav) switchView(nav);
      };
      card.addEventListener('click', openItem);
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openItem();
        }
      });
    });
  }

  function openNotifications() {
    renderNotifications();
    document.getElementById('notifications-overlay').hidden = false;
    document.body.style.overflow = 'hidden';
  }

  function closeNotifications() {
    const el = document.getElementById('notifications-overlay');
    if (el) el.hidden = true;
    document.body.style.overflow = '';
  }

  function bindNotifications() {
    const openBtn = document.getElementById('open-notifications-btn');
    const closeBtn = document.getElementById('notifications-close');
    const overlay = document.getElementById('notifications-overlay');
    const markAll = document.getElementById('notif-mark-all-btn');

    if (openBtn) openBtn.addEventListener('click', openNotifications);
    if (closeBtn) closeBtn.addEventListener('click', closeNotifications);
    if (overlay) {
      overlay.addEventListener('click', (e) => {
        if (e.target.id === 'notifications-overlay') closeNotifications();
      });
    }
    if (markAll) {
      markAll.addEventListener('click', () => {
        state.readNotifications = getNotifications().map((n) => n.id);
        saveState();
        updateNotifBadge();
        renderNotifications();
        showToast('All notifications marked read');
      });
    }
    document.querySelectorAll('[data-nfilter]').forEach((tab) => {
      tab.addEventListener('click', () => {
        notifFilter = tab.getAttribute('data-nfilter');
        renderNotifications();
      });
    });
  }

  async function hydrateFromDB() {
    const label = document.getElementById('db-status-label');
    if (!window.EduviaDB) return;
    await window.EduviaDB.init();
    const status = window.EduviaDB.getStatus();

    const savedProgress = await window.EduviaDB.getProgress('student_progress');
    if (savedProgress && typeof savedProgress === 'object') {
      if (savedProgress.profile) state.profile = { ...state.profile, ...savedProgress.profile };
      if (savedProgress.tracker) state.tracker = savedProgress.tracker;
      if (Array.isArray(savedProgress.docVault)) state.docVault = savedProgress.docVault;
      if (Array.isArray(savedProgress.bookmarkedUpdates)) state.bookmarkedUpdates = savedProgress.bookmarkedUpdates;
      if (Array.isArray(savedProgress.readNotifications)) state.readNotifications = savedProgress.readNotifications;
      if (typeof savedProgress.quizBest === 'number') state.quizBest = savedProgress.quizBest;
      renderSummary();
      renderHome();
      renderBenefitsGrid();
      renderDocVault();
      updateNotifBadge();
    } else {
      // Seed IndexedDB with current state on first connection
      saveState();
    }

    const dbActivities = await window.EduviaDB.getActivities();
    if (dbActivities.length > 0) {
      state.activities = dbActivities
        .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''))
        .slice(0, 30);
      renderActivities();
    } else {
      state.activities.forEach((act) => window.EduviaDB.addActivity(act));
    }

    if (label) {
      label.textContent = status.mode === 'indexeddb'
        ? `Connected to ${status.name} (IndexedDB) · Accounts, Activities, Results & Progress synced`
        : 'LocalStorage fallback active · Data stored in your browser';
    }
  }

  // ---------- Init ----------
  function init() {
    applyTheme(state.theme);
    bindEvents();
    bindAuth();
    bindRegistration();
    bindNotifications();
    populateGuidePicker();
    renderQuiz();
    updateAuthHeader();
    updateNotifBadge();
    renderSummary();
    renderHome();
    renderCategoryChips();
    renderPillars();
    renderBenefitsGrid();
    renderDocVault();
    renderActivities();
    const initialHash = window.location.hash.replace('#', '');
    const startView = (initialHash && document.getElementById(`view-${initialHash}`))
      ? initialHash
      : (state.activeView || 'home');
    switchView(startView, true);
    initSplashScreen();
    hydrateFromDB();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
