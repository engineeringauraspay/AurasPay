import { getListPage } from "@/lib/contentParser";
import { markdownify } from "@/lib/utils/textConverter";
import SeoMeta from "@/partials/SeoMeta";

const PluginsPage = () => {
  const pluginsData = getListPage("plugins/-index.md");
  const { hero, plugins, features, cta } = pluginsData.frontmatter;

  return (
    <>
      <SeoMeta
        title={pluginsData.frontmatter.title}
        meta_title={pluginsData.frontmatter.meta_title}
        description={pluginsData.frontmatter.description}
      />

      {/* Hero Section */}
      <section className="section pt-25 md:pt-35 relative overflow-hidden">
        <div className="glow-layer left-[10%] top-40"></div>
        <div className="glow-layer left-[50%] top-10"></div>
        <div className="glow-layer -right-[30%] top-[30%]"></div>

        <div className="container">
          <div className="text-center mb-16">
            <h1
              className="h1 lg:text-[4rem] font-medium leading-tight mb-6"
              dangerouslySetInnerHTML={markdownify(hero.title)}
            />
            <p
              className="text-xl max-w-3xl mx-auto text-text-light/80"
              dangerouslySetInnerHTML={markdownify(hero.content)}
            />
          </div>
        </div>
      </section>

      {/* Plugins Grid */}
      <section className="section pt-0">
        <div className="container">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {plugins.map((plugin: any, index: number) => (
              <div
                key={index}
                className={`relative p-8 bg-dark border rounded-3xl transition-all duration-300 ${
                  plugin.status === "available"
                    ? "border-border hover:border-primary"
                    : "border-border/50"
                }`}
                data-aos="fade-up"
                data-aos-delay={index * 100}
              >
                {/* Coming Soon Badge */}
                {plugin.status === "coming_soon" && (
                  <div className="absolute top-4 right-4">
                    <span className="px-3 py-1 bg-primary/20 text-primary text-xs font-semibold rounded-full border border-primary/30">
                      {plugin.badge}
                    </span>
                  </div>
                )}

                {/* Logo */}
                <div className="mb-6 h-16 flex items-center">
                  <img
                    src={plugin.logo}
                    alt={plugin.name}
                    className="max-h-12 w-auto object-contain"
                  />
                </div>

                {/* Platform Name */}
                <h3 className="text-sm font-semibold text-primary mb-2 uppercase tracking-wider">
                  {plugin.name}
                </h3>

                {/* Title */}
                <h4 className="h4 mb-4">{plugin.title}</h4>

                {/* Description */}
                <p className="text-text-light/70 mb-6">{plugin.description}</p>

                {/* Price/Status */}
                {plugin.price && (
                  <div className="mb-6">
                    <span className="inline-block px-4 py-2 bg-primary/10 text-primary font-semibold rounded-lg">
                      {plugin.price}
                    </span>
                  </div>
                )}

                {/* Button */}
                {plugin.status === "available" ? (
                  <a
                    href={plugin.button.link}
                    className="btn btn-primary w-full"
                  >
                    {plugin.button.label}
                  </a>
                ) : (
                  <button
                    disabled
                    className="btn btn-outline-primary opacity-50 cursor-not-allowed w-full"
                  >
                    {plugin.button.label}
                  </button>
                )}

                {/* Note for Coming Soon */}
                {plugin.note && (
                  <p className="text-center text-sm text-text-light/50 mt-4 italic">
                    {plugin.note}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      {features.enable && (
        <section className="section bg-gradient-to-b from-transparent to-dark/50">
          <div className="container">
            <div className="text-center mb-12">
              <h2 className="h2 mb-4">{features.title}</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
              {features.items.map((feature: any, index: number) => (
                <div
                  key={index}
                  className="text-center p-8 bg-dark border border-border rounded-2xl"
                  data-aos="zoom-in"
                  data-aos-delay={index * 100}
                >
                  <div className="text-5xl mb-4">{feature.icon}</div>
                  <h3 className="h5 mb-3">{feature.title}</h3>
                  <p className="text-text-light/70">{feature.content}</p>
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
              <h2 className="h2 mb-4">{cta.title}</h2>
              <p className="text-xl mb-8 text-text-light/80">{cta.content}</p>
              
              <a href={cta.button.link} className="btn btn-primary">
                {cta.button.label}
              </a>
            </div>
          </div>
        </section>
      )}
    </>
  );
};

export default PluginsPage;
