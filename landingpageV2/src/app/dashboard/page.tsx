import { getListPage } from "@/lib/contentParser";
import { markdownify } from "@/lib/utils/textConverter";
import SeoMeta from "@/partials/SeoMeta";

const DashboardPage = () => {
  const dashboardData = getListPage("dashboard/-index.md");
  const { hero, stats_overview, detail_left_1, detail_right_1, features, detail_left_2, detail_right_2, quick_actions, faq, cta } = dashboardData.frontmatter;

  return (
    <>
      <SeoMeta
        title={dashboardData.frontmatter.title}
        meta_title={dashboardData.frontmatter.meta_title}
        description={dashboardData.frontmatter.description}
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

      {/* Stats Overview */}
      {stats_overview.enable && (
        <section className="section">
          <div className="container">
            <div className="text-center mb-12">
              <span className="inline-block py-2 px-4 bg-dark rounded-lg border border-border mb-4 text-sm">
                {stats_overview.kicker}
              </span>
              <h2 className="h2 mb-4">{stats_overview.title}</h2>
              <p className="text-xl text-text-light/80 max-w-3xl mx-auto">
                {stats_overview.description}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {stats_overview.items.map((stat: any, index: number) => (
                <div
                  key={index}
                  className="p-8 bg-dark border border-border rounded-2xl text-center"
                  data-aos="fade-up"
                  data-aos-delay={index * 100}
                >
                  <h3 className="h4 text-primary mb-3">{stat.title}</h3>
                  <p className="text-sm text-text-light/70">{stat.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Detail Left 1 - Payment Management */}
      {detail_left_1.enable && (
        <section className="section bg-gradient-to-b from-transparent to-dark/50">
          <div className="container">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              <div>
                <span className="inline-block py-2 px-4 bg-dark rounded-lg border border-border mb-4 text-sm">
                  {detail_left_1.kicker}
                </span>
                <h2 className="h2 mb-6">{detail_left_1.title}</h2>
                <p className="text-lg text-text-light/80 mb-8">
                  {detail_left_1.description}
                </p>
              </div>
              <div className="space-y-6">
                {detail_left_1.tags.map((tag: any, index: number) => (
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

      {/* Detail Right 1 - Payment Details */}
      {detail_right_1.enable && (
        <section className="section">
          <div className="container">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              <div className="space-y-6 order-2 lg:order-1">
                {detail_right_1.tags.map((tag: any, index: number) => (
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
                  {detail_right_1.kicker}
                </span>
                <h2 className="h2 mb-6">{detail_right_1.title}</h2>
                <p className="text-lg text-text-light/80">
                  {detail_right_1.description}
                </p>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Features Grid */}
      {features.enable && (
        <section id="features" className="section bg-gradient-to-b from-dark/50 to-transparent">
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

      {/* Detail Left 2 - Settings & Security */}
      {detail_left_2.enable && (
        <section className="section">
          <div className="container">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              <div>
                <span className="inline-block py-2 px-4 bg-dark rounded-lg border border-border mb-4 text-sm">
                  {detail_left_2.kicker}
                </span>
                <h2 className="h2 mb-6">{detail_left_2.title}</h2>
                <p className="text-lg text-text-light/80 mb-8">
                  {detail_left_2.description}
                </p>
              </div>
              <div className="space-y-6">
                {detail_left_2.tags.map((tag: any, index: number) => (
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

      {/* Detail Right 2 - API & Developer Tools */}
      {detail_right_2.enable && (
        <section className="section bg-gradient-to-b from-transparent to-dark/50">
          <div className="container">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              <div className="space-y-6 order-2 lg:order-1">
                {detail_right_2.tags.map((tag: any, index: number) => (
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
                  {detail_right_2.kicker}
                </span>
                <h2 className="h2 mb-6">{detail_right_2.title}</h2>
                <p className="text-lg text-text-light/80">
                  {detail_right_2.description}
                </p>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Quick Actions */}
      {quick_actions.enable && (
        <section className="section">
          <div className="container">
            <div className="text-center mb-12">
              <h2 className="h2 mb-4">{quick_actions.title}</h2>
              <p className="text-xl text-text-light/80">{quick_actions.description}</p>
            </div>

            <div className="max-w-4xl mx-auto space-y-4">
              {quick_actions.items.map((item: any, index: number) => (
                <div
                  key={index}
                  className="flex justify-between items-center p-6 bg-dark border border-border rounded-xl"
                  data-aos="fade-up"
                  data-aos-delay={index * 50}
                >
                  <span className="font-medium">{item.action}</span>
                  <span className="text-primary font-semibold">{item.speed}</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* FAQ Section */}
      {faq.enable && (
        <section className="section bg-gradient-to-b from-dark/50 to-transparent">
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
        <section className="section">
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

export default DashboardPage;
