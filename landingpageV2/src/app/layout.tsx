
import config from "@/config/config.json";
import theme from "@/config/theme.json";
import Announcement from "@/helpers/Announcement";
import TwSizeIndicator from "@/helpers/TwSizeIndicator";
import Footer from "@/partials/Footer";
import Header from "@/partials/Header";
import Providers from "@/partials/Providers";
// import Chatbot from "@/components/Chatbot"; // temporarily disabled
import "@/styles/main.css";
import { GoogleTagManager, GoogleAnalytics } from "@next/third-parties/google";
import Script from "next/script";
import "aos/dist/aos.css";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // import google font css
  const pf = theme.fonts.font_family.primary;

  return (
    <html suppressHydrationWarning={true} lang="en">
      {/* google tag manager */}
      {config.google_tag_manager.enable && (
        <GoogleTagManager gtmId={config.google_tag_manager.gtm_id} />
      )}

      {/* head */}
      <head>
        {/* responsive meta */}
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1, maximum-scale=5"
        />

        {/* favicon */}
        <link rel="icon" type="image/svg+xml" href="/images/auraspayfavicon.svg" />
        <link rel="shortcut icon" href={config.site.favicon} />
        <link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png" />
        <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png" />
        <link rel="icon" type="image/png" sizes="256x256" href="/favicon-256.png" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        {/* theme meta */}
        <meta name="theme-name" content="optivus-nextjs" />
        <meta name="msapplication-TileColor" content="#000000" />
        <meta
          name="theme-color"
          media="(prefers-color-scheme: light)"
          content="#fff"
        />
        <meta
          name="theme-color"
          media="(prefers-color-scheme: dark)"
          content="#000"
        />

        {/* google font css */}
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href={`https://fonts.googleapis.com/css2?family=${pf}&display=swap`}
          rel="stylesheet"
        />
      </head>

      <body suppressHydrationWarning>
        {/* Meta Pixel Noscript */}
        <noscript>
          <img
            height="1"
            width="1"
            style={{ display: "none" }}
            src="https://www.facebook.com/tr?id=1256956503133514&ev=PageView&noscript=1"
            alt=""
          />
        </noscript>
        <TwSizeIndicator />
        <Providers>
          <Announcement />
          <Header />
          <main>{children}</main>
          <Footer />
        </Providers>
        {/* <Chatbot /> */}
        <GoogleAnalytics gaId="G-776JGMR3LM" />
        {/* Meta Pixel Code */}
        <Script id="meta-pixel" strategy="afterInteractive">
          {`
            !function(f,b,e,v,n,t,s)
            {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
            n.callMethod.apply(n,arguments):n.queue.push(arguments)};
            if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
            n.queue=[];t=b.createElement(e);t.async=!0;
            t.src=v;s=b.getElementsByTagName(e)[0];
            s.parentNode.insertBefore(t,s)}(window, document,'script',
            'https://connect.facebook.net/en_US/fbevents.js');
            fbq('init', '1256956503133514');
            fbq('track', 'PageView');
          `}
        </Script>
        {/* End Meta Pixel Code */}
        {/* AdRoll Pixel */}
        <Script id="adroll-pixel" strategy="afterInteractive">
          {`
            adroll_adv_id = "U72A2XXNAZFQPK3MK5SX7A";
            adroll_pix_id = "N6N4IR44SVGFTHRYYMP4CP";
            adroll_version = "2.0";

            (function(w, d, e, o, a) {
                w.adroll_tag_source = w.adroll_tag_source || "manual";
                w.__adroll_loaded = true;
                w.adroll = w.adroll || [];
                w.adroll.f = [ 'setProperties', 'identify', 'track', 'identify_email', 'get_cookie' ];
                var roundtripUrl = "https://s.adroll.com/j/" + adroll_adv_id + "/roundtrip.js";
                for (a = 0; a < w.adroll.f.length; a++) {
                    w.adroll[w.adroll.f[a]] = w.adroll[w.adroll.f[a]] || (function(n) {
                        return function() {
                            w.adroll.push([ n, arguments ])
                        }
                    })(w.adroll.f[a])
                }
                e = d.createElement('script');
                o = d.getElementsByTagName('script')[0];
                e.async = 1;
                e.src = roundtripUrl;
                o.parentNode.insertBefore(e, o);
            })(window, document);
            adroll.track("pageView");
          `}
        </Script>
        {/* End AdRoll Pixel */}
      </body>
    </html>
  );
}
