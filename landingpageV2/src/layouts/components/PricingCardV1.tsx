import ImageFallback from '@/helpers/ImageFallback';
import { markdownify } from '@/lib/utils/textConverter';
import { TPricingV1 } from '@/types';
import Link from 'next/link';

type Props = {
  plan: TPricingV1["frontmatter"]["pricing"]["pricing_plans"][0];
};

const PricingCard = ({ plan }: Props) => {


  const { name, description, price, popular, features, button } = plan;
  return (
    <article className="bg-dark rounded-4xl p-10 flex flex-col gap-12 relative">
      <div>
        <h3 className="h5" dangerouslySetInnerHTML={markdownify(name)} />
        <p className="opacity-90 mt-2 mb-8" dangerouslySetInnerHTML={markdownify(description)} />

        <h4 className="h3">
          $<span className="price" data-base={price}>{price}</span>
          <span className="font-normal opacity-60">/ per month</span>
        </h4>
      </div>

      {
        popular && (
          <span className="absolute right-10 px-3 py-0.5 bg-tertiary rounded-full text-sm leading-5 text-text-dark font-medium">
            Popular
          </span>
        )
      }

      <ul className="space-y-4">
        {
          features.map((feature) => (
            <li key={feature} className="flex items-center gap-2">
              <ImageFallback width={0} height={0} src="/images/icons/Plus.svg" alt="" aria-hidden="true" />
              {feature}
            </li>
          ))
        }
      </ul>

      {
        button.enable && (
          <Link href={button.link} className="btn btn-primary text-center w-full mt-auto">
            {button.label}
          </Link>
        )
      }
    </article>
  )
}

export default PricingCard
