import type { Metadata } from "next";
import { NextIntlClientProvider, hasLocale } from "next-intl";
import { notFound } from "next/navigation";
import { routing } from "@/i18n/routing";
import { setRequestLocale } from "next-intl/server";
import { getMessages } from "next-intl/server";
import { Inter, Noto_Sans_Arabic } from "next/font/google";
import Providers from "@/providers/Providers";
import Script from "next/script";
import "@/styles/globals.css";

export const metadata: Metadata = {
  title: {
    template: "%s | AurasPay",
    default: "AurasPay",
  },
  description: "Secure crypto payment gateway powered by AurasPay",
  icons: {
    // Use a relative path so it resolves correctly in both local dev
    // (no assetPrefix) and production (assetPrefix = /_dashapp)
    icon: "/favicon.png",
    shortcut: "/favicon.png",
    apple: "/favicon.png",
  },
};

const inter = Inter({
  subsets: ["latin", "latin-ext"],
  display: "swap",
  variable: "--font-inter",
});

const notoSansArabic = Noto_Sans_Arabic({
  subsets: ["arabic"],
  display: "swap",
  variable: "--font-noto-arabic",
});

interface LocaleLayoutProps {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: LocaleLayoutProps) {
  // Ensure that the incoming `locale` is valid
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  // Enable static rendering
  setRequestLocale(locale);

  const messages = await getMessages();

  return (
    <html
      lang={locale}
      dir={locale === "ar" ? "rtl" : "ltr"}
      suppressHydrationWarning
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
            (function() {
              // Handle theme
              function getThemePreference() {
                if (typeof localStorage !== 'undefined' && localStorage.getItem('theme')) {
                  const savedTheme = localStorage.getItem('theme');
                  if (savedTheme === 'system') {
                    return 'dark'; // Always default to dark instead of system preference
                  }
                  return savedTheme;
                }
                return 'dark';
              }
              
              const themePreference = getThemePreference();
              
              // Always start fresh - remove dark class first
              document.documentElement.classList.remove('dark');
              
              if (themePreference === 'dark') {
                document.documentElement.classList.add('dark');
              }
              
              // Set appropriate background color
              document.documentElement.style.backgroundColor = 'var(--color-bg-primary)';
            })();
          `,
          }}
        />
      </head>
      <body
        className={`antialiased bg-[var(--color-bg-primary)] ${inter.variable} ${notoSansArabic.variable} font-sans`}
        suppressHydrationWarning
      >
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
        <NextIntlClientProvider messages={messages}>
          <Providers>{children}</Providers>
        </NextIntlClientProvider>
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-776JGMR3LM"
          strategy="afterInteractive"
        />
        <Script id="google-analytics" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'G-776JGMR3LM');
          `}
        </Script>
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
