import SkewBadge from "@/layouts/components/SkewBadge";
import CallToAction from "@/layouts/partials/CallToAction";
import Faq from "@/layouts/partials/Faq";
import { getListPage } from "@/lib/contentParser";
import { markdownify } from "@/lib/utils/textConverter";
import SeoMeta from "@/partials/SeoMeta";
import Link from "next/link";

const PricingV1 = () => {
  const pageIndex = getListPage("pricing-v1/-index.md");
  const {
    title,
    description,
    badge,
    hero,
    single_plan,
    how_it_works,
    comparison,
    what_free_means,
    scale,
    api_feature,
    why_better,
    stats,
    faq,
    final_cta,
  } = pageIndex.frontmatter;

  return (
    <>
      <SeoMeta {...pageIndex.frontmatter} />
      
      {/* Hero Section */}
      <section className="section pt-25 md:pt-35 relative overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center animate-horizontal-expand origin-center -z-10"
          style={{ backgroundImage: "url(/images/icons/banner.svg)" }}
        />

        <div className="glow-layer left-[10%] top-40"></div>
        <div className="glow-layer left-[50%] top-10"></div>
        <div className="glow-layer -right-[30%] top-[30%]"></div>

        <div className="container">
          <div className="row justify-center">
            <div className="col-10 lg:col-8 text-center">
              <SkewBadge
                text={badge}
                bgColor="bg-primary"
                textColor="text-white"
                rotate="rotate-3"
                align="mx-auto"
              />

              <h1
                className="h1 lg:text-[7.25rem] font-medium leading-14 lg:leading-29 tracking-[-2px] mt-6 mb-4"
                data-aos="fade-up-sm"
                data-aos-duration="1000"
                dangerouslySetInnerHTML={markdownify(hero?.title || title)}
              />

              <p className="text-[120px] font-bold text-primary leading-none mb-6" data-aos="fade-up-sm">
                {hero?.subtitle}
              </p>

              <p
                className="text-xl leading-[34px] text-balance mb-8"
                data-aos="fade-up-sm"
                data-aos-duration="1000"
                dangerouslySetInnerHTML={markdownify(hero?.description || description)}
              />

              <div className="flex flex-wrap items-center justify-center gap-6">
                {hero?.primary_button?.enable && (
                  <Link
                    href={hero.primary_button.link}
                    className="btn btn-primary"
                    data-aos="fade-up-sm"
                  >
                    {hero.primary_button.label}
                  </Link>
                )}
                {hero?.secondary_button?.enable && (
                  <Link
                    href={hero.secondary_button.link}
                    className="btn btn-outline-primary"
                    data-aos="fade-up-sm"
                  >
                    {hero.secondary_button.label}
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Single Plan Section */}
      {single_plan && (
        <section className="section">
          <div className="container">
            <div className="row justify-center mb-12">
              <div className="col-10 lg:col-8 text-center">
                <SkewBadge
                  text={single_plan.badge}
                  bgColor="bg-tertiary"
                  textColor="text-text-dark"
                  rotate="-rotate-3"
                  align="mx-auto"
                />
                <h2 className="h2 mt-6" dangerouslySetInnerHTML={markdownify(single_plan.title)} />
              </div>
            </div>

            <div className="row justify-center">
              <div className="col-12 lg:col-10">
                <div className="border border-border bg-dark rounded-3xl p-8 md:p-12">
                  <div className="text-center mb-8">
                    <h3 className="h3 mb-4">{single_plan.plan_title}</h3>
                    <p className="text-5xl font-bold text-primary mb-2">
                      {single_plan.price} <span className="text-xl text-text-light">{single_plan.price_period}</span>
                    </p>
                    <p className="text-xl text-text-light">{single_plan.fee}</p>
                  </div>

                  <div className="grid md:grid-cols-2 gap-4 mb-8">
                    {single_plan.features?.map((feature: any, index: number) => (
                      <div key={index} className="flex items-start gap-3">
                        <span className="text-2xl">{feature.value.startsWith('✓') ? '✓' : '✗'}</span>
                        <div>
                          <p className="font-semibold">{feature.name}</p>
                          <p className="text-sm text-text-light/60">{feature.value}</p>
                        </div>
                      </div>
                    ))}
                  </div>

                  {single_plan.cta_button?.enable && (
                    <div className="text-center mb-6">
                      <Link href={single_plan.cta_button.link} className="btn btn-primary">
                        {single_plan.cta_button.label}
                      </Link>
                    </div>
                  )}

                  {single_plan.fine_print && (
                    <p className="text-sm text-text-light/60 text-center">{single_plan.fine_print}</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Stats Bar */}
      {stats && (
        <section className="section pt-0">
          <div className="container">
            <div className="grid grid-cols-2 md:grid-cols-5 gap-8">
              {stats.map((stat: any, index: number) => (
                <div key={index} className="text-center">
                  <p className="text-4xl font-bold text-primary mb-2">{stat.stat}</p>
                  <p className="text-sm text-text-light/60">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Why Better Section */}
      {why_better && (
        <section className="section">
          <div className="container">
            <div className="row justify-center mb-12">
              <div className="col-10 lg:col-8 text-center">
                <SkewBadge
                  text={why_better.badge}
                  bgColor="bg-secondary"
                  textColor="text-text-dark"
                  rotate="rotate-3"
                  align="mx-auto"
                />
                <h2 className="h2 mt-6" dangerouslySetInnerHTML={markdownify(why_better.title)} />
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-8">
              {why_better.points?.map((point: any, index: number) => (
                <div key={index} className="border border-border bg-dark rounded-2xl p-6">
                  <h4 className="h5 mb-3">{point.title}</h4>
                  <p className="text-text-light/80">{point.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      <Faq />
      <CallToAction />
    </>
  );
};

export default PricingV1;
