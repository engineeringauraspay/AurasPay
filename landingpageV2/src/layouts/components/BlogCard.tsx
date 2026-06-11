import ImageFallback from "@/helpers/ImageFallback";
import { markdownify } from "@/lib/utils/textConverter";
import { TBlog } from "@/types";
import ArrowButton from "./ArrowButton";

type Props = {
  data: TBlog;
};

const BlogCard = ({ data }: Props) => {
  const { title, image, categories, description } = data.frontmatter;
  return (
    <div
      className="blog-card group relative h-[350px] md:h-[550px] rounded-3xl bg-white shadow-md overflow-hidden transition-all duration-700"
      data-aos="fade-up-sm"
      data-aos-duration="1500"
    >
      <div className="absolute top-6 right-6 z-20">
        <ArrowButton link={`/blog/${data.slug}`} />
      </div>

      {/* Background Image */}
      <ImageFallback width={900} height={500} src={image} alt={title} className="w-full h-full object-cover rounded-3xl" />

      {/* Gradient Overlay */}
      <div className="absolute inset-x-0 bottom-0 h-[227px] bg-gradient"></div>

      {/* Card Content */}
      <div
        className="absolute inset-0 flex flex-col justify-end p-8 text-text-dark z-10"
      >
        <ul>
          {
            categories?.map((category) => (
              <li
                key={category}
                className="px-4 py-1 bg-text-light rounded-full text-base w-fit mr-2 inline-block mb-2"
                dangerouslySetInnerHTML={markdownify(category)}
              />
            ))
          }
        </ul>

        <a href={`/blog/${data.slug}`} className="after:absolute after:inset-0">
          <h3 className="my-2 h5 text-text-dark" dangerouslySetInnerHTML={markdownify(title)} />
        </a>
        {
          description && (
            <p className="opacity-70" dangerouslySetInnerHTML={markdownify(description)} />
          )
        }
      </div>
    </div>
  );
};

export default BlogCard;
