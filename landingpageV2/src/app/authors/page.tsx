import AuthorCard from "@/components/AuthorCard";
import SkewBadge from "@/components/SkewBadge";
import { getListPage, getSinglePage } from "@/lib/contentParser";
import { markdownify } from "@/lib/utils/textConverter";
import SeoMeta from "@/partials/SeoMeta";
import { TAuthors } from "@/types";

const Authors = () => {
  const authorIndex = getListPage("authors/-index.md") as TAuthors;
  const authors = getSinglePage("authors") as TAuthors[];

  return (
    <>
      <SeoMeta {...authorIndex.frontmatter} />
      <section className="section pb-0 relative overflow-hidden">
        {/* Background */}
        <div
          className="absolute top-0 inset-0 w-full h-[30%] bg-cover bg-center animate-horizontal-expand origin-center -z-10"
          style={{ backgroundImage: `url(/images/icons/banner.svg)` }}
        >
        </div>

        {/* glow layers */}
        <div className="glow-layer left-[10%] top-40" ></div>
        <div className="glow-layer left-[50%] top-10"></div>
        <div className="glow-layer -right-[30%] top-[30%]"></div>

        <div className="section">
          <div className="container">
            <div className="row justify-center">
              <div className="col-10 lg:col-8">
                {
                  authorIndex.frontmatter.badge && (
                    <SkewBadge
                      text={authorIndex.frontmatter.badge}
                      bgColor="bg-quinary"
                      textColor="text-text-dark"
                      rotate="rotate-6"
                      align="mx-auto"
                    />
                  )
                }

                <h1
                  data-aos="fade-up-sm"
                  data-aos-duration="1000"
                  className="h1 text-balance text-center"
                  dangerouslySetInnerHTML={markdownify(authorIndex.frontmatter.title)}
                />

                {
                  authorIndex.frontmatter.description && (
                    <p
                      className="text-balance text-center mt-4"
                      data-aos="fade-up-sm"
                      data-aos-duration="1000"
                      dangerouslySetInnerHTML={markdownify(authorIndex.frontmatter.description)}
                    />
                  )
                }
              </div>
            </div>
          </div>
        </div>
      </section >

      {/* Authors Grid */}
      <section className="section pt-0" >
        <div className="container">
          <div className="row justify-center">
            {
              authors.map((author) => (
                <div key={author.slug} className="md:col-6 lg:col-4">
                  <AuthorCard data={author} />
                </div>
              ))
            }
          </div>
        </div>
      </section>
    </>
  );
};

export default Authors;
