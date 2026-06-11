"use client";

import SkewBadge from '@/layouts/components/SkewBadge';
import ImageFallback from '@/layouts/helpers/ImageFallback';
import { markdownify } from '@/lib/utils/textConverter';
import { TBlog } from '@/types';
import "swiper/css";
import "swiper/css/pagination";
import { Autoplay, Pagination } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";

type Props = {
  featuredSection: TBlog['frontmatter']['featured_section'];
  sortedPosts: TBlog[];
}

const BlogSlider = ({ featuredSection, sortedPosts }: Props) => {
  return (
    <section className="section pb-0 relative overflow-hidden">
      {/* Background */}
      <div
        className="absolute top-0 inset-0 w-full h-[70%] bg-cover bg-center animate-horizontal-expand origin-center -z-10"
        style={{ backgroundImage: "url(/images/icons/banner.svg)" }}
      >
      </div>

      {/* glow layers */}
      <div className="glow-layer left-[10%] top-40"></div>
      <div className="glow-layer left-[50%] top-10"></div>
      <div className="glow-layer -right-[30%] top-[30%]"></div>

      <div className="section">
        <div className="container">
          {/* Featured Posts Carousel */}
          {featuredSection &&
            featuredSection.enable && (
              <>
                <div className="row justify-center">
                  <div className="col-10 lg:col-8">
                    <SkewBadge
                      text={featuredSection.badge}
                      bgColor="bg-quinary"
                      textColor="text-text-dark"
                      rotate="rotate-6"
                      align="mx-auto"
                    />

                    {featuredSection.title && (
                      <h2
                        data-aos="fade-up-sm"
                        data-aos-duration="1000"
                        className="h1 text-balance text-center mb-10"
                        dangerouslySetInnerHTML={markdownify(featuredSection.title)}
                      />
                    )}
                  </div>
                </div>

                <div
                  className="w-full relative cursor-pointer"
                  data-aos="zoom-in-sm"
                  data-aos-duration="1000"
                >
                  <Swiper
                    slidesPerView={1}
                    spaceBetween={30}
                    loop={true}
                    autoplay={{
                      delay: 5000,
                      disableOnInteraction: false,
                    }}
                    pagination={{
                      el: ".blog-carousel-pagination",
                      clickable: true,
                    }}
                    modules={[Autoplay, Pagination]}
                    breakpoints={{
                      768: {
                        slidesPerView: 1,
                      },
                    }}
                    className="blog-carousel"
                  >
                    {sortedPosts.slice(0, 3).map((post) => {
                      const { title, description, image, categories } =
                        post.frontmatter;
                      return (
                        <SwiperSlide key={post.slug} className="rounded-3xl overflow-hidden h-[550px] flex justify-center items-center relative">
                          <figure className="relative">
                            <ImageFallback
                              className="h-[550px] w-full object-cover rounded-3xl"
                              src={image}
                              alt={title}
                              height={550}
                              width={800}
                            />
                            <div className="absolute bottom-0 left-0 right-0 h-38 bg-linear-to-t from-black/90 via-black/60 to-transparent rounded-b-3xl" />
                          </figure>

                          <ul className="absolute top-5 left-6 flex flex-wrap gap-2">
                            {categories?.map((category: string, i: number) => (
                              <li key={`${category}-${i}`} className="bg-white px-4 py-1 rounded-full text-text-dark w-fit text-center">
                                {category}
                              </li>
                            ))}
                          </ul>

                          <div className="absolute bottom-10 left-10 max-w-[800px]">
                            <h3 className="h2" dangerouslySetInnerHTML={markdownify(title)} />
                            {description && <p
                              className="text-text-light/90 mt-2 mb-7"
                              dangerouslySetInnerHTML={markdownify(description)}
                            />}
                            <a
                              className="btn w-fit btn-secondary mx-0"
                              href={`/blog/${post.slug}`}
                            >
                              Read full blog
                            </a>
                          </div>
                        </SwiperSlide>
                      );
                    })}
                  </Swiper>

                  {/* Pagination dots */}
                  <div className="blog-carousel-pagination mt-6 text-center" />
                </div>
              </>
            )
          }
        </div>
      </div>
    </section>
  )
}

export default BlogSlider
