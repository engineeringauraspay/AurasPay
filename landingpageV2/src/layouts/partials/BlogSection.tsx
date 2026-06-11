import BlogCard from "@/components/BlogCard";
import SkewBadge from "@/components/SkewBadge";
import { getListPage, getSinglePage } from "@/lib/contentParser";
import { markdownify } from "@/lib/utils/textConverter";

const BlogSection = () => {
  const homepage = getListPage("homepage/-index.md");
  if (!homepage.frontmatter.blog_section.enable) {
    return null;
  }

  const sectionData = getSinglePage("blog");
  const featuredBlog = sectionData.filter((blog) => blog.frontmatter.featured);
  const { title, badge, content } = homepage.frontmatter.blog_section;

  return (
    <section className="section">
      <div className="container">
        <div className="row justify-center">
          <div className="col-10 lg:col-8">
            <SkewBadge
              text={badge}
              bgColor="bg-secondary"
              textColor="text-text-light"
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

        <div
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2 md:gap-6 w-full relative"
        >
          {featuredBlog?.map((blog) => <BlogCard key={blog.slug} data={blog} />)}
        </div>
      </div>
    </section>
  )
}

export default BlogSection
