import BlogCard from "@/components/BlogCard";
import Share from "@/components/Share";
import SkewBadge from "@/components/SkewBadge";
import ImageFallback from "@/helpers/ImageFallback";
import MDXContent from "@/helpers/MDXContent";
import { getSinglePage } from "@/lib/contentParser";
import dateFormat from "@/lib/utils/dateFormat";
import similarItems from "@/lib/utils/similarItems";
import { humanize, markdownify, slugify } from "@/lib/utils/textConverter";
import SeoMeta from "@/partials/SeoMeta";


// remove dynamicParams
export const dynamicParams = false;

const BLOG_FOLDER = "blog";
// generate static params
export const generateStaticParams: () => { single: string }[] = () => {
  const posts = getSinglePage(BLOG_FOLDER);

  const paths = posts.map((post) => ({
    single: post.slug!,
  }));

  return paths;
};

const PostSingle = async (props: { params: Promise<{ single: string }> }) => {
  const params = await props.params;
  const posts = getSinglePage(BLOG_FOLDER);
  const post = posts.filter((page) => page.slug === params.single)[0];

  const { frontmatter, content } = post;
  const {
    title,
    description,
    image,
    author,
    date,
    tags,
  } = frontmatter;
  const similarPosts = similarItems(post, posts, post.slug!)?.slice(0, 3);

  const authors = getSinglePage("authors");
  const authorData = authors.find(
    (a) => slugify(a.frontmatter.title) === slugify(author)
  );
  const authorImageSrc = authorData?.frontmatter.image;

  return (
    <>
      <SeoMeta {...post.frontmatter} />

      <section className="section pb-0 relative overflow-hidden">
        {/* Background */}
        <div
          className="absolute top-0 inset-0 w-full h-[20%] bg-cover bg-center animate-horizontal-expand origin-center -z-10"
          style={{ backgroundImage: "url(/images/icons/banner.svg)" }}
        >
        </div>

        {/* glow layers */}
        <div className="glow-layer left-[10%] top-40"></div>
        <div className="glow-layer left-[50%] top-10"></div>
        <div className="glow-layer -right-[30%] top-[30%]"></div>

        <div className="section">
          <div className="container">
            {/* Blog Header */}
            <div className="mb-8 md:mb-15 text-center md:text-left">
              <h1
                className="mb-4 md:mb-6"
                data-aos="fade-up-sm"
                data-aos-duration="1000"
                dangerouslySetInnerHTML={markdownify(title)}
              />
              <div
                className="flex items-center gap-4 justify-center md:justify-start"
                data-aos="fade-up-sm"
                data-aos-duration="1000"
              >
                {
                  authorImageSrc && (
                    <ImageFallback
                      src={authorImageSrc}
                      className="rounded-full w-[54px] h-[54px] border-[3px]"
                      alt={author}
                      width={54}
                      height={54}
                    />
                  )
                }
                <ul className="flex flex-col">
                  <li className="font-semibold">
                    <a
                      href={`/authors/${slugify(author)}`}
                      className="hover:text-primary transition-colors"
                    >
                      {humanize(author)}
                    </a>
                  </li>
                  <li className="sm text-default">{dateFormat(date)}</li>
                </ul>
              </div>
            </div>

            {/* Blog Feature Image */}
            {
              image && (
                <figure
                  className="max-w-full mx-auto mt-6 md:mt-10 rounded-4xl overflow-hidden"
                  data-aos="zoom-in-sm"
                  data-aos-duration="1000"
                >
                  <ImageFallback
                    src={image}
                    height={500}
                    width={1200}
                    alt={title}
                    className="w-full object-cover aspect-video rounded-4xl"
                    format="webp"
                  />
                </figure>
              )
            }

            <article className="content" data-aos="fade-up-sm" data-aos-duration="1000">
              <MDXContent content={content} />
            </article>

            {/* Tags and Share Section */}
            <div
              className="max-w-[1200px] mx-auto mt-10 md:mt-15 flex flex-col md:flex-row items-start justify-between gap-6"
            >
              {
                tags && tags.length > 0 && (
                  <div className="flex items-center">
                    <h5 className="mr-3">Tags:</h5>
                    <ul className="flex flex-wrap gap-2">
                      {tags.map((tag: string, i: number) => (
                        <li key={`${tag}-${i}`} className="rounded bg-primary px-3 py-1 text-text-dark">
                          {humanize(tag)}
                        </li>
                      ))}
                    </ul>
                  </div>
                )
              }
              <div className="flex items-center">
                <h5 className="mr-3">Share:</h5>
                <Share
                  className="social-icons"
                  title={title}
                  description={description}
                  slug={post.slug}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Related Blog Posts Section */}
      <section className="section">
        <div className="container">
          <div className="row justify-center">
            <div className="col-10 lg:col-8">
              <SkewBadge
                text="Related Posts"
                bgColor="bg-secondary"
                textColor="text-text-light"
                rotate="rotate-6"
                align="mx-auto"
              />

              <h2
                data-aos="fade-up-sm"
                data-aos-duration="1000"
                className="text-balance text-center mb-8"
              >
                You Might Also Like
              </h2>
            </div>
          </div>

          {similarPosts.length > 0 && <div
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2 md:gap-6 w-full relative"
          >
            {similarPosts.map((post) => <BlogCard key={post.slug} data={post} />)}
          </div>}
        </div>
      </section>
    </>
  );
};

export default PostSingle;
