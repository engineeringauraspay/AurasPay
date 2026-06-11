import ArrowButton from '@/components/ArrowButton';
import SkewBadge from '@/components/SkewBadge';
import ImageFallback from '@/helpers/ImageFallback';
import { getListPage } from '@/lib/contentParser';
import { markdownify } from '@/lib/utils/textConverter';
import CallToAction from '@/partials/CallToAction';
import Faq from '@/partials/Faq';
import KeyPointsSection from '@/partials/KeyPointsSection';
import SeoMeta from '@/partials/SeoMeta';
import { TServices } from '@/types';

const Services = () => {
  const pageIndex = getListPage("services/-index.md") as TServices;
  const { badge, services, key_points_section, title, description } = pageIndex.frontmatter;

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
                  bgColor="bg-tertiary"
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

                {description && <p
                  className="text-balance text-center mt-4 mb-15"
                  data-aos="fade-up-sm"
                  data-aos-duration="1000"
                  dangerouslySetInnerHTML={markdownify(description)}
                />}
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-8">
              {
                services?.map((service) => (
                  <article
                    key={service.title}
                    className="card group relative rounded-3xl w-full max-w-[628px] h-[550px]"
                    data-aos="fade-up-sm"
                    data-aos-duration="1200"
                  >
                    <figure className="w-full h-full relative rounded-3xl">
                      <ImageFallback
                        src={service.image}
                        alt={service.title}
                        className="w-full h-full object-cover rounded-3xl"
                        width={628}
                        height={550}
                      />
                      <div className="absolute left-0 right-0 bottom-0 h-[220px] pointer-events-none z-10 rounded-3xl bg-linear-to-t from-black/70 to-transparent" />

                      <figcaption className="p-6 absolute top-0 flex flex-col justify-between h-full w-full z-20">
                        <div className="flex justify-between items-center w-full">
                          <ul className="flex flex-wrap items-center gap-2">
                            {service.categories?.map((category, i) => (
                              <li key={i} className="py-1 px-4 bg-white text-text-dark rounded-full">
                                {category}
                              </li>
                            ))}
                          </ul>
                          <ArrowButton link="/contact" />
                        </div>

                        <div className="space-y-2">
                          <h3 dangerouslySetInnerHTML={markdownify(service.title)} />
                          <p dangerouslySetInnerHTML={markdownify(service.content)} />
                        </div>
                      </figcaption>
                    </figure>
                  </article>
                ))
              }
            </div>
          </div>
        </div>
      </section>

      <KeyPointsSection keyPoints={key_points_section} />
      <Faq />
      <CallToAction />
    </>
  )
}

export default Services
