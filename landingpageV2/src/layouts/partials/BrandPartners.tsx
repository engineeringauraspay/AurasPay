import ImageFallback from '@/helpers/ImageFallback';
import { getListPage } from '@/lib/contentParser';
import { markdownify } from '@/lib/utils/textConverter';
import { TBrandPartners } from '@/types';

const BrandPartners = ({ paddingTop, paddingBottom, text }: { paddingTop: string, paddingBottom: string, text?: string }) => {

  const sectionData = getListPage('sections/brand-partners.md') as TBrandPartners;
  if (!sectionData.frontmatter.enable) {
    return null;
  }

  const { partners } = sectionData.frontmatter;

  return (
    <section
      className={`${paddingTop} ${paddingBottom} px-7`}
      data-aos="fade-right-sm"
      data-aos-easing="ease-in-sine"
    >
      {text && <p className="text-center mb-10" dangerouslySetInnerHTML={markdownify(text)} />}
      <ul
        className="container flex flex-wrap justify-center items-center gap-y-8 gap-x-7"
      >
        {
          partners?.map((partner, index) => (
            <li key={partner.name} className="flex items-center relative px-7">
              {index > 0 && (
                <div className="hidden md:block absolute h-5 w-px bg-default opacity-40 -left-3" />
              )}
              <ImageFallback
                src={partner.logo}
                alt={partner.name || ""}
                width={120}
                height={120}
                className="block object-contain object-center opacity-40 hover:opacity-80 duration-500 aspect-auto max-h-12"
              />
            </li>
          ))
        }
      </ul>
    </section>
  )
}

export default BrandPartners
