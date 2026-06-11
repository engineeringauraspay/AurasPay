import SkewBadge from '@/components/SkewBadge';
import TeamCard from '@/components/TeamCard';
import ImageFallback from '@/helpers/ImageFallback';
import { getListPage } from '@/lib/contentParser';
import { markdownify } from '@/lib/utils/textConverter';
import CallToAction from '@/partials/CallToAction';
import Faq from '@/partials/Faq';
import KeyPointsSection from '@/partials/KeyPointsSection';
import SeoMeta from '@/partials/SeoMeta';
import { TTeam } from '@/types';

const Team = () => {
  const pageIndex = getListPage("team/-index.md") as TTeam;
  const { title, description, badge, members, cta_section, key_points_section } = pageIndex.frontmatter;

  return (
    <>
      <SeoMeta {...pageIndex.frontmatter} />

      <section className="section pb-0 relative overflow-hidden">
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
                  rotate="-rotate-6"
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

            <div
              className="w-full grid md:grid-cols-2 xl:grid-cols-4 gap-6"
              data-aos="fade-up-sm"
              data-aos-duration="1000"
            >
              {members.map((member) => <TeamCard key={member.name} member={member} />)}
            </div>
          </div>
        </div>
      </section>

      {
        cta_section.enable && (
          <section className="section">
            <div className="container">
              <div className="flex flex-col xl:flex-row gap-10 xl:gap-20 items-center">
                <article
                  data-aos="fade-right-sm"
                  data-aos-duration="1000"
                  className="flex-1 flex flex-col gap-5 md:gap-10 xl:gap-20 text-center xl:text-left"
                >
                  <p className="h3" dangerouslySetInnerHTML={markdownify(cta_section.description)} />

                  <div>
                    <h4 dangerouslySetInnerHTML={markdownify(cta_section.title)} />
                    <p
                      className="mt-2 mb-6"
                      dangerouslySetInnerHTML={markdownify(cta_section.subtitle)}
                    />
                    {cta_section.button.enable && (
                      <a
                        className="btn btn-primary w-fit"
                        href={cta_section.button.link}
                      >
                        {cta_section.button.label}
                      </a>
                    )}
                  </div>
                </article>

                <figure
                  className="flex-1"
                  data-aos="fade-left-sm"
                  data-aos-duration="1000"
                >
                  <ImageFallback
                    className="rounded-4xl object-cover h-[533px] w-[600px]"
                    src={cta_section.image}
                    alt="Optivus Team"
                    width={600}
                    height={533}
                  />
                </figure>
              </div>
            </div>
          </section>
        )
      }

      <KeyPointsSection keyPoints={key_points_section} />
      <Faq />
      <CallToAction />
    </>
  )
}

export default Team
