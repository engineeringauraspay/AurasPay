import BlogCard from "@/components/BlogCard";
import Pagination from "@/components/Pagination";
import SkewBadge from "@/components/SkewBadge";
import config from "@/config/config.json";
import { getListPage, getSinglePage } from "@/lib/contentParser";
import { sortByDate } from "@/lib/utils/sortFunctions";
import { markdownify } from "@/lib/utils/textConverter";
import BlogSlider from "@/partials/BlogSlider";
import SeoMeta from "@/partials/SeoMeta";
import { TBlog } from "@/types";

// for all regular pages
const Posts = () => {
  const BLOG_FOLDER = "blog"
  const postIndex = getListPage(`${BLOG_FOLDER}/-index.md`) as TBlog;
  const { title, description, badge, featured_section } = postIndex.frontmatter;
  const posts = getSinglePage(BLOG_FOLDER) as TBlog[];
  const sortedPosts = sortByDate(posts);
  const totalPages: number = Math.ceil(posts.length / config.settings.pagination);
  const currentPosts = sortedPosts.slice(0, config.settings.pagination);

  return (
    <>
      <SeoMeta {...postIndex.frontmatter} />
      <BlogSlider featuredSection={featured_section} sortedPosts={sortedPosts} />

      {/* Blog Grid Section */}
      <section className="section">
        <div className="container">
          <div className="row justify-center">
            <div className="col-10 lg:col-8">
              <SkewBadge
                text={badge}
                bgColor="bg-secondary"
                textColor="text-text-light"
                rotate="-rotate-6"
                align="mx-auto"
              />

              <h2
                data-aos="fade-up-sm"
                data-aos-duration="1000"
                className="h1 text-balance text-center"
                dangerouslySetInnerHTML={markdownify(title)}
              />

              {
                description && (
                  <p
                    className="text-balance text-center mt-4 mb-15"
                    data-aos="fade-up-sm"
                    data-aos-duration="1000"
                    dangerouslySetInnerHTML={markdownify(description)}
                  />
                )
              }
            </div>
          </div>

          <div
            id="blogListPage"
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2 md:gap-6 w-full relative"
          >
            {currentPosts.map((post) => <BlogCard key={post.slug} data={post} />)}
          </div>

          {
            totalPages > 1 && (
              <div className="flex justify-center mt-8 md:mt-12">
                <Pagination
                  section={BLOG_FOLDER}
                  currentPage={1}
                  totalPages={totalPages}
                />
              </div>
            )
          }
        </div>
      </section>
    </>
  );
};

export default Posts;
