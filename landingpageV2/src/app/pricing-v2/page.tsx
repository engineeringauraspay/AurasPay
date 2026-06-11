import PricingCardV2 from '@/components/PricingCardV2';
import PricingTableMobileV2 from '@/components/PricingTableMobileV2';
import PricingTableV2 from '@/components/PricingTableV2';
import PricingToggle from '@/components/PricingToggle';
import SkewBadge from '@/components/SkewBadge';
import ImageFallback from '@/helpers/ImageFallback';
import { getListPage } from '@/lib/contentParser';
import { markdownify } from '@/lib/utils/textConverter';
import BlogSection from '@/partials/BlogSection';
import BrandPartners from '@/partials/BrandPartners';
import CallToAction from '@/partials/CallToAction';
import SeoMeta from '@/partials/SeoMeta';
import { TPricingV2 } from '@/types';

const PricingV2 = () => {
  const pricingIndex = getListPage("pricing-v2/-index.md") as TPricingV2;
  const { title, description, badge, pricing, comparison_section, testimonial } =
    pricingIndex.frontmatter;

  // Extract plan names from pricing plans array
  const planNames = {
    starter: pricing?.pricing_plans?.[0]?.name || "Starter",
    professional: pricing?.pricing_plans?.[1]?.name || "Professional",
    enterprise: pricing?.pricing_plans?.[2]?.name || "Enterprise",
    corporate: pricing?.pricing_plans?.[3]?.name || "Corporate",
  };
  return (
    <>
      <SeoMeta {...pricingIndex.frontmatter} />
      <section className="section relative overflow-hidden">
        {/* Background */}
        <div
          className="absolute top-0 inset-0 w-full h-[70%] bg-cover bg-center animate-horizontal-expand origin-center -z-10"
          style={{ backgroundImage: "url(/images/icons/banner.svg)" }}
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
                  rotate="rotate-6"
                  align="mx-auto"
                />

                <h2
                  data-aos="fade-up-sm"
                  data-aos-duration="1000"
                  className="h1 text-balance text-center"
                  dangerouslySetInnerHTML={markdownify(title)}
                />

                {
                  description && (
                    <p
                      className="text-balance text-center mt-4 mb-15"
                      data-aos="fade-up-sm"
                      data-aos-duration="1000"
                      dangerouslySetInnerHTML={markdownify(description)}
                    />
                  )
                }
              </div>
            </div>

            {/* Pricing Toggle */}
            <PricingToggle
              monthlyLabel={pricing.pricing_toggle.monthly_label}
              annuallyLabel={pricing.pricing_toggle.annually_label}
              annualDiscount={pricing.pricing_toggle.annual_discount}
            />

            {/* Pricing Grid */}
            <div
              className="grid md:grid-cols-2 lg:grid-cols-4 gap-6"
              data-aos="fade-up-sm"
              data-aos-duration="1000"
            >
              {
                pricing.pricing_plans.map((plan, index) => (
                  <PricingCardV2
                    key={plan.name}
                    name={plan.name}
                    description={plan.description}
                    price={plan.price}
                    popular={plan.popular}
                    features={plan.features}
                    button={plan.button}
                    index={index}
                  />
                ))
              }
            </div>
          </div>
        </div>
      </section>

      <BrandPartners
        text={"Trusted by thousands of clients worldwide"}
        paddingTop="pt-10"
        paddingBottom="pb-14"
      />
      {/* Compare Plans */}
      <section className="section pb-0">
        <div className="container">
          <div className="row justify-center">
            <div className="col-10 lg:col-8">
              <SkewBadge
                text={comparison_section.badge}
                bgColor="bg-quinary"
                textColor="text-text-dark"
                rotate="rotate-6"
                align="mx-auto"
              />

              <h2
                data-aos="fade-up-sm"
                data-aos-duration="1000"
                className="h1 text-balance text-center"
              >
                {comparison_section.title}
              </h2>

              <p
                className="text-balance text-center mt-4 mb-15"
                data-aos="fade-up-sm"
                data-aos-duration="1000"
              >
                {comparison_section.description}
              </p>
            </div>
          </div>

          {/* Pricing Plan Comparison Table */}
          <PricingTableV2
            features={comparison_section.comparison_table.features}
            planNames={planNames}
          />
          <PricingTableMobileV2
            features={comparison_section.comparison_table.features}
            planNames={planNames}
          />
        </div>
      </section>

      {/* Testimonial */}
      {
        testimonial.enable && (
          <section className="section">
            <blockquote className="container text-center md:text-left">
              <ImageFallback
                src="/images/icons/quat.svg"
                className="mx-auto md:mx-0"
                alt=""
                aria-hidden="true"
                width={48}
                height={48}
              />
              <h3
                className="h2 text-balance my-5 md:my-10"
                dangerouslySetInnerHTML={markdownify(testimonial.author.feedback)}
              />

              <div className="flex items-center gap-4 justify-center md:justify-start">
                <ImageFallback
                  src={testimonial.author.image}
                  alt={testimonial.author.name}
                  className="rounded-full w-14 h-14 border-[3px]"
                  width={56}
                  height={56}
                />
                <div>
                  <p className="font-semibold text-text-light">
                    {testimonial.author.name}
                  </p>
                  <p className="sm text-default">{testimonial.author.position}</p>
                </div>
              </div>
            </blockquote>
          </section>
        )
      }

      <BlogSection />
      <CallToAction />
    </>
  )
}

export default PricingV2
