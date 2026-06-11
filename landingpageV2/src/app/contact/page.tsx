import SkewBadge from "@/components/SkewBadge";
import config from "@/config/config.json";
import { getListPage } from "@/lib/contentParser";
import { markdownify } from "@/lib/utils/textConverter";
import CallToAction from "@/partials/CallToAction";
import Faq from "@/partials/Faq";
import SeoMeta from "@/partials/SeoMeta";
import { TContact } from "@/types";

const Contact = async () => {
  const pageIndex = getListPage("contact/-index.md") as TContact;
  const { description, badge, title } = pageIndex.frontmatter;
  const { contact_form_action } = config.params;
  const { address, phone, email, working_hours } = config.contact;

  return (
    <>
      <SeoMeta {...pageIndex.frontmatter} />
      <section className="section pb-0 relative overflow-hidden">
        <div
          className="absolute top-0 inset-0 w-full h-[70%] bg-cover bg-center animate-horizontal-expand origin-center -z-10"
          style={{ backgroundImage: 'url("/images/icons/banner.svg")' }}
        >
        </div>

        {/* glow layers */}
        <div className="glow-layer left-[10%] top-40"></div>
        <div className="glow-layer left-[50%] top-10"></div>
        <div className="glow-layer -right-[30%] top-[30%]"></div>

        <div className="section pb-0">
          <div className="container">
            <div className="row justify-center">
              <div className="col-10 lg:col-8">
                <SkewBadge
                  text={badge}
                  bgColor="bg-quinary"
                  textColor="text-text-dark"
                  rotate="-rotate-6"
                  align="mx-auto"
                />

                <h2
                  data-aos="fade-up-sm"
                  data-aos-duration="1000"
                  className="h1 text-balance text-center"
                  dangerouslySetInnerHTML={markdownify(title)}
                />

                {description && (<p
                  className="text-balance text-center mt-4 mb-15"
                  data-aos="fade-up-sm"
                  data-aos-duration="1000"
                  dangerouslySetInnerHTML={markdownify(description)}
                />)}
              </div>
            </div>

            <div
              className="w-full mx-auto p-5 md:p-20 bg-dark rounded-4xl flex flex-col lg:flex-row gap-16 md:gap-34 border border-border"
              data-aos="zoom-in-sm"
              data-aos-duration="1000"
            >
              <div className="lg:max-w-[55%] flex flex-col gap-20">
                <div className="flex flex-col gap-2">
                  <h3 className="h6 text-default font-medium">Reach out to us</h3>
                  <a
                    href={`mailto:${email}`}
                    className="hover:underline h1 font-semibold text-text-light"
                  >
                    {email}
                  </a>
                </div>

                <div className="flex flex-col gap-10">
                  <div className="flex flex-col gap-2">
                    <h3 className="h5 text-primary">Headquarters:</h3>
                    <p className="h6">{address}</p>
                  </div>
                  <div className="flex flex-col gap-2">
                    <h3 className="h5 text-primary">Phone:</h3>
                    <a className="h6 hover:underline" href={`tel:${phone}`}>
                      {phone}
                    </a>
                  </div>

                  <div className="flex flex-col gap-2">
                    <h3 className="h5 text-primary">Working Hours:</h3>
                    <p className="h6 text-default">
                      {working_hours}
                    </p>
                  </div>
                </div>
              </div>

              <div className="lg:max-w-[45%] w-full mx-auto">
                <form
                  action={contact_form_action}
                  method="post"
                  className="flex flex-col w-full gap-11"
                >
                  <input type="hidden" name="_next" value="https://auraspay.com/contact?submitted=true" />
                  <input
                    type="text"
                    name="name"
                    placeholder="Full name *"
                    required
                    className="w-full p-0 pb-4 border-0 border-b border-border focus:outline-none focus:ring-0 transition duration-300 focus:border-b focus:border-tertiary bg-dark leading-7 text-text-light"
                    aria-label="Full name"
                    aria-required="true"
                  />
                  <input
                    type="text"
                    name="email"
                    placeholder="Email Address *"
                    required
                    className="w-full p-0 pb-4 border-0 border-b border-border focus:outline-none focus:ring-0 transition duration-300 focus:border-b focus:border-tertiary bg-dark leading-7 text-text-light"
                    aria-label="Email Address"
                    aria-required="true"
                  />
                  <input
                    type="number"
                    name="phone"
                    placeholder="Phone Number *"
                    required
                    className="w-full p-0 pb-4 border-0 border-b border-border focus:outline-none focus:ring-0 transition duration-300 focus:border-b focus:border-tertiary bg-dark leading-7 text-text-light"
                    aria-label="Phone Number"
                    aria-required="true"
                  />
                  <textarea
                    name="message"
                    placeholder="Message *"
                    rows={4}
                    required
                    className="w-full p-0 pb-4 border-0 border-b border-border focus:outline-none focus:ring-0 transition duration-300 focus:border-b focus:border-tertiary bg-dark leading-7 text-text-light"
                    aria-label="Message"
                    aria-required="true"></textarea>

                  <button type="submit" className="btn btn-secondary w-full">
                    Send Message
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Faq />
      <CallToAction />
    </>
  );
};

export default Contact;
