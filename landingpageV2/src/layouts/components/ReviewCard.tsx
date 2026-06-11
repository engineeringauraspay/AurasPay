import ImageFallback from "@/helpers/ImageFallback";
import { markdownify } from "@/lib/utils/textConverter";
import { TReviews } from "@/types";

type Props = {
  review: TReviews["frontmatter"]["reviews"][number];
};

const ReviewCard = ({ review }: Props) => {
  return (
    <div
      data-aos="fade-up-sm"
      data-aos-duration="1000"
      className="swiper-slide py-10 px-8 md:px-10 md:py-15 border border-border bg-dark rounded-3xl cursor-pointer"
    >
      <div className="flex flex-col h-full gap-6">
        <div>
          {/* Stars Rating */}
          <div
            className="stars"
            style={{ "--rating": review.rating } as any}
            aria-label="Rating from the reviewer"
          >
          </div>

          <p
            className="mt-2 text-h6 text-text-light text-wrap"
            dangerouslySetInnerHTML={markdownify(review.content)}
          />
        </div>

        <div className="flex items-center gap-4 mt-auto">
          <ImageFallback
            src={review.avatar}
            alt={`Avatar of ${review.name}`}
            className="rounded-full border-[3px]"
            width={56}
            height={56}
          />
          <div>
            <h6 dangerouslySetInnerHTML={markdownify(review.name)} />
            <p dangerouslySetInnerHTML={markdownify(review.designation)} />
          </div>
        </div>
      </div>
    </div>

  )
}

export default ReviewCard;
