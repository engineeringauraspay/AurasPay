import SkewBadge from '@/components/SkewBadge';
import Steps from '@/components/Steps';
import { getListPage } from '@/lib/contentParser';
import { markdownify } from '@/lib/utils/textConverter';
import SeoMeta from '@/partials/SeoMeta';

const HowItWorks = () => {
  const pageIndex = getListPage("how-it-works/-index.md");

  const { title, description, badge, steps } = pageIndex.frontmatter;
  return (
    <>
      <SeoMeta {...pageIndex.frontmatter} />
      <section className="section pb-0 relative overflow-hidden">
        <div
          className="absolute top-0 inset-0 w-full h-[45%] bg-cover bg-center animate-horizontal-expand origin-center -z-10"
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

            <Steps steps={steps} />
          </div>
        </div>
      </section>
    </>
  )
}

export default HowItWorks;
