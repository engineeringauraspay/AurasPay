import Logo from "@/components/Logo";
import Social from "@/components/Social";
import config from "@/config/config.json";
import menu from "@/config/menu.json";
import social from "@/config/social.json";
import { markdownify } from "@/lib/utils/textConverter";
import React from "react";

const Footer = () => {
  const { footer, footer_bottom } = menu;

  return (
    <footer className="section text-center md:text-left">
      <div className="container">
        {/* Top Section */}
        <div
          className="flex flex-col xl:flex-row gap-10 xl:gap-0 justify-between mb-10 lg:mb-28"
        >
          {/* Left */}
          <div className="w-full md:max-w-[520px]">
            <Logo
              className="md:w-[328px] md:h-[82px] px-4 mb-4"
              width={328}
              height={82}
            />

            <p
              className="text-lg"
              dangerouslySetInnerHTML={markdownify(config.params.footer_description)}
            />

            <Social source={social.main} className="social-icons mt-14" />
          </div>

          {/* Right */}
          <div
            className="flex flex-col md:flex-row justify-between w-full xl:max-w-[560px] gap-10 lg:gap-0"
          >
            {
              footer.map((menu, i) => (
                <div key={`footer-menu-${i}`} className="w-full lg:max-w-[150px] flex flex-col gap-4">
                  <h6 className="font-semibold">{menu.title}</h6>
                  <ul className="flex flex-col gap-4">
                    {menu.children.map((link) => (
                      <li key={link.url}  >
                        <a href={link.url} className="text-default hover:text-primary">
                          {link.name}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              ))
            }
          </div>
        </div>

        {/* Legal Disclaimers */}
        <div className="mb-8 pt-6 border-t border-border">
          <div className="text-xs opacity-70 space-y-3">
            <p>
              <strong>Non-VASP Disclaimer:</strong> AURAS Pay is a non-custodial DLT platform licensed under DMCC. It does not provide any VARA-regulated services, including custody, exchange, payments, lending, or brokerage. All transactions occur directly between merchants and users.
            </p>
            <p>
              <strong>Disclaimer:</strong> Auras Pay provides blockchain-powered SaaS infrastructure for Web3 payments. We do not store, hold, trade, or manage digital assets on behalf of users.
            </p>
            <p>
              <strong>Licence Number:</strong> DMCC-975093
            </p>
            <p>
              Auras Pay is not a bank and not a payment service provider (PSP), or a financial institution. It operates solely as Distributed Ledger Technology (DLT) software platform and does not provide regulated financial services.
            </p>
            <p>
              All trademarks, trade names, and logos displayed on this website are the property of their respective owners and are used for identification purposes only.
            </p>
          </div>
        </div>

        {/* Bottom */}
        <div
          className="pt-6 border-t border-border flex flex-col-reverse md:flex-row justify-between"
        >
          <p
            className="opacity-80 [&>a]:underline"
            dangerouslySetInnerHTML={markdownify(config.params.copyright)}
          />

          <div className="flex gap-9 items-center justify-center">
            {
              footer_bottom.map((menu) => (
                <React.Fragment key={menu.url}>
                  <a href={menu.url} className="hover:text-primary">
                    {menu.name}
                  </a>
                  {menu !== footer_bottom[footer_bottom.length - 1] && (
                    <span className="w-px h-2 bg-default opacity-50" />
                  )}
                </React.Fragment>
              ))
            }
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
