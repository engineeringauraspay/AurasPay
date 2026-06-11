import SkewBadge from '@/components/SkewBadge'
import ImageFallback from '@/helpers/ImageFallback'
import { markdownify } from '@/lib/utils/textConverter'
import { THomepage } from '@/types'

const KeyPointsSection = ({ keyPoints }: { keyPoints: THomepage["frontmatter"]["key_points_section"] }) => {

  if (!keyPoints.enable) {
    return null;
  }
  const { title, badge, content, points } = keyPoints;

  return (
    <section className="section">
      <div className="container">
        <div className="row justify-center">
          <div className="col-10 lg:col-8">
            <SkewBadge
              text={badge}
              bgColor="bg-secondary"
              textColor="text-text-light"
              align="mx-auto"
              rotate="rotate-4"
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

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
          {
            points?.map((point) => (
              <div
                key={point.title}
                className="rounded-4xl border border-border p-8 bg-dark"
                data-aos="fade-up-sm"
                data-aos-duration="1000"
              >
                <ImageFallback
                  src={point.image}
                  alt=""
                  aria-hidden="true"
                  width={60}
                  height={60}
                />

                <h5 className="my-4" dangerouslySetInnerHTML={markdownify(point.title)} />
                <p dangerouslySetInnerHTML={markdownify(point.content)} />
              </div>
            ))
          }
        </div>
      </div>
    </section>
  )
}

export default KeyPointsSection
