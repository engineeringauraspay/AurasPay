import { getListPage } from "@/lib/contentParser";
import ImageFallback from "@/helpers/ImageFallback";
import { markdownify } from "@/lib/utils/textConverter";
import SeoMeta from "@/partials/SeoMeta";

const PosPage = () => {
  const posData = getListPage("pos/-index.md");
  const { hero, features, why_choose, stats, cta } = posData.frontmatter;

  return (
    <>
      <SeoMeta
        title={posData.frontmatter.title}
        meta_title={posData.frontmatter.meta_title}
        description={posData.frontmatter.description}
        image={posData.frontmatter.image}
      />

      {/* Hero Section */}
      <section className="section pt-25 md:pt-35 relative overflow-hidden">
        <div className="glow-layer left-[10%] top-40"></div>
        <div className="glow-layer left-[50%] top-10"></div>
        <div className="glow-layer -right-[30%] top-[30%]"></div>

        <div className="container">
          <div className="text-center mb-10">
            <span className="inline-block py-2 px-4 bg-dark rounded-lg border border-border mb-6 text-sm">
              ✨ {hero.badge}
            </span>
            <h1
              className="h1 lg:text-[4rem] font-medium leading-tight mb-6"
              dangerouslySetInnerHTML={markdownify(hero.title)}
            />
            <p
              className="text-xl max-w-3xl mx-auto mb-8"
              dangerouslySetInnerHTML={markdownify(hero.content)}
            />
            
            <div className="flex flex-wrap gap-4 justify-center items-center mb-12">
              <a
                href={hero.buttons[0].link}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block hover:opacity-80 transition-opacity"
              >
                <img
                  src="https://play.google.com/intl/en_us/badges/static/images/badges/en_badge_web_generic.png"
                  alt="Get it on Google Play"
                  className="h-16"
                />
              </a>
              <a
                href={hero.buttons[1].link}
                className="btn btn-outline-primary"
              >
                {hero.buttons[1].label} →
              </a>
            </div>

            <div className="max-w-5xl mx-auto rounded-2xl overflow-hidden border border-border">
              <ImageFallback
                src={hero.image}
                alt={hero.title}
                width={1200}
                height={600}
                className="w-full h-auto"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      {features.enable && (
        <section className="section">
          <div className="container">
            <div className="text-center mb-12">
              <h2 className="h2 mb-4">🔗 {features.title}</h2>
              <p className="text-xl text-text-light/80">{features.subtitle}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {features.items.map((feature: any, index: number) => (
                <div
                  key={index}
                  className="p-8 bg-dark border border-border rounded-2xl hover:border-primary transition-colors duration-300"
                  data-aos="fade-up"
                  data-aos-delay={index * 100}
                >
                  <div className="text-4xl mb-4">{feature.icon}</div>
                  <h3 className="h5 mb-3">{feature.title}</h3>
                  <p className="text-text-light/70">{feature.content}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Why Choose Section */}
      {why_choose.enable && (
        <section className="section bg-gradient-to-b from-transparent to-dark/50">
          <div className="container">
            <div className="max-w-4xl mx-auto text-center">
              <h2 className="h2 mb-6">{why_choose.title}</h2>
              <p className="text-xl mb-10 text-text-light/80">{why_choose.content}</p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-left">
                {why_choose.benefits.map((benefit: string, index: number) => (
                  <div
                    key={index}
                    className="flex items-start gap-3 p-4 bg-dark/50 rounded-lg border border-border/50"
                    data-aos="fade-up"
                    data-aos-delay={index * 100}
                  >
                    <span className="text-primary text-2xl">✓</span>
                    <p className="text-lg">{benefit}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Stats Section */}
      {stats.enable && (
        <section className="section">
          <div className="container">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {stats.items.map((stat: any, index: number) => (
                <div
                  key={index}
                  className="text-center p-8 bg-dark border border-border rounded-2xl"
                  data-aos="zoom-in"
                  data-aos-delay={index * 100}
                >
                  <div className="text-5xl mb-4">{stat.icon}</div>
                  <h3 className="h4 mb-2">{stat.title}</h3>
                  <p className="text-text-light/70">{stat.content}</p>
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
              <h2 className="h2 mb-4">🌐 {cta.title}</h2>
              <p className="text-xl mb-8 text-text-light/80">{cta.content}</p>
              
              <div className="flex flex-wrap gap-4 justify-center items-center">
                <a
                  href={cta.button.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block hover:opacity-80 transition-opacity"
                >
                  <img
                    src="https://play.google.com/intl/en_us/badges/static/images/badges/en_badge_web_generic.png"
                    alt="Get it on Google Play"
                    className="h-16"
                  />
                </a>
                <a href={cta.secondary_button.link} className="btn btn-outline-primary">
                  {cta.secondary_button.label} →
                </a>
              </div>
            </div>
          </div>
        </section>
      )}
    </>
  );
};

export default PosPage;
