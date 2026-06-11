import Counter from '@/components/Counter';
import SkewBadge from '@/components/SkewBadge';
import TeamCard from '@/components/TeamCard';
import ImageFallback from '@/helpers/ImageFallback';
import { getListPage } from '@/lib/contentParser';
import { markdownify } from '@/lib/utils/textConverter';
import CallToAction from '@/partials/CallToAction';
import SeoMeta from '@/partials/SeoMeta';
import { TAboutV2, TTeam } from '@/types';

const AboutV2 = () => {
  const aboutIndex = getListPage("about-v2/-index.md") as TAboutV2;

  const {
    title,
    badge,
    image,
    description,
    key_points_section,
    contact,
    mission,
    metrics,
    team,
  } = aboutIndex.frontmatter;

  const teamIndex = getListPage("team/-index.md") as TTeam;
  const featuredMembers = teamIndex.frontmatter.members?.filter(
    (member) => member.featured
  );

  return (
    <>
      <SeoMeta {...aboutIndex.frontmatter} />

      <section className="section relative overflow-hidden">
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
            <div data-aos="fade-up-sm" data-aos-duration="1000">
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
                image && (
                  <ImageFallback
                    src={image}
                    className="rounded-3xl block lg:rounded-4xl h-[618px] object-cover w-full"
                    height={618}
                    width={1200}
                    alt={title}
                  />
                )
              }

              {
                contact.enable && (
                  <div
                    data-aos="fade-up-sm"
                    data-aos-duration="1000"
                    className="mt-10 flex flex-col xl:flex-row gap-5 md:gap-10 xl:gap-20 items-center justify-center text-center md:text-left"
                  >
                    <div className="text-center xl:text-left">
                      <h3
                        className="xl:max-w-[495px] mb-5 md:mb-10"
                        dangerouslySetInnerHTML={markdownify(contact.title)}
                      />
                      {contact.button.enable && (
                        <a href={contact.button.link} className="btn btn-secondary">
                          {contact.button.label}
                        </a>
                      )}
                    </div>

                    <div className="xl:max-w-[612px] text-center xl:text-left">
                      <p className="h6" dangerouslySetInnerHTML={markdownify(contact.content)} />
                    </div>
                  </div>
                )
              }
            </div>
          </div>
        </div>
      </section>

      {/* key points section  */}
      {
        key_points_section.enable && (
          <section className="section pb-0">
            <div className="container">
              <div className="row justify-center">
                <div className="col-10 lg:col-8">
                  <SkewBadge
                    text={key_points_section.badge}
                    bgColor="bg-tertiary"
                    textColor="text-text-dark"
                    rotate="rotate-6"
                    align="mx-auto"
                  />
                  <h2
                    data-aos="fade-up-sm"
                    data-aos-duration="1000"
                    className="h1 text-balance text-center"
                    dangerouslySetInnerHTML={markdownify(key_points_section.title)}
                  />

                  <p
                    className="text-balance text-center mt-4 mb-15"
                    data-aos="fade-up-sm"
                    data-aos-duration="1000"
                    dangerouslySetInnerHTML={markdownify(key_points_section.content)}
                  />
                </div>
              </div>

              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {key_points_section.points?.map((point, i) => (
                  <div
                    key={`${point.title}-${i}`}
                    data-aos="fade-up-sm"
                    data-aos-duration="1000"
                    className="rounded-4xl border border-border p-10 bg-dark space-y-4"
                  >
                    <ImageFallback
                      className="block"
                      src={point.image}
                      alt=""
                      width={60}
                      height={60}
                      aria-hidden="true"
                    />
                    <h3 className="h5" dangerouslySetInnerHTML={markdownify(point.title)} />
                    <p className="text-balance" dangerouslySetInnerHTML={markdownify(point.content)} />
                  </div>
                ))}
              </div>
            </div>
          </section>
        )
      }

      {/* Mission and Vision */}
      {
        mission.enable && (
          <section className="section pb-0">
            <div className="container">
              <div className="flex flex-col xl:flex-row items-center gap-10 md:gap-20">
                <figure
                  className="flex-1"
                  data-aos="fade-right-sm"
                  data-aos-duration="1000"
                >
                  <ImageFallback
                    src={mission.image}
                    className="block h-[532px] w-full object-cover rounded-4xl"
                    height={532}
                    width={593}
                    alt="Mission"
                  />
                </figure>

                <div
                  data-aos="fade-left-sm"
                  data-aos-duration="1000"
                  className="flex-1 text-center xl:text-left"
                >
                  <h2 className="mb-6 xl:mb-10" dangerouslySetInnerHTML={markdownify(mission.title)} />
                  <p className="h6" dangerouslySetInnerHTML={markdownify(mission.content)} />

                  <aside className="flex flex-wrap gap-5 md:gap-10 text-center xl:text-left max-xl:justify-center mt-10">
                    {mission.counters?.map((fact, i) => (
                      <div key={`${fact.label}-${i}`}>
                        <h3 className="h1">
                          <Counter
                            target={fact.target}
                            suffix={fact.suffix}
                            prefix={fact.prefix}
                            duration={1000}
                          />
                        </h3>
                        <p dangerouslySetInnerHTML={markdownify(fact.label)} />
                      </div>
                    ))}
                  </aside>
                </div>
              </div>
            </div>
          </section>
        )
      }

      {/* Metrics */}
      {
        metrics.enable && (
          <section className="section">
            <div className="container">
              <div
                className="flex max-xl:flex-col gap-5 md:gap-10 justify-between"
                data-aos="fade-up-sm"
                data-aos-duration="1000"
              >
                <div
                  className="text-center xl:text-left"
                  data-aos="fade-right-sm"
                  data-aos-duration="1000"
                >
                  <SkewBadge
                    text={metrics.badge}
                    bgColor="bg-quinary"
                    textColor="text-text-dark"
                    rotate="-rotate-6"
                    align="mx-auto xl:mx-0"
                  />

                  <h2 className="h1" dangerouslySetInnerHTML={markdownify(metrics.title)} />

                  <p
                    className="text-balance text-center mt-4 mb-15"
                    dangerouslySetInnerHTML={markdownify(metrics.content)}
                  />

                  {metrics.button.enable && (
                    <a href={metrics.button.link} className="btn btn-secondary">
                      {metrics.button.label}
                    </a>
                  )}
                </div>

                <div
                  data-aos="fade-left-sm"
                  data-aos-duration="1000"
                  className="grid md:grid-cols-2 gap-6 text-center xl:text-left"
                >
                  {metrics.counters?.map((metric, i) => (
                    <article key={`${metric.label}-${i}`} className="p-10 rounded-4xl bg-dark">
                      <p className="h1 font-medium text-primary">
                        <Counter
                          target={metric.target}
                          suffix={metric.suffix}
                          prefix={metric.prefix}
                        />
                      </p>
                      <p dangerouslySetInnerHTML={markdownify(metric.label)} />
                    </article>
                  ))}
                </div>
              </div>
            </div>
          </section>
        )
      }

      {/* Team */}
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

      <CallToAction />
    </>
  )
}

export default AboutV2
