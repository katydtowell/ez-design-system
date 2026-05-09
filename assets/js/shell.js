/* ──────────────────────────────────────────────────────────────────────────
   M3-style shell behaviour for the EZF design system docs site
   ────────────────────────────────────────────────────────────────────────── */
(function(){
  // Resolve current page key from <body data-page="..."> for sidebar highlighting
  function activatePage(){
    const key = document.body.getAttribute('data-page');
    if (!key) return;
    document.querySelectorAll('.m3-nav-item[data-page]').forEach(el => {
      el.classList.toggle('active', el.getAttribute('data-page') === key);
    });
    // Open the parent collapsible group
    const active = document.querySelector('.m3-nav-item.active');
    if (active){
      let p = active.parentElement;
      while (p){
        if (p.classList && p.classList.contains('m3-nav-collapsible')){
          p.setAttribute('data-open','true');
        }
        p = p.parentElement;
      }
    }
    // Activate top-bar primary nav for the current section family
    const fam = document.body.getAttribute('data-family');
    if (fam){
      document.querySelectorAll('.m3-tb-nav a[data-family]').forEach(el => {
        el.classList.toggle('active', el.getAttribute('data-family') === fam);
      });
    }
  }

  function bindCollapsibles(){
    document.querySelectorAll('.m3-nav-collapsible > .m3-nav-grouphd').forEach(hd => {
      hd.addEventListener('click', () => {
        const wrap = hd.parentElement;
        const open = wrap.getAttribute('data-open') === 'true';
        wrap.setAttribute('data-open', open ? 'false' : 'true');
      });
    });
  }

  function bindMobileMenu(){
    const tog = document.querySelector('.m3-tb-mob');
    const side = document.querySelector('.m3-side');
    const ov = document.querySelector('.m3-mob-overlay');
    if (!tog || !side || !ov) return;
    function close(){ side.classList.remove('open'); ov.classList.remove('show'); }
    function toggle(){
      const isOpen = side.classList.toggle('open');
      ov.classList.toggle('show', isOpen);
    }
    tog.addEventListener('click', toggle);
    ov.addEventListener('click', close);
    side.querySelectorAll('.m3-nav-item').forEach(el => {
      el.addEventListener('click', () => { if (window.innerWidth <= 900) close(); });
    });
  }

  // Right-rail TOC: build from <h2 class="m3-h2"> headings inside .m3-content
  function buildToc(){
    const toc = document.querySelector('.m3-toc-list');
    const content = document.querySelector('.m3-content');
    if (!toc || !content) return;
    const heads = content.querySelectorAll('h2.m3-h2[id]');
    if (!heads.length){ const wrap = document.querySelector('.m3-toc'); if (wrap) wrap.style.display='none'; return; }
    heads.forEach(h => {
      const li = document.createElement('li');
      const a = document.createElement('a');
      a.href = '#' + h.id;
      a.textContent = h.textContent;
      a.dataset.target = h.id;
      li.appendChild(a);
      toc.appendChild(li);
    });
    const links = toc.querySelectorAll('a');
    const obs = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting){
          links.forEach(l => l.classList.toggle('active', l.dataset.target === e.target.id));
        }
      });
    }, { rootMargin: '-15% 0px -75% 0px' });
    heads.forEach(h => obs.observe(h));
  }

  // Smooth-scroll anchor chips & TOC links
  function bindSmoothScroll(){
    document.querySelectorAll('a[href^="#"]').forEach(a => {
      a.addEventListener('click', e => {
        const id = a.getAttribute('href').slice(1);
        if (!id) return;
        const target = document.getElementById(id);
        if (!target) return;
        e.preventDefault();
        target.scrollIntoView({ behavior:'smooth', block:'start' });
        history.replaceState(null,'','#'+id);
      });
    });
  }

  // Preview mode toggle (used by component pages — keeps existing data-mode behaviour).
  // Cascades the mode to any descendant that also carries a data-mode attribute so
  // inner demo surfaces (.d-mid / .d-dark) recolor in lockstep with the outer card.
  window.setMode = function(btn, mode){
    const card = btn.closest('.preview-card');
    if (!card) return;
    card.setAttribute('data-mode', mode);
    card.querySelectorAll('[data-mode]').forEach(el => {
      if (el !== card) el.setAttribute('data-mode', mode);
    });
    card.querySelectorAll('.mtog').forEach(b => {
      const isActive = b.textContent.trim().toLowerCase() === mode;
      b.classList.toggle('active', isActive);
      b.setAttribute('aria-pressed', isActive ? 'true' : 'false');
    });
  };

  // Copy-to-clipboard (used on color tiles etc.)
  window.copy = function(val){
    const notif = document.getElementById('copyNotif');
    navigator.clipboard.writeText(val).then(() => {
      if (!notif) return;
      notif.textContent = 'Copied ' + val;
      notif.classList.add('show');
      setTimeout(() => notif.classList.remove('show'), 1600);
    });
  };

  // ── Search (top app bar + sidebar) ────────────────────────────────────────
  // Filters the global window.__EZF_SEARCH_INDEX as the user types and shows
  // matches in a dropdown directly below the input.
  function bindSearch(){
    const idx = (window.__EZF_SEARCH_INDEX || []);
    if (!idx.length) return;
    const root = computeRelToRoot();

    // Score a page entry against a query — lower score = better match.
    function score(entry, q){
      q = q.toLowerCase().trim();
      if (!q) return -1;
      const t = entry.title.toLowerCase();
      const l = (entry.lede || '').toLowerCase();
      if (t === q) return 0;
      if (t.startsWith(q)) return 1;
      if (t.includes(q)) return 2;
      // Word-boundary in title
      if (new RegExp('\\b' + q.replace(/[.*+?^${}()|[\\]\\\\]/g,'\\\\$&'),'i').test(t)) return 3;
      if (l.includes(q)) return 6;
      return -1;
    }

    function searchAll(q){
      const matches = [];
      for (const entry of idx) {
        const s = score(entry, q);
        if (s >= 0) matches.push({ ...entry, _s: s });
      }
      matches.sort((a, b) => a._s - b._s || a.title.localeCompare(b.title));
      return matches.slice(0, 8);
    }

    function renderDropdown(input, matches){
      // Reuse or create a dropdown attached to the input's container
      const container = input.closest('label, .m3-side-search') || input.parentElement;
      let dd = container.querySelector('.m3-search-dd');
      if (!dd) {
        dd = document.createElement('div');
        dd.className = 'm3-search-dd';
        container.style.position = 'relative';
        container.appendChild(dd);
      }
      if (!matches.length) {
        dd.innerHTML = '<div class="m3-search-empty">No matches</div>';
        dd.style.display = 'block';
        return;
      }
      dd.innerHTML = matches.map(m => {
        const fam = m.family === 'home' ? 'Home' : m.family.charAt(0).toUpperCase() + m.family.slice(1);
        return `<a class="m3-search-hit" href="${root}${m.url}">
          <span class="m3-search-fam">${fam}</span>
          <span class="m3-search-title">${escapeHtml(m.title)}</span>
        </a>`;
      }).join('');
      dd.style.display = 'block';
    }
    function hide(input){
      const container = input.closest('label, .m3-side-search') || input.parentElement;
      const dd = container && container.querySelector('.m3-search-dd');
      if (dd) dd.style.display = 'none';
    }
    function escapeHtml(s){ return s.replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }

    document.querySelectorAll('.m3-tb-search input, .m3-side-search input').forEach(input => {
      input.addEventListener('input', () => {
        const q = input.value;
        if (!q.trim()) { hide(input); return; }
        renderDropdown(input, searchAll(q));
      });
      input.addEventListener('focus', () => {
        if (input.value.trim()) renderDropdown(input, searchAll(input.value));
      });
      input.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') { input.value = ''; hide(input); input.blur(); }
        if (e.key === 'Enter') {
          const first = (input.closest('label, .m3-side-search') || input.parentElement).querySelector('.m3-search-hit');
          if (first) { e.preventDefault(); first.click(); }
        }
      });
    });
    // Close dropdown on outside click
    document.addEventListener('click', (e) => {
      document.querySelectorAll('.m3-search-dd').forEach(dd => {
        if (!dd.contains(e.target) && !dd.parentElement.contains(e.target)) dd.style.display = 'none';
      });
    });
  }

  // Compute the "../" prefix needed to reach the project root from the current page.
  // The build script writes data-root onto <body> for each page, so we don't have to
  // guess from location.pathname (which is broken over file:// because the URL then
  // contains the full filesystem path).
  function computeRelToRoot(){
    return (document.body && document.body.dataset.root) || '';
  }

  // ── Toolkit dropdown (top-bar "Get the toolkit") ─────────────────────────
  function bindToolkit(){
    const wrap = document.getElementById('toolkitWrap');
    const btn  = document.getElementById('toolkitBtn');
    const menu = document.getElementById('toolkitMenu');
    if (!wrap || !btn || !menu) return;
    function open(){
      menu.hidden = false;
      btn.setAttribute('aria-expanded','true');
      wrap.setAttribute('data-open','true');
      document.addEventListener('click', onOutside);
      document.addEventListener('keydown', onKey);
    }
    function close(){
      menu.hidden = true;
      btn.setAttribute('aria-expanded','false');
      wrap.removeAttribute('data-open');
      document.removeEventListener('click', onOutside);
      document.removeEventListener('keydown', onKey);
    }
    function onOutside(e){ if (!wrap.contains(e.target)) close(); }
    function onKey(e){ if (e.key === 'Escape'){ close(); btn.focus(); } }
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      menu.hidden ? open() : close();
    });
    // Item handlers — close on click; route 'icon-pack' to the existing modal trigger
    menu.querySelectorAll('.m3-toolkit-item').forEach(item => {
      item.addEventListener('click', () => {
        const action = item.getAttribute('data-toolkit-action');
        close();
        if (action === 'icon-pack') {
          // The icon-pack modal lives only on the Icons page. If we're not there,
          // route there with a hash and the page-level handler picks it up.
          const trigger = document.getElementById('iconPackDownloadBtn');
          if (trigger) {
            setTimeout(() => trigger.click(), 50);
          } else {
            const root = computeRelToRoot();
            window.location.href = root + 'styles/icons.html#open-icon-pack';
          }
        }
      });
    });
  }

  // If we landed on the Icons page with the open-icon-pack hash, auto-open the modal
  function maybeAutoOpenIconPack(){
    if (location.hash !== '#open-icon-pack') return;
    const trigger = document.getElementById('iconPackDownloadBtn');
    if (trigger) {
      // Clean up the hash without reload
      history.replaceState(null, '', location.pathname);
      setTimeout(() => trigger.click(), 80);
    }
  }

  // ── Password-gated icon-pack download ────────────────────────────────────
  // NOTE: This is a client-side gate — the password is visible in the page source.
  // Treat it as friction, not security. To change the password, edit ICON_PACK_PASSWORD.
  const ICON_PACK_PASSWORD = 'password';
  function bindIconPackDownload(){
    const btn = document.getElementById('iconPackDownloadBtn');
    const modal = document.getElementById('iconPackModal');
    if (!btn || !modal) return;
    const form = modal.querySelector('#iconPackForm');
    const input = modal.querySelector('#iconPackPw');
    const err = modal.querySelector('#iconPackErr');
    let lastFocus = null;

    function open(){
      lastFocus = document.activeElement;
      modal.hidden = false;
      err.hidden = true;
      input.value = '';
      // Defer focus so the autofocus + browser timing settles
      setTimeout(() => input.focus(), 30);
      document.addEventListener('keydown', onKey);
    }
    function close(){
      modal.hidden = true;
      document.removeEventListener('keydown', onKey);
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    }
    function onKey(e){
      if (e.key === 'Escape') { e.preventDefault(); close(); }
    }
    function tryDownload(){
      if (input.value === ICON_PACK_PASSWORD) {
        // Trigger the download via a temporary <a download> click
        const root = computeRelToRoot();
        const a = document.createElement('a');
        a.href = root + 'assets/downloads/ezfacility-icons.zip';
        a.download = 'ezfacility-icons.zip';
        a.style.display = 'none';
        document.body.appendChild(a);
        a.click();
        setTimeout(() => a.remove(), 1500);
        close();
      } else {
        err.hidden = false;
        input.select();
      }
    }

    btn.addEventListener('click', open);
    form.addEventListener('submit', (e) => { e.preventDefault(); tryDownload(); });
    modal.addEventListener('click', (e) => {
      if (e.target === modal) close();                // backdrop click
      if (e.target.closest('[data-modal-close]')) close();
    });
  }

  // Banner close — dismisses the announcement (works for both real banners and demo previews)
  function bindBannerClose(){
    document.addEventListener('click', (e) => {
      const btn = e.target.closest('.banner-close');
      if (!btn) return;
      const banner = btn.closest('.banner');
      if (!banner) return;
      banner.style.transition = 'opacity .15s, transform .15s';
      banner.style.opacity = '0';
      banner.style.transform = 'translateY(-4px)';
      setTimeout(() => banner.remove(), 160);
    });
  }

  // ── Accordion toggle (used by accordion component demo page) ────────────
  // Animates height so the panel slides open/closed rather than snapping.
  // Called inline via onclick="toggleAcc(this)" on each .acc-hd button.
  window.toggleAcc = function(btn) {
    const expanded = btn.getAttribute('aria-expanded') === 'true';
    const item = btn.closest('.acc-item');
    const body = item ? item.querySelector('.acc-body') : null;
    if (!body) return;

    // Animate height + padding together so padding never bleeds when collapsed.
    if (expanded) {
      // Collapse: snapshot current rendered height then animate to 0
      body.style.overflow = 'hidden';
      body.style.height = body.offsetHeight + 'px';
      body.getBoundingClientRect(); // force reflow
      body.style.height = '0';
      body.style.paddingTop = '0';
      body.style.paddingBottom = '0';
      btn.setAttribute('aria-expanded', 'false');
    } else {
      // Expand: measure natural height, then animate from 0
      body.style.visibility = 'hidden';
      body.style.height = 'auto';
      body.style.paddingTop = '';
      body.style.paddingBottom = '';
      const fullH = body.offsetHeight;
      body.style.height = '0';
      body.style.paddingTop = '0';
      body.style.paddingBottom = '0';
      body.style.visibility = '';
      body.style.overflow = 'hidden';
      body.getBoundingClientRect(); // force reflow
      body.style.height = fullH + 'px';
      body.style.paddingTop = '';
      body.style.paddingBottom = '';
      btn.setAttribute('aria-expanded', 'true');
      body.addEventListener('transitionend', () => {
        body.style.height = '';
        body.style.overflow = '';
      }, { once: true });
    }
  };

  document.addEventListener('DOMContentLoaded', () => {
    activatePage();
    bindCollapsibles();
    bindMobileMenu();
    buildToc();
    bindSmoothScroll();
    bindSearch();
    bindToolkit();
    bindIconPackDownload();
    maybeAutoOpenIconPack();
    bindBannerClose();
    // Initialise default mode toggle to dark on every preview-card
    document.querySelectorAll('.preview-card').forEach(c => {
      if (!c.hasAttribute('data-mode')) c.setAttribute('data-mode','dark');
    });
    // Initialise accordion bodies: collapsed but in DOM so item width stays stable
    document.querySelectorAll('.acc-hd[aria-expanded="false"]').forEach(btn => {
      const body = btn.closest('.acc-item')?.querySelector('.acc-body');
      if (body) {
        body.style.height = '0';
        body.style.overflow = 'hidden';
        body.style.paddingTop = '0';
        body.style.paddingBottom = '0';
      }
    });
  });
})();
