import Counter from '@/components/Counter'
import SkewBadge from '@/components/SkewBadge'
import TeamCard from '@/components/TeamCard'
import ImageFallback from '@/helpers/ImageFallback'
import { getListPage } from '@/lib/contentParser'
import { markdownify } from '@/lib/utils/textConverter'
import BlogSection from '@/partials/BlogSection'
import BrandPartners from '@/partials/BrandPartners'
import CallToAction from '@/partials/CallToAction'
import SeoMeta from '@/partials/SeoMeta'
import { TAboutV1, TTeam } from '@/types'

const AboutV1 = () => {
  const aboutIndex = getListPage("about-v1/-index.md") as TAboutV1;

  const { title, badge, description, gallery, mission, team } = aboutIndex.frontmatter;

  const teamIndex = getListPage("team/-index.md") as TTeam;
  const featuredMembers = teamIndex.frontmatter.members?.filter(
    (member) => member.featured
  );

  return (
    <>
      <SeoMeta {...aboutIndex.frontmatter} />
      <section className="section pb-0 relative overflow-hidden">
        <div
          className="absolute top-0 inset-0 w-full h-[70%] bg-cover bg-center animate-horizontal-expand origin-center -z-10"
          style={{ backgroundImage: `url(/images/icons/banner.svg)` }}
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
                  bgColor="bg-secondary"
                  textColor="text-text-light"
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

            {
              gallery.enable && (
                <div data-aos="fade-up-sm" data-aos-duration="1000" className="mt-10">
                  <div className="flex flex-col lg:flex-row gap-5 md:gap-10 justify-center lg:max-w-[1140px]">
                    <h2
                      className="text-h3 lg:text-h1 text-center lg:text-left text-balance"
                      dangerouslySetInnerHTML={markdownify(gallery.title)}
                    />

                    <aside className="text-center lg:text-end w-full lg:max-w-[180px] flex gap-4 md:gap-10 flex-col md:flex-row lg:flex-col mx-auto justify-center">
                      {gallery.facts &&
                        gallery.facts.map((fact, i) => (
                          <div key={`${fact.label}-${i}`} className="mb-4 md:mb-10">
                            <h2 className="text-primary font-medium text-5xl md:text-6xl">
                              <Counter
                                target={fact.counter.target}
                                suffix={fact.counter.suffix}
                                prefix={fact.counter.prefix}
                                duration={1000}
                              />
                            </h2>
                            <p dangerouslySetInnerHTML={markdownify(fact.label)} />
                          </div>
                        ))}
                    </aside>
                  </div>

                  {/* Images  */}
                  <div className="grid md:grid-cols-2 gap-6 md:gap-10 items-center">
                    {gallery.images?.map((image, i) => (
                      <figure key={i} data-aos="fade-right-sm" data-aos-duration="1000">
                        <ImageFallback
                          className="rounded-3xl w-full h-auto"
                          src={image}
                          alt="Gallery Image"
                          height={700}
                          width={550}
                        />
                      </figure>
                    ))}
                  </div>
                </div>
              )
            }
          </div>
        </div>
      </section>
      <BrandPartners paddingTop="pt-[50px]" paddingBottom="pb-15" />

      {
        mission.enable && (
          <section className="section">
            <div className="container">
              <div className="flex flex-col lg:flex-row gap-8 lg:gap-16">
                <div
                  data-aos="fade-up-sm"
                  data-aos-duration="1000"
                  className="min-w-[355px] items-center md:items-start text-center lg:text-left"
                >
                  <SkewBadge
                    text="Mission"
                    bgColor="bg-tertiary"
                    textColor="text-text-dark"
                    rotate="-rotate-6"
                    align="mx-auto md:mx-0"
                  />
                  <h2 className="mt-4" dangerouslySetInnerHTML={markdownify(mission.title)} />
                </div>

                <div className="max-w-[722px] mx-auto lg:mx-left text-center lg:text-left">
                  <p
                    data-aos="fade-up-sm"
                    data-aos-duration="1000"
                    className="h6"
                    dangerouslySetInnerHTML={markdownify(mission.content)}
                  />
                </div>
              </div>

              {/* Rated cards */}
              <div className="mt-14 grid md:grid-cols-2 xl:grid-cols-4 gap-6 text-center xl:text-left">
                {mission.facts.map((fact, i) => (
                  <article
                    key={`${fact.label}-${i}`}
                    data-aos="fade-up-sm"
                    data-aos-duration="1000"
                    className="rounded-4xl border border-border bg-dark text-center xl:text-left px-6 py-14"
                  >
                    <h3 className="text-primary h1">
                      <Counter
                        target={fact.counter.target}
                        prefix={fact.counter.prefix}
                        suffix={fact.counter.suffix}
                      />
                    </h3>
                    <p dangerouslySetInnerHTML={markdownify(fact.label)} />
                  </article>
                ))}
              </div>
            </div>
          </section>
        )
      }

      {
        team.enable && (
          <section className="section">
            <div className="container" data-aos="fade-up-sm" data-aos-duration="1000">
              <div className="row justify-center">
                <div className="col-10 lg:col-8">
                  <SkewBadge
                    text={team.badge}
                    bgColor="bg-tertiary"
                    textColor="text-text-dark"
                    rotate="rotate-6"
                    align="mx-auto"
                  />

                  <h2
                    data-aos="fade-up-sm"
                    data-aos-duration="1000"
                    className="h1 text-balance text-center"
                    dangerouslySetInnerHTML={markdownify(team.title)}
                  />

                  <p
                    className="text-balance text-center mt-4 mb-15"
                    data-aos="fade-up-sm"
                    data-aos-duration="1000"
                    dangerouslySetInnerHTML={markdownify(team.content)}
                  />
                </div>
              </div>

              <div
                className="w-full grid md:grid-cols-2 xl:grid-cols-4 gap-6"
                data-aos="fade-up-sm"
                data-aos-duration="1000"
              >
                {featuredMembers.map((member) => (
                  <TeamCard key={member.name} member={member} />
                ))}
              </div>
            </div>
          </section>
        )
      }
      <BlogSection />
      <CallToAction />
    </>
  )
}

export default AboutV1;
