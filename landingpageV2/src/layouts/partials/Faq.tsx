
import FaqAccordionClient from "@/components/FaqAccordionClient";
import SkewBadge from "@/layouts/components/SkewBadge";
import { getListPage } from "@/lib/contentParser";
import { markdownify } from "@/lib/utils/textConverter";
import { TFaqs } from "@/types";



const Faq = () => {
  const sectionData = getListPage("sections/faqs.md") as TFaqs;
  if (!sectionData.frontmatter.enable) {
    return null;
  }
  const { title, badge, content, button, faqs } = sectionData.frontmatter;


  return (
    <section className="section">
      <div className="container">
        <div
          className="flex flex-col xl:flex-row items-start gap-5 md:gap-10 xl:gap-15"
        >
          {/* Left Side */}
          <div className="w-full xl:max-w-[594px] mx-auto xl:text-left text-center">
            <div>
              <SkewBadge
                text={badge}
                bgColor="bg-tertiary"
                textColor="text-text-dark"
                rotate="-rotate-6"
                align="max-lg:mx-auto lg:mr-auto"
              />

              <h2
                data-aos="fade-up-sm"
                data-aos-duration="1000"
                className="h1 text-balance"
                dangerouslySetInnerHTML={markdownify(title)}
              />

              <p
                className="text-balance mt-4 mb-15"
                data-aos="fade-up-sm"
                data-aos-duration="1000"
                dangerouslySetInnerHTML={markdownify(content)}
              />

              {
                button.enable && (
                  <a
                    data-aos="fade-up-sm"
                    data-aos-duration="1500"
                    className="btn btn-secondary"
                    rel="noopener noreferrer"
                    href={button.link}
                  >
                    {button.label}
                  </a>
                )
              }
            </div>
          </div>

          {/* Right Side: FAQ Accordion */}
          <div
            className="w-full xl:w-[600px] ml-auto"
            data-aos="fade-left-sm"
            data-aos-duration="1000"
          >
            {
              faqs?.map((faq, i) => (
                <div
                  key={faq.question ?? i}
                  role="button"
                  tabIndex={0}
                  aria-expanded="false"
                  aria-controls={`faq-answer-${i}`}
                  className="group p-6 rounded-2xl cursor-pointer transition-all duration-300 bg-transparent flex flex-col faq-item-fix"
                  data-faq-id={i}
                >
                  <div className="flex justify-between items-center">
                    <h6 dangerouslySetInnerHTML={markdownify(faq.question)} />
                    <span
                      className="toggle-icon text-text-light text-[32px] transition-all duration-300 rotate-0"
                      aria-hidden="true"
                    >
                      +
                    </span>
                  </div>

                  <p
                    id={`faq-answer-${i}`}
                    className="faq-answer overflow-hidden max-h-0 opacity-0 transition-[max-height,opacity] duration-[600ms,400ms] ease-in-out max-w-[482px]"
                    dangerouslySetInnerHTML={markdownify(faq.answer)}
                  />
                </div>
              ))
            }
          </div>
        </div>
      </div>
      <FaqAccordionClient />
    </section>
  )
}

export default Faq
