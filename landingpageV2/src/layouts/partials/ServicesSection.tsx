import ServiceCard from '@/components/ServiceCard';
import SkewBadge from '@/components/SkewBadge';
import { getListPage } from '@/lib/contentParser';
import { markdownify } from '@/lib/utils/textConverter';
import { THomepage, TServices } from '@/types';

const ServicesSection = () => {

  const homepage = getListPage("homepage/-index.md") as THomepage;
  const { services_section } = homepage.frontmatter;
  if (!services_section.enable) {
    return null;
  }

  const sectionData = getListPage("services/-index.md") as TServices;

  const featuredServices =
    sectionData.frontmatter.services
      ?.filter((service) => service.featured)
      .slice(0, 4) || [];

  return (
    <section data-aos="fade-up" data-aos-duration="1000" className="section">
      <div className="container">
        <div className="row justify-center mb-5 md:mb-10 lg:mb-20 text-center">
          <div className="col-10 lg:col-8">
            <SkewBadge
              text={services_section.badge}
              bgColor="bg-primary"
              textColor="text-text-dark"
              align="mx-auto"
              rotate="-rotate-6"
            />

            <h2
              data-aos="fade-up-sm"
              data-aos-duration="1000"
              className="h1 text-balance text-center"
              dangerouslySetInnerHTML={markdownify(services_section.title)}
            />

            <p
              className="text-balance text-center mt-4 mb-15"
              data-aos="fade-up-sm"
              data-aos-duration="1000"
              dangerouslySetInnerHTML={markdownify(services_section.content)}
            />

            {
              services_section.button.enable && (
                <a
                  data-aos="fade-up"
                  data-aos-duration="1000"
                  className="btn btn-secondary"
                  rel="noopener noreferrer"
                  href={services_section.button.link}
                >
                  {services_section.button.label}
                </a>
              )
            }
          </div>
        </div>


        {/* CARDS */}
        <div className="flex flex-col lg:flex-row gap-6 overflow-hidden">
          {
            featuredServices.map((service, index) => <ServiceCard service={service} index={index} key={`${service.title} - ${index}`} />)
          }
        </div>
      </div>
    </section>
  )
}

export default ServicesSection
