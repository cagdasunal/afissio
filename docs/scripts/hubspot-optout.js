/* ============================================================================
   HUBSPOT OPT-OUT (AFS-161, 2026-10-13). When a visitor withdraws analytics in the cookie banner
   ("Cookie settings" -> untick analytics -> Save, or Reject all) on a page where HubSpot's tracker is
   ALREADY running, tell the tracker at once, so it stops on that page and not only from the next page
   load. The banner (CookieConsent) clears the cookies but does not stop a script that already ran.
   Call: _hsp.push(['setHubSpotConsent', {analytics, advertisement, functionality}]) with all three false,
   from HubSpot's cookie-banner API (developers.hubspot.com/docs/api-reference/cookie-banner/cookie-banner-api).
   It is held in memory, so it leaves no cookie behind; _hsq.push(['doNotTrack']) was measured and rejected
   because it writes a persistent __hs_do_not_track cookie AFTER the banner's own clean-up, and a later
   Accept on another page would then load a silent tracker.
   Listens to the banner's own event (afissio:consent, detail {analytics}); does nothing when analytics is
   granted, and nothing when HubSpot is not on the page (no choice yet, rejected, a returning visitor who
   rejected: the loader tag is still inert there). One IIFE, own guard, no globals, no DOMContentLoaded
   (the tag is defer), no cookie of its own, no console output.
   ============================================================================ */
(function () {
  if (window.__afissioHubspotOptoutV1) return; window.__afissioHubspotOptoutV1 = 1;

  const EVENT = 'afissio:consent';

  window.addEventListener(EVENT, function (e) {
    const d = e && e.detail;
    if (!d || d.analytics !== false) return;   // granted (or no state): nothing to stop
    if (!window._hsq) return;                  // HubSpot's tracker is not on this page: nothing to stop
    try {
      (window._hsp = window._hsp || []).push(['setHubSpotConsent', { analytics: false, advertisement: false, functionality: false }]);
    } catch (err) { /* the visitor's choice is already stored by the banner */ }
  });
})();
