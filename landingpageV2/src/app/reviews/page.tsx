import ReviewCard from '@/components/ReviewCard';
import SkewBadge from '@/components/SkewBadge';
import { getListPage } from '@/lib/contentParser';
import { markdownify } from '@/lib/utils/textConverter';
import BlogSection from '@/partials/BlogSection';
import CallToAction from '@/partials/CallToAction';
import SeoMeta from '@/partials/SeoMeta';
import { TReviews } from '@/types';

const Reviews = () => {
  const pageIndex = getListPage("reviews/-index.md") as TReviews;
  const { title, description, badge, reviews } = pageIndex.frontmatter;
  return (
    <>
      <SeoMeta {...pageIndex.frontmatter} />

      <section className="section pb-0 relative overflow-hidden">
        <div
          className="absolute top-0 inset-0 w-full h-[40%] bg-cover bg-center animate-horizontal-expand origin-center -z-10"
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
            <div className="grid md:grid-cols-2 gap-6">
              {reviews?.map((review) => <ReviewCard review={review} key={review.name} />)}
            </div>
          </div>
        </div>
      </section>

      <BlogSection />
      <CallToAction />
    </>
  )
}

export default Reviews;
