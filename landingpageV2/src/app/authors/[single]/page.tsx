import BlogCard from "@/components/BlogCard";
import Social from "@/components/Social";
import ImageFallback from "@/helpers/ImageFallback";
import MDXContent from "@/helpers/MDXContent";
import { getSinglePage } from "@/lib/contentParser";
import { slugify } from "@/lib/utils/textConverter";
import CallToAction from "@/partials/CallToAction";
import SeoMeta from "@/partials/SeoMeta";
import { TAuthors, TBlog } from "@/types";

// remove dynamicParams
export const dynamicParams = false;

// generate static params
export const generateStaticParams: () => { single?: string }[] = () => {
  const authors = getSinglePage("authors");

  const paths = authors.map((author) => ({
    single: author.slug,
  }));

  return paths;
};

const AuthorSingle = async (props: { params: Promise<{ single: string }> }) => {
  const BLOG_FOLDER = "blog";
  const params = await props.params;
  const authors = getSinglePage("authors") as TAuthors[];
  const author = authors.filter((page) => page.slug === params.single)[0];
  const { frontmatter, content } = author;
  const { title, social, meta_title, description, image } = frontmatter;
  const posts = getSinglePage(BLOG_FOLDER) as TBlog[];
  const postFilterByAuthor = posts.filter(
    (post) => slugify(post.frontmatter.author) === slugify(title),
  );

  return (
    <>
      <SeoMeta
        title={title}
        meta_title={meta_title}
        description={description}
        image={image}
      />

      <section className="section pt-25 lg:pt-34 pb-0 relative overflow-hidden">
        {/* Background */}
        <div
          className="absolute top-0 inset-0 w-full h-[20%] bg-cover bg-center animate-horizontal-expand origin-center -z-10"
          style={{ backgroundImage: `url(/images/icons/banner.svg)` }}
        >
        </div>

        {/* glow layers */}
        <div className="glow-layer left-[10%] top-40"></div>
        <div className="glow-layer left-[50%] top-10"></div>
        <div className="glow-layer -right-[30%] top-[30%]"></div>

        <div className="container">
          <div className="row justify-center border-b border-border pb-10">
            <div className="text-center lg:col-6">
              {
                image && (
                  <ImageFallback
                    src={image}
                    className="mx-auto mb-10 rounded"
                    height={200}
                    width={200}
                    alt={title}
                    format="webp"
                  />
                )
              }
              <h1 className="h3 mb-6">{title}</h1>
              <div className="content">
                <MDXContent content={content} />
              </div>
              <Social source={social} className="social-icons" />
            </div>
          </div>

          {
            postFilterByAuthor.length > 0 && (
              <div className="row pb-16 pt-14">
                <h2 className="h4 mb-8">
                  {postFilterByAuthor.length === 1 ? "Post" : "Posts"} by{" "}
                  <span className="text-primary">{title}</span>
                </h2>
                {postFilterByAuthor.length === 0 && (
                  <p className="text-center text-lg">
                    No posts available by this author.
                  </p>
                )}
                {postFilterByAuthor.map((post) => (
                  <div key={post.slug} className="mb-12 md:col-6 lg:col-4">
                    <BlogCard data={post} />
                  </div>
                ))}
              </div>
            )
          }
        </div>
      </section>
      <CallToAction />
    </>
  );
};

export default AuthorSingle;
