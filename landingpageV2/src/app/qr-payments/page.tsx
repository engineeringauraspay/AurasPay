import { getListPage } from "@/lib/contentParser";
import { markdownify } from "@/lib/utils/textConverter";
import SeoMeta from "@/partials/SeoMeta";

const QRPaymentsPage = () => {
  const qrData = getListPage("qr-payments/-index.md");
  const { hero, features, detail_left, detail_right, how_it_works, use_cases, stats, faq, cta } = qrData.frontmatter;

  return (
    <>
      <SeoMeta
        title={qrData.frontmatter.title}
        meta_title={qrData.frontmatter.meta_title}
        description={qrData.frontmatter.description}
      />

      {/* Hero Section */}
      <section className="section pt-25 md:pt-35 relative overflow-hidden">
        <div className="glow-layer left-[10%] top-40"></div>
        <div className="glow-layer left-[50%] top-10"></div>
        <div className="glow-layer -right-[30%] top-[30%]"></div>

        <div className="container">
          <div className="text-center max-w-4xl mx-auto">
            <span className="inline-block py-2 px-4 bg-dark rounded-lg border border-border mb-6 text-sm">
              {hero.kicker}
            </span>
            <h1
              className="h1 lg:text-[4.5rem] font-medium leading-tight mb-6"
              dangerouslySetInnerHTML={markdownify(hero.title)}
            />
            <p className="text-xl mb-10 text-text-light/80">
              {hero.description}
            </p>
            
            <div className="flex flex-wrap gap-4 justify-center">
              {hero.buttons.map((button: any, index: number) => (
                <a
                  key={index}
                  href={button.link}
                  className={`${
                    button.primary ? "btn btn-primary" : "btn btn-outline-primary"
                  }`}
                >
                  {button.label}
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      {features.enable && (
        <section className="section">
          <div className="container">
            <div className="text-center mb-12">
              <span className="inline-block py-2 px-4 bg-dark rounded-lg border border-border mb-4 text-sm">
                {features.kicker}
              </span>
              <h2 className="h2 mb-4">{features.title}</h2>
              <p className="text-xl text-text-light/80 max-w-3xl mx-auto">
                {features.description}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {features.items.map((feature: any, index: number) => (
                <div
                  key={index}
                  className="p-6 bg-dark border border-border rounded-2xl hover:border-primary transition-colors duration-300"
                  data-aos="fade-up"
                  data-aos-delay={index * 50}
                >
                  <div className="text-4xl mb-4">{feature.icon}</div>
                  <h3 className="h6 mb-3">{feature.title}</h3>
                  <p className="text-sm text-text-light/70">{feature.content}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Detail Left */}
      {detail_left.enable && (
        <section className="section bg-gradient-to-b from-transparent to-dark/50">
          <div className="container">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              <div>
                <span className="inline-block py-2 px-4 bg-dark rounded-lg border border-border mb-4 text-sm">
                  {detail_left.kicker}
                </span>
                <h2 className="h2 mb-6">{detail_left.title}</h2>
                <p className="text-lg text-text-light/80 mb-8">
                  {detail_left.description}
                </p>
              </div>
              <div className="space-y-6">
                {detail_left.tags.map((tag: any, index: number) => (
                  <div
                    key={index}
                    className="p-6 bg-dark border border-border rounded-xl"
                    data-aos="fade-left"
                    data-aos-delay={index * 100}
                  >
                    <h4 className="font-semibold text-primary mb-2">{tag.title}</h4>
                    <p className="text-text-light/70">{tag.content}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Detail Right */}
      {detail_right.enable && (
        <section className="section">
          <div className="container">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              <div className="space-y-6 order-2 lg:order-1">
                {detail_right.tags.map((tag: any, index: number) => (
                  <div
                    key={index}
                    className="p-6 bg-dark border border-border rounded-xl"
                    data-aos="fade-right"
                    data-aos-delay={index * 100}
                  >
                    <h4 className="font-semibold text-primary mb-2">{tag.title}</h4>
                    <p className="text-text-light/70">{tag.content}</p>
                  </div>
                ))}
              </div>
              <div className="order-1 lg:order-2">
                <span className="inline-block py-2 px-4 bg-dark rounded-lg border border-border mb-4 text-sm">
                  {detail_right.kicker}
                </span>
                <h2 className="h2 mb-6">{detail_right.title}</h2>
                <p className="text-lg text-text-light/80">
                  {detail_right.description}
                </p>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* How It Works */}
      {how_it_works.enable && (
        <section id="how-it-works" className="section bg-gradient-to-b from-dark/50 to-transparent">
          <div className="container">
            <div className="text-center mb-12">
              <h2 className="h2 mb-4">{how_it_works.title}</h2>
              <p className="text-xl text-text-light/80">{how_it_works.description}</p>
            </div>

            <div className="max-w-4xl mx-auto space-y-8">
              {how_it_works.steps.map((step: any, index: number) => (
                <div
                  key={index}
                  className="flex gap-6 items-start"
                  data-aos="fade-up"
                  data-aos-delay={index * 100}
                >
                  <div className="flex-shrink-0 w-12 h-12 rounded-full bg-primary flex items-center justify-center text-dark font-bold text-xl">
                    {index + 1}
                  </div>
                  <div className="flex-1 pt-2">
                    <h3 className="h5 mb-3">{step.title}</h3>
                    <div className="pl-4 border-l-2 border-border">
                      <p className="text-text-light/70">{step.content}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Use Cases */}
      {use_cases.enable && (
        <section className="section">
          <div className="container">
            <div className="text-center mb-12">
              <h2 className="h2 mb-4">{use_cases.title}</h2>
              <p className="text-xl text-text-light/80">{use_cases.description}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl mx-auto">
              {use_cases.items.map((useCase: any, index: number) => (
                <div
                  key={index}
                  className="p-6 bg-dark border border-border rounded-xl hover:border-primary transition-colors duration-300"
                  data-aos="fade-up"
                  data-aos-delay={index * 100}
                >
                  <div className="text-4xl mb-4">{useCase.icon}</div>
                  <h3 className="font-semibold text-lg mb-2">{useCase.title}</h3>
                  <p className="text-sm text-text-light/70">{useCase.content}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Stats Bar */}
      {stats.enable && (
        <section className="section bg-gradient-to-b from-transparent to-dark/50">
          <div className="container">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
              {stats.items.map((stat: any, index: number) => (
                <div
                  key={index}
                  className="text-center p-8 bg-dark border border-border rounded-2xl"
                  data-aos="zoom-in"
                  data-aos-delay={index * 100}
                >
                  <div className="text-4xl font-bold text-primary mb-2">{stat.value}</div>
                  <p className="text-sm text-text-light/70">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* FAQ Section */}
      {faq.enable && (
        <section className="section">
          <div className="container">
            <div className="text-center mb-12">
              <span className="inline-block py-2 px-4 bg-dark rounded-lg border border-border mb-4 text-sm">
                {faq.kicker}
              </span>
              <h2 className="h2 mb-4">{faq.title}</h2>
            </div>

            <div className="max-w-4xl mx-auto space-y-6">
              {faq.questions.map((item: any, index: number) => (
                <div
                  key={index}
                  className="p-6 bg-dark border border-border rounded-xl"
                  data-aos="fade-up"
                  data-aos-delay={index * 50}
                >
                  <h3 className="font-semibold text-lg mb-3">{item.question}</h3>
                  <p className="text-text-light/70">{item.answer}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CTA Section */}
      {cta.enable && (
        <section className="section bg-gradient-to-b from-dark/50 to-transparent">
          <div className="container">
            <div className="max-w-4xl mx-auto text-center p-12 bg-dark border border-border rounded-3xl">
              <h2 className="h2 mb-6">{cta.title}</h2>
              <p className="text-xl mb-8 text-text-light/80">{cta.description}</p>
              
              <div className="flex flex-wrap gap-4 justify-center">
                {cta.buttons.map((button: any, index: number) => (
                  <a
                    key={index}
                    href={button.link}
                    className={`${
                      button.primary ? "btn btn-primary" : "btn btn-outline-primary"
                    }`}
                  >
                    {button.label}
                  </a>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}
    </>
  );
};

export default QRPaymentsPage;
