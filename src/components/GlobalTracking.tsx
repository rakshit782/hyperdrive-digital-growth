import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { activeId, mergeTrackers, SavedTracker, TrackerSetting } from '@/services/trackingManager';

function addInlineScript(id: string, code: string) {
  if (document.getElementById(id)) return;
  const el = document.createElement('script');
  el.id = id;
  el.innerHTML = code;
  document.head.appendChild(el);
}

/** index.html starts GA4, the Meta Pixel and Hotjar. This loads the rest and reports page changes. */
const GlobalTracking = () => {
  const location = useLocation();
  const [trackers, setTrackers] = useState<TrackerSetting[] | null>(null);

  useEffect(() => {
    let active = true;
    Promise.resolve(window.__amzTrackers ?? null).then((saved) => {
      if (active) setTrackers(mergeTrackers(saved));
    });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!trackers) return;
    const ga4 = activeId(trackers, 'ga4');
    const gtm = activeId(trackers, 'gtm');
    const clarity = activeId(trackers, 'clarity');
    const googleAds = activeId(trackers, 'google-ads');
    const tiktok = activeId(trackers, 'tiktok');
    const linkedin = activeId(trackers, 'linkedin');

    if (ga4 && window.gtag) window.gtag('config', ga4);

    if (googleAds) {
      if (!window.gtag) {
        // GA4 is off, so the Google tag isn't on the page yet.
        window.dataLayer = window.dataLayer || [];
        window.gtag = function () { window.dataLayer.push(arguments); }; // eslint-disable-line prefer-rest-params
        window.gtag('js', new Date());
        const el = document.createElement('script');
        el.async = true;
        el.src = `https://www.googletagmanager.com/gtag/js?id=${googleAds}`;
        document.head.appendChild(el);
      }
      window.gtag('config', googleAds);
    }

    if (gtm) {
      addInlineScript('amz-gtm-script', `
        (function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
        new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
        j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
        'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
        })(window,document,'script','dataLayer','${gtm}');
      `);
    }

    if (clarity && !window.clarity) {
      addInlineScript('amz-clarity-script', `
        (function(c,l,a,r,i,t,y){
          c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
          t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
          y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
        })(window, document, "clarity", "script", "${clarity}");
      `);
    }

    if (tiktok && !window.ttq) {
      addInlineScript('amz-tiktok-script', `
        !function (w, d, t) {
          w.TiktokAnalyticsObject=t;var ttq=w[t]=w[t]||[];
          ttq.methods=["page","track","identify","instances","debug","on","off","once","ready","alias","group","enableCookie","disableCookie"];
          ttq.setAndDefer=function(t,e){t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}};
          for(var i=0;i<ttq.methods.length;i++)ttq.setAndDefer(ttq,ttq.methods[i]);
          ttq.instance=function(t){for(var e=ttq._i[t]||[],n=0;n<ttq.methods.length;n++)ttq.setAndDefer(e,ttq.methods[n]);return e};
          ttq.load=function(e,n){var i="https://analytics.tiktok.com/i18n/pixel/events.js";
            ttq._i=ttq._i||{};ttq._i[e]=[];ttq._i[e]._u=i;ttq._t=ttq._t||{};ttq._t[e]=+new Date;ttq._o=ttq._o||{};ttq._o[e]=n||{};
            var o=d.createElement("script");o.async=!0;o.src=i+"?sdkid="+e+"&lib="+t;d.head.appendChild(o)};
          ttq.load('${tiktok}');
          ttq.page();
        }(window, document, 'ttq');
      `);
    }

    if (linkedin && !window.lintrk) {
      addInlineScript('amz-linkedin-script', `
        window._linkedin_partner_id = '${linkedin}';
        window._linkedin_data_partner_ids = window._linkedin_data_partner_ids || [];
        window._linkedin_data_partner_ids.push(window._linkedin_partner_id);
        (function(){
          window.lintrk=function(a,b){window.lintrk.q.push([a,b])};window.lintrk.q=[];
          var b=document.createElement("script");b.async=true;
          b.src="https://snap.licdn.com/li.lms-analytics/insight.min.js";
          document.head.appendChild(b);
        })();
      `);
    }
  }, [trackers]);

  // Page views on route changes (the first Meta and TikTok page view is sent by their base code)
  const lastPath = useRef<string | null>(null);
  useEffect(() => {
    if (!trackers) return;
    const isFirstView = lastPath.current === null;
    const pathChanged = lastPath.current !== location.pathname;
    lastPath.current = location.pathname;

    const ga4 = activeId(trackers, 'ga4');
    if (ga4 && window.gtag) {
      window.gtag('config', ga4, {
        page_path: location.pathname,
        page_title: document.title,
        page_location: window.location.href,
      });
    }

    if (isFirstView || !pathChanged) return;
    if (activeId(trackers, 'meta-pixel') && window.fbq) window.fbq('track', 'PageView');
    if (activeId(trackers, 'tiktok') && window.ttq) window.ttq.page();
  }, [location.pathname, trackers]);

  return null;
};

export default GlobalTracking;

// Type declarations
declare global {
  interface Window {
    dataLayer: any[];
    gtag: (...args: any[]) => void;
    fbq: (...args: any[]) => void;
    __amzPixelIds?: string[];
    _fbq: any;
    clarity: (...args: any[]) => void;
    /** Resolves with the published tracker settings once index.html has read them. */
    __amzTrackers?: Promise<SavedTracker[] | null>;
    lintrk: any;
    ttq: any;
    _linkedin_partner_id: string;
    _linkedin_data_partner_ids: string[];
    hj: (...args: any[]) => void;
    _hjSettings: any;
  }
}
