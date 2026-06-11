import BlogCard from "@/components/BlogCard";
import Pagination from "@/components/Pagination";
import SkewBadge from "@/components/SkewBadge";
import config from "@/config/config.json";
import { getListPage, getSinglePage } from "@/lib/contentParser";
import { sortByDate } from "@/lib/utils/sortFunctions";
import { markdownify } from "@/lib/utils/textConverter";
import SeoMeta from "@/partials/SeoMeta";
import { TBlog } from "@/types";
const { pagination } = config.settings;

// remove dynamicParams
export const dynamicParams = false;
const BLOG_FOLDER = "blog";

// generate static params
export const generateStaticParams = () => {
  const allPost = getSinglePage(BLOG_FOLDER) as TBlog[];
  const allSlug: string[] = allPost.map((item) => item.slug!);
  const totalPages = Math.ceil(allSlug.length / pagination);
  const paths: { page: string }[] = [];

  for (let i = 1; i < totalPages; i++) {
    paths.push({
      page: (i + 1).toString(),
    });
  }

  return paths;
};

// for all regular pages
const Posts = async (props: { params: Promise<{ page: number }> }) => {
  const params = await props.params;
  const postIndex = getListPage(`${BLOG_FOLDER}/-index.md`);
  const { title, description, badge } = postIndex.frontmatter;
  const posts = getSinglePage(BLOG_FOLDER);
  const sortedPosts = sortByDate(posts);
  const totalPages = Math.ceil(posts.length / pagination);
  const currentPage =
    params.page && !isNaN(Number(params.page)) ? Number(params.page) : 1;
  const indexOfLastPost = currentPage * pagination;
  const indexOfFirstPost = indexOfLastPost - pagination;
  const currentPosts = sortedPosts.slice(indexOfFirstPost, indexOfLastPost);

  return (
    <>
      <SeoMeta {...postIndex.frontmatter} />
      <section className="section pt-25">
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
                  currentPage={currentPage}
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
