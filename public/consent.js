/* Cookie notice and settings for Catamaratlas.
   The site sets no cookies and runs no tracking, so visitors see a short notice, not a consent choice.
   To add an optional service later (visitor statistics, embedded video and so on):
   1. Add it to OPTIONAL below, for example {id:'stats', name:'Visitor statistics', about:'Counts visits so we know which pages people use.'}
   2. Load its script as <script type="text/plain" data-consent="stats" data-src="https://..."></script>
   Visitors then get Accept all and Reject all buttons of equal weight, plus a choice per service.
   Nothing optional runs until they allow it, and the Global Privacy Control signal counts as a refusal. */
(() => {
  const OPTIONAL = [];
  const KEY = 'ca.consent', VERSION = 1, MAX_AGE = 365 * 864e5;
  const KEEP = [['ca.compare', 'Compare list'], ['catRegion', 'Listing region'], ['ca.subs', 'Your contributions'], ['ca.own1.', 'Your boat pages'], ['ca.rev1.', 'Your reviews'], [KEY, 'This notice and your choices']];
  const me = document.getElementById('caConsentJs');
  const base = (me && me.dataset.base) || '';
  const gpc = navigator.globalPrivacyControl === true;
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) } catch (e) { return null } };
  const write = (v) => { try { localStorage.setItem(KEY, JSON.stringify(v)) } catch (e) {} };
  const sig = OPTIONAL.map((o) => o.id).join(',');
  let state = read();
  if (state && (state.v !== VERSION || state.sig !== sig || Date.now() - state.at > MAX_AGE)) state = null;

  const allowed = (id) => !!(state && state.allow && state.allow[id]) && !gpc;
  function run() {
    document.querySelectorAll('script[type="text/plain"][data-consent]').forEach((s) => {
      if (!allowed(s.dataset.consent) || s.dataset.done) return;
      const n = document.createElement('script');
      if (s.dataset.src) n.src = s.dataset.src; else n.textContent = s.textContent;
      s.dataset.done = '1'; s.after(n);
    });
  }
  function save(allow) {
    state = { v: VERSION, sig, at: Date.now(), allow };
    write(state); hideBanner(); run();
  }
  const all = (on) => Object.fromEntries(OPTIONAL.map((o) => [o.id, on && !gpc]));

  const el = (h) => { const d = document.createElement('div'); d.innerHTML = h.trim(); return d.firstChild; };
  const privacy = `${base}/p/?id=privacy`;
  let banner;
  function hideBanner() { if (banner) { banner.remove(); banner = null } }
  function showBanner() {
    if (banner) return;
    banner = OPTIONAL.length
      ? el(`<section class="cnotice" role="region" aria-label="Cookie choices"><p>Catamaratlas would like to use ${OPTIONAL.map((o) => o.name.toLowerCase()).join(' and ')}. ${gpc ? 'Your browser asks sites not to share your data, so these stay off. ' : ''}<a href="${privacy}">Privacy and cookies</a></p><div class="cbtns"><button type="button" class="btn ghost" data-c="reject">Reject all</button><button type="button" class="btn ghost" data-c="accept">Accept all</button><button type="button" class="linkbtn" data-c="choose">Choose</button></div></section>`)
      : el(`<section class="cnotice" role="region" aria-label="Cookie notice"><p>Catamaratlas sets no cookies and uses no tracking. Your compare list, region and contributions stay in this browser. <a href="${privacy}">Privacy and cookies</a></p><div class="cbtns"><button type="button" class="btn ghost" data-c="ok">OK</button></div></section>`);
    banner.addEventListener('click', (e) => {
      const c = e.target.closest('[data-c]'); if (!c) return;
      if (c.dataset.c === 'ok') save({});
      else if (c.dataset.c === 'accept') save(all(true));
      else if (c.dataset.c === 'reject') save(all(false));
      else openSettings();
    });
    document.body.append(banner);
  }

  function stored() {
    const out = [];
    try {
      for (const [k, label] of KEEP) {
        const has = k.endsWith('.') ? Object.keys(localStorage).some((x) => x.startsWith(k)) : localStorage.getItem(k) != null;
        if (has) out.push(label);
      }
    } catch (e) {}
    return out;
  }
  function clearAll() {
    if (!confirm('Remove your compare list, region, contributions, boat pages and reviews from this browser? This cannot be undone.')) return false;
    try {
      Object.keys(localStorage).filter((x) => KEEP.some(([k]) => (k.endsWith('.') ? x.startsWith(k) : x === k))).forEach((x) => localStorage.removeItem(x));
    } catch (e) {}
    state = null;
    return true;
  }
  function openSettings() {
    let d = document.getElementById('caCookieDlg');
    if (d) d.remove();
    const have = stored();
    d = el(`<dialog id="caCookieDlg" class="cdlg" aria-labelledby="caCookieH"><h2 id="caCookieH">Cookie settings</h2>
      <p>Catamaratlas sets no cookies. These features save to this browser only:</p>
      <ul>${have.length ? have.map((x) => `<li>${x}</li>`).join('') : '<li>Nothing saved yet</li>'}</ul>
      ${OPTIONAL.length ? `<h3>Optional</h3>${gpc ? '<p>Your browser sends a Global Privacy Control signal, so optional services stay off.</p>' : ''}${OPTIONAL.map((o) => `<label class="check"><input type="checkbox" data-o="${o.id}"${allowed(o.id) ? ' checked' : ''}${gpc ? ' disabled' : ''}> <span><b>${o.name}</b><br><span class="small muted">${o.about || ''}</span></span></label>`).join('')}` : ''}
      <p><a href="${privacy}">Privacy and cookies</a></p>
      <div class="cbtns"><button type="button" class="btn ghost" data-d="clear">Clear saved data</button>${OPTIONAL.length ? '<button type="button" class="btn ghost" data-d="save">Save choices</button>' : ''}<button type="button" class="btn" data-d="close">Close</button></div></dialog>`);
    d.addEventListener('click', (e) => {
      const b = e.target.closest('[data-d]');
      if (!b) { if (e.target === d) d.close(); return; }
      if (b.dataset.d === 'clear') { if (clearAll()) location.reload(); }
      else if (b.dataset.d === 'save') { save(Object.fromEntries([...d.querySelectorAll('[data-o]')].map((i) => [i.dataset.o, i.checked && !gpc]))); d.close(); }
      else d.close();
    });
    document.body.append(d);
    d.showModal ? d.showModal() : d.setAttribute('open', '');
  }

  window.caConsent = { allowed, open: openSettings };
  document.addEventListener('click', (e) => { if (e.target.closest('#caCookieSettings')) { e.preventDefault(); openSettings(); } });
  if (!state) showBanner();
  run();
})();
