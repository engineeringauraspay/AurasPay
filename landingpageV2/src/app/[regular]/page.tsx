import SkewBadge from "@/components/SkewBadge";
import MDXContent from "@/helpers/MDXContent";
import { getSinglePage } from "@/lib/contentParser";
import { markdownify } from "@/lib/utils/textConverter";
import SeoMeta from "@/partials/SeoMeta";
import { RegularPage } from "@/types";

// remove dynamicParams
export const dynamicParams = false;

// generate static params
export const generateStaticParams = () => {
  const getRegularPages = getSinglePage("pages");

  const regularPages = getRegularPages.map((page: RegularPage) => ({
    regular: page.slug,
  }));

  return regularPages;
};

// for all regular pages
const RegularPages = async (props: {
  params: Promise<{ regular: string }>;
}) => {
  const params = await props.params;
  const regularData = getSinglePage("pages");
  const data = regularData.filter(
    (page: RegularPage) => page.slug === params.regular,
  )[0];
  const { frontmatter, content } = data;

  return (
    <>
      <SeoMeta {...data.frontmatter} />
      <section className="section pb-0 relative overflow-hidden">
        <div
          className="absolute top-0 inset-0 w-full h-[20%] bg-cover bg-center animate-horizontal-expand origin-center -z-10"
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
                  text={frontmatter.badge}
                  bgColor="bg-quinary"
                  textColor="text-text-dark"
                  rotate="-rotate-6"
                  align="mx-auto"
                />

                <h2
                  data-aos="fade-up-sm"
                  data-aos-duration="1000"
                  className="h1 text-balance text-center"
                  dangerouslySetInnerHTML={markdownify(frontmatter.title)}
                />
              </div>
            </div>

            <div
              className="max-w-[900px] mx-auto mt-20 content"
              data-aos="fade-up-sm"
              data-aos-duration="1000"
            >
              <MDXContent content={content} />
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default RegularPages;
