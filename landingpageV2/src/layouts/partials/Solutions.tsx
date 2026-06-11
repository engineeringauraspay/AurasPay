import ArrowButton from '@/components/ArrowButton';
import Counter from '@/components/Counter';
import SkewBadge from '@/components/SkewBadge';
import ImageFallback from '@/helpers/ImageFallback';
import { getListPage } from '@/lib/contentParser';
import { markdownify } from '@/lib/utils/textConverter';
import { THomepage } from '@/types';
import React from 'react';

const Solutions = () => {
  const homepage = getListPage("homepage/-index.md") as THomepage;

  if (!homepage.frontmatter.solutions_section.enable) {
    return null;
  }

  const { title, badge, left_content, middle_content, right_content } =
    homepage.frontmatter.solutions_section;

  return (
    <section id="solutions" className="section">
      <div className="container">
        <div className="row justify-center">
          <div className="col-10 lg:col-8">
            <SkewBadge
              text={badge}
              bgColor="bg-tertiary"
              textColor="text-text-dark"
              align="mx-auto"
              rotate="-rotate-6"
            />

            <h2
              data-aos="fade-up-sm"
              data-aos-duration="1000"
              className="h1 text-balance mb-15 lg:mb-25 text-center"
              dangerouslySetInnerHTML={markdownify(title)}
            />
          </div>
        </div>

        <div
          className="flex flex-col md:flex-wrap lg:flex-row justify-between items-center gap-10"
        >
          {/* Left Content */}
          <div
            data-aos="fade-right-sm"
            data-aos-duration="1000"
            className="max-w-[380px] text-center md:text-left w-full max-md:mx-auto"
          >
            {left_content.logo && (
              <ImageFallback
                src={left_content.logo}
                alt={left_content.title}
                className="mx-auto lg:mx-0 mb-8 lg:mb-12"
                width={176}
                height={32}
              />
            )}

            <h3
              className="h5 leading-9 text-balance mb-5 lg:mb-10"
              dangerouslySetInnerHTML={markdownify(left_content.title)}
            />

            <p dangerouslySetInnerHTML={markdownify(left_content.content)} />

            {
              left_content.button.enable && (
                <a
                  data-aos="fade-up-sm"
                  data-aos-duration="1000"
                  href={left_content.button.link}
                  className="btn btn-primary mt-5 md:mt-10 xl:mt-20"
                >
                  {left_content.button.label}
                </a>
              )
            }
          </div>

          {/* Middle Content */}
          <figure
            data-aos="zoom-in-sm"
            data-aos-duration="1000"
            className="max-w-[420px] w-full relative overflow-hidden rounded-[40px] group"
          >
            <ImageFallback
              src={middle_content.image}
              alt={middle_content.title}
              aria-label={middle_content.title}
              className="w-full object-cover rounded-3xl"
              width={420}
              height={500}
            />

            <figcaption className="absolute top-0 p-8 w-full flex justify-between">
              <div>
                <h5
                  className="text-text-light text-balance leading-7"
                  dangerouslySetInnerHTML={markdownify(middle_content.title)}
                />
                <p
                  className="mt-2 text-text-light/60"
                  dangerouslySetInnerHTML={markdownify(middle_content.content)}
                />
              </div>

              {
                middle_content.arrow_button.enable && (
                  <div>
                    <ArrowButton link={middle_content.arrow_button.link} />
                  </div>
                )
              }
            </figcaption>

            {/* Animated floating card  */}
            {
              middle_content.floating_card.enable && (
                <div
                  className="absolute bottom-6 left-6 bg-white text-text-dark p-4 rounded-2xl max-w-[180px]"
                  style={{ animation: "float-diagonal 10s ease-in-out infinite" }}
                >
                  <h6
                    className="font-semibold text-text-dark mb-1"
                    dangerouslySetInnerHTML={markdownify(middle_content.floating_card.title)}
                  />
                  <p
                    className="text-text-dark/60 mb-4"
                    dangerouslySetInnerHTML={markdownify(middle_content.floating_card.content)}
                  />

                  <p className="h3 font-bold bg-primary rounded-2xl text-center p-2 text-white">
                    <Counter
                      target={middle_content.floating_card.counter.target}
                      prefix={middle_content.floating_card.counter.prefix}
                      suffix={middle_content.floating_card.counter.suffix}
                    />
                  </p>
                </div>
              )
            }
          </figure>

          {/* Right Content */}
          <div
            data-aos="fade-left-sm"
            data-aos-duration="1000"
            className="w-full flex flex-col xl:flex-col md:flex-row lg:flex-row md:max-w-full xl:max-w-[302px] xl:gap-15"
          >
            {
              right_content?.items?.map((item) => (
                <React.Fragment key={item.title}>
                  <div className="p-4">
                    <div className="w-14 h-14 bg-dark rounded-full flex items-center justify-center">
                      <ImageFallback
                        src={item.icon}
                        alt=""
                        aria-hidden="true"
                        width={24}
                        height={24}
                        className="brightness-0 saturate-100 invert-[0.4] sepia-[1] saturate-[5] hue-rotate-[180deg]"
                        style={{ filter: 'brightness(0) saturate(100%) invert(40%) sepia(93%) saturate(1352%) hue-rotate(187deg) brightness(97%) contrast(97%)' }}
                      />
                    </div>
                    <h5 className="my-4" dangerouslySetInnerHTML={markdownify(item.title)} />
                    <p className="text-balance" dangerouslySetInnerHTML={markdownify(item.content)} />
                  </div>
                  {item !== right_content.items[right_content.items.length - 1] && (
                    <hr className="text-default opacity-20" />
                  )}
                </React.Fragment>
              ))
            }
          </div>
        </div>
      </div>
    </section>
  )
}

export default Solutions
