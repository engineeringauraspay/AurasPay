import Counter from "@/components/Counter";
import { getListPage } from "@/lib/contentParser";
import { markdownify } from "@/lib/utils/textConverter";
import { TCallToAction } from "@/types";


const CallToAction = () => {
  const sectionData = getListPage
    ("sections/call-to-action.md") as TCallToAction;

  if (!sectionData.frontmatter.enable) {
    return null;
  }
  const { title, content, button, bars } = sectionData.frontmatter;

  function getBarHeight(percentage: number): number {
    const minHeight = 120;
    const maxHeight = 400;
    return Math.round(minHeight + (maxHeight - minHeight) * (percentage / 100));
  }

  return (
    <section className="section">
      <div className="container">
        <div
          className="container rounded-4xl border border-border relative overflow-hidden"
        >
          {/* Background with animation */}
          <div
            className="absolute inset-0 bg-cover bg-center"
            style={{
              backgroundImage: "url(/images/icons/banner.svg)",
              zIndex: 0,
              animation: "bgzoom 8s ease-in-out infinite"
            }}
          >
            {/* Light white overlay */}
            <div className="absolute inset-0 bg-white/40 opacity-5"></div>
          </div>

          {/* Content on top */}
          <div
            className="relative z-10 flex flex-col lg:flex-row gap-20 items-center justify-between md:p-12 p-8"
          >
            {/* Left Content */}
            <div className="text-center lg:text-left text-balance">
              <h2 className="h1" dangerouslySetInnerHTML={markdownify(title)} />

              <p className="my-4" dangerouslySetInnerHTML={markdownify(content)} />

              {
                button && button.enable && (
                  <a
                    className="btn btn-primary mx-auto lg:mx-0"
                    rel="noopener noreferrer"
                    target={button.link.startsWith("http") ? "_blank" : "_self"}
                    href={button.link}
                  >
                    {button.label}
                  </a>
                )
              }
            </div>

            {/* Right bar Card */}
            <div className="flex gap-6 items-end">
              {
                bars &&
                bars.map((bar, i) => {
                  const barHeight = getBarHeight(bar.percentage);
                  return (
                    <div
                      key={`${bar.label}-${i}`}
                      className={`relative w-[90px] md:w-[110px] lg:w-[142px] rounded-3xl flex flex-col justify-end overflow-hidden ${i % 3 === 0 ? "bg-secondary" : i % 3 === 1 ? "bg-tertiary" : "bg-quinary"}`}
                      style={{ height: `${barHeight}px` }}
                    >
                      <div className="px-[5px] pb-4 flex flex-col justify-between">
                        <div className="absolute top-3 left-1/2 -translate-x-1/2 w-[80%] max-w-24 h-3 bg-body rounded-3xl" />
                        <div className="flex flex-col items-center">
                          <h4 className="h3 text-text-dark">
                            <Counter
                              target={bar.counter.target}
                              suffix={bar.counter.suffix}
                              prefix={bar.counter.prefix}
                              duration={2000}
                            />
                          </h4>
                          <p
                            className="text-center text-text-dark opacity-80"
                            dangerouslySetInnerHTML={markdownify(bar.label)}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })
              }
            </div>
          </div>
        </div>
      </div>
    </section >
  );
};

export default CallToAction;
