"use client";

import Counter from "@/layouts/components/Counter";
import SkewBadge from "@/layouts/components/SkewBadge";
import ImageFallback from "@/layouts/helpers/ImageFallback";
import { markdownify } from "@/lib/utils/textConverter";
import { TTestimonial } from "@/types";
import "swiper/css";
import "swiper/css/pagination";
import { Autoplay, Pagination } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";


const Testimonials = ({ data }: { data: TTestimonial }) => {

  if (!data.frontmatter.enable) {
    return null;
  }
  const { badge, title, content, testimonials, facts } = data.frontmatter;

  return (
    <section className="section" data-aos="fade-up" data-aos-duration="1000">
      <div className="container">
        <div className="row justify-center">
          <div className="col-11 lg:col-7">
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

            <p
              className="text-balance text-center mt-4 mb-15"
              data-aos="fade-up-sm"
              data-aos-duration="1000"
              dangerouslySetInnerHTML={markdownify(content)}
            />
          </div>
        </div>

        <div className="flex flex-wrap lg:flex-nowrap gap-10 lg:gap-8 justify-center">
          {/* Swiper slider on left */}
          <div
            data-aos="fade-right-sm"
            data-aos-duration="1000"
            className="w-full lg:w-[75%]"
          >
            <Swiper
              modules={[Pagination, Autoplay]}
              spaceBetween={24}
              loop={true}
              autoplay={{
                delay: 2500,
                disableOnInteraction: false,
              }}
              pagination={{
                el: ".swiper-pagination",
                type: "bullets",
                clickable: true,
              }}
              breakpoints={{
                768: {
                  slidesPerView: 1,
                },
              }}
              className="testimonial-slider h-full rounded-3xl"
            >
              {
                testimonials?.map((testimonial, i) => (
                  <SwiperSlide key={i} className="py-10 px-8 md:px-10 md:py-15 border border-border bg-dark rounded-3xl cursor-pointer">
                    <div className="flex flex-col gap-6">
                      {/* Stars Rating */}
                      <div
                        className="stars"
                        style={{ "--rating": testimonial.rating } as any}
                        aria-label="Rating from the reviewer"
                      />

                      <div className="flex flex-col gap-4">
                        <h5 dangerouslySetInnerHTML={markdownify(testimonial.content)} />
                      </div>
                      <div className="flex items-center gap-4">
                        <ImageFallback
                          src={testimonial.avatar}
                          alt="avatar"
                          className="rounded-full border-[3px]"
                          width={56}
                          height={56}
                        />
                        <div className="flex flex-col">
                          <span className="font-semibold">{testimonial.name}</span>
                          <span className="sm text-default">
                            {testimonial.designation}
                          </span>
                        </div>
                      </div>
                    </div>
                  </SwiperSlide>
                ))
              }
            </Swiper>
            {/* Pagination dots */}
            <div className="swiper-pagination"></div>
          </div>

          {/* Facts & Numbers on right */}
          <div
            data-aos="fade-left-sm"
            data-aos-duration="1000"
            id="right-facts"
            className="lg:w-[25%] bg-primary rounded-3xl p-8 flex flex-col justify-between text-text-dark text-center lg:text-left"
          >
            <h6
              className="font-semibold text-text-dark"
              dangerouslySetInnerHTML={markdownify(facts.title)}
            />
            <div>
              <p className="h1 font-bold">
                <Counter
                  target={facts.counter.target}
                  suffix={facts.counter.suffix || ""}
                  prefix={facts.counter.prefix || ""}
                />
              </p>
              <p
                className="text-text-dark/80"
                dangerouslySetInnerHTML={markdownify(facts.counter.text)}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Testimonials;
