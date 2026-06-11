import Counter from '@/layouts/components/Counter';
import ScanLightAnimation from '@/layouts/components/ScanLightAnimation';
import VideoModal from '@/layouts/components/VideoModal';
import ImageFallback from '@/layouts/helpers/ImageFallback';
import { getListPage } from '@/lib/contentParser';
import { markdownify } from '@/lib/utils/textConverter';
import { THomepage } from '@/types';

const Banner = () => {
  const homepage = getListPage("homepage/-index.md") as THomepage;
  const { banner, badge, facts } = homepage.frontmatter.hero_section;

  return (
    <section className="section pt-25 md:pt-35 relative overflow-hidden">
      <div
        className="absolute inset-0 bg-cover bg-center animate-horizontal-expand origin-center -z-10"
        style={{ backgroundImage: "url(/images/icons/banner.svg)" }}
      >
      </div>

      {/* glow layers */}
      <div className="glow-layer left-[10%] top-40"></div>
      <div className="glow-layer left-[50%] top-10"></div>
      <div className="glow-layer -right-[30%] top-[30%]"></div>

      <div className="container">
        {/* Badge  */}
        {
          badge.enable && (
            <aside
              data-aos="zoom-in-sm"
              data-aos-duration="1000"
              className="py-3 px-4 bg-dark max-w-fit mx-auto rounded-lg mb-6 border border-border"
            >
              <figure className="flex items-center gap-5">
                <ImageFallback
                  className="w-5 h-7"
                  src="/images/icons/medal.svg"
                  width={20}
                  height={28}
                  alt=""
                  aria-hidden="true"
                  style={{ animation: "pulse-shadow 2s ease-in-out infinite" }}
                />
                <figcaption>
                  <p className="text-[10px]" dangerouslySetInnerHTML={markdownify(badge.platform)} />
                  <p className="text-base">
                    <strong dangerouslySetInnerHTML={markdownify(badge.title)} />
                  </p>
                </figcaption>
              </figure>
            </aside>
          )
        }

        <div className="row">
          <div className="col-10 lg:col-8 mx-auto text-center">
            <h1
              className="h1 lg:text-[7.25rem] font-medium leading-14 lg:leading-29 tracking-[-2px] text-center mb-6"
              data-aos="fade-up-sm"
              data-aos-duration="1000"
              dangerouslySetInnerHTML={markdownify(banner.title)}
            />

            <p
              data-aos="fade-up-sm"
              data-aos-duration="1000"
              className="text-xl leading-[34px] text-balance"
              dangerouslySetInnerHTML={markdownify(banner.content)}
            />
          </div>
        </div>

        {/* Button Group with Modal */}
        <div className="flex flex-wrap items-center justify-center gap-6 mt-8">
          {/* Get Started Now */}
          {
            banner.button.enable && (
              <a
                data-aos="fade-up-sm"
                data-aos-duration="1200"
                className="btn btn-primary"
                rel="noopener noreferrer"
                href={banner.button.link}
              >
                {banner.button.label}
              </a>
            )
          }

          {
            banner.video_button.enable && (
              <VideoModal
                videoId={banner.video_button.yt_id}
                buttonText={banner.video_button.label}
              />
            )
          }
        </div>

        {
          facts.enable && (
            <div
              data-aos="fade-up-sm"
              data-aos-duration="1000"
              className="flex flex-wrap justify-center gap-5 mt-20"
            >
              {/* Chart Card  */}
              <div className="border border-border bg-dark rounded-3xl flex flex-col gap-2 justify-between lg:min-w-[320px] lg:max-w-[320px] grow shrink lg:h-[467px]">
                <div className="w-full mx-auto p-8">
                  <p
                    className="text-text-light/60 text-sm"
                    dangerouslySetInnerHTML={markdownify(facts.first_part.title)}
                  />
                  <p
                    className="h5 text-text-light leading-7 font-medium mt-1"
                    dangerouslySetInnerHTML={markdownify(facts.first_part.content)}
                  />
                </div>

                <div className="w-full md:h-[350px] flex flex-col items-center justify-start bg-gradient-to-b from-dark to-body p-4">
                  <ImageFallback
                    src="/images/Growth.png"
                    alt="Growth Chart"
                    width={320}
                    height={350}
                    className="w-full h-full object-contain object-top"
                  />
                </div>
              </div>

              {/* Face Scan Card */}
              <div className="relative overflow-hidden rounded-3xl border border-border h-[478px] lg:h-[467px] lg:min-w-[320px] lg:max-w-[320px] grow shrink -z-10">
                <figure>
                  <ImageFallback
                    src={facts.face_scan_part.image}
                    alt=""
                    aria-hidden="true"
                    className="w-full h-[478px] object-cover"
                    height={478}
                    width={320}
                  />

                  <figcaption className="absolute max-w-64 top-4 left-1/2 -translate-x-1/2 z-20">
                    <div className="flex items-center gap-2">
                      <p className="text-[28px] font-extrabold tracking-[-1px] text-text-dark">
                        <Counter
                          target={facts.face_scan_part.counter.target}
                          suffix={facts.face_scan_part.counter.suffix}
                          prefix={facts.face_scan_part.counter.prefix}
                          className="counter"
                        />
                      </p>
                      <p
                        className="text-xs text-text-dark opacity-[0.6] leading-3.5"
                        dangerouslySetInnerHTML={markdownify(facts.face_scan_part.content)}
                      />
                    </div>
                  </figcaption>
                </figure>

                <ScanLightAnimation />

                <div className="absolute bottom-0 w-full h-24 bg-gradient" />

                <div className="absolute bottom-0 pb-4 w-full h-[158px] bg-gradient flex justify-center items-end">
                  <div className="text-center">
                    <p
                      className="text-text-dark h5 font-bold"
                      dangerouslySetInnerHTML={markdownify(facts.face_scan_part.title)}
                    />
                    <p
                      className="text-text-dark/60"
                      dangerouslySetInnerHTML={markdownify(facts.face_scan_part.content)}
                    />
                  </div>
                </div>
              </div>

              {/* Success Rate Card  */}
              <div className="flex flex-col justify-between border border-border bg-dark rounded-3xl p-8 shrink">
                <h5
                  className="w-full lg:max-w-[541px]"
                  dangerouslySetInnerHTML={markdownify(facts.last_part.title)}
                />

                <div className="mt-8">
                  <p
                    className="font-semibold mb-7 h6"
                    dangerouslySetInnerHTML={markdownify(facts.last_part.success_rate.title)}
                  />

                  <div className="flex max-md:flex-wrap w-full gap-8 lg:gap-1">
                    {/* Succeed */}
                    <div className="flex flex-col gap-6 px-1 font-bold relative border-l border-dashed border-default/30 w-1/3">
                      <div>
                        <>
                          <span
                            dangerouslySetInnerHTML={markdownify(
                              facts.last_part.success_rate.success.text ?? ""
                            )}
                          />
                          <br />
                        </>
                        <p>
                          <Counter
                            target={
                              facts.last_part.success_rate.success.target ?? 0
                            }
                            suffix={
                              facts.last_part.success_rate.success.suffix ?? ""
                            }
                            prefix={
                              facts.last_part.success_rate.success.prefix ?? ""
                            }
                            className="h4 text-text-light counter"
                          />
                        </p>
                      </div>
                      <div>
                        <div className="w-full h-10 bg-tertiary rounded-xl" />
                        <div className="absolute h-6 w-3 bg-white rounded-sm right-2 bottom-2" />
                      </div>
                    </div>

                    {/* In Progress */}
                    <div className="flex flex-col gap-6 px-1 font-bold relative border-l border-dashed border-default/30 w-1/3">
                      <div>
                        <>
                          <span
                            dangerouslySetInnerHTML={markdownify(
                              facts.last_part.success_rate.progress.text ?? ""
                            )}
                          />
                          <br />
                        </>
                        <p>
                          <Counter
                            target={
                              facts.last_part.success_rate.progress.target ?? 0
                            }
                            suffix={
                              facts.last_part.success_rate.progress.suffix ?? ""
                            }
                            prefix={
                              facts.last_part.success_rate.progress.prefix ?? ""
                            }
                            className="h4 text-text-light counter"
                          />
                        </p>
                      </div>
                      <div>
                        <div className="w-full h-10 bg-secondary rounded-xl" />
                        <div className="absolute h-6 w-3 bg-white rounded-sm right-2 bottom-2" />
                      </div>
                    </div>

                    {/* Failed */}
                    <div className="flex flex-col gap-6 px-1 font-bold relative border-l border-dashed border-default/30 w-1/3">
                      <div>
                        <>
                          <span
                            dangerouslySetInnerHTML={markdownify(
                              facts.last_part.success_rate.failed.text ?? ""
                            )}
                          />
                          <br />
                        </>
                        <p>
                          <Counter
                            target={facts.last_part.success_rate.failed.target ?? 0}
                            suffix={
                              facts.last_part.success_rate.failed.suffix ?? ""
                            }
                            prefix={
                              facts.last_part.success_rate.failed.prefix ?? ""
                            }
                            className="h4 text-text-light counter"
                          />
                        </p>
                      </div>
                      <div>
                        <div className="w-full h-10 bg-default rounded-xl" />
                        <div className="absolute h-6 w-3 bg-white rounded-sm right-2 bottom-2" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )
        }
      </div>
    </section>
  )
}

export default Banner
