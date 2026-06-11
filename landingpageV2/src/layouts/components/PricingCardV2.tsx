import ImageFallback from '@/helpers/ImageFallback';

type Props = {
  name: string;
  description: string;
  price: number;
  popular?: boolean;
  features: string[];
  button: {
    enable: boolean;
    label: string;
    link: string;
  };
  index: number;
}
const PricingCardV2 = ({ name,
  description,
  price,
  popular = false,
  features,
  button,
  index, }: Props) => {


  // Different styling for professional plan (index 1)
  const isProfessional = index === 1;
  return (
    <article
      className={`rounded-4xl py-10 flex flex-col gap-12 ${isProfessional ? "px-6 bg-dark relative" : ""}`}
    >
      <div>
        <h3 className="mb-2 h5">{name}</h3>
        <p className="mb-8">{description}</p>
        <h4 className="h1">
          <span>$</span><span className="price" data-base={price}>{price}</span>
          <span className="opacity-60 h6 font-normal">/ per month</span>
        </h4>
      </div>

      {
        popular && (
          <span className="absolute right-10 top-3 px-3 py-0.5 bg-tertiary rounded-full text-text-dark sm">
            Popular
          </span>
        )
      }

      {
        button.enable && (
          <a className="btn btn-primary w-full text-center" href={button.link}>
            {button.label}
          </a>
        )
      }

      <ul className="space-y-4 text-text-light">
        {
          features.map((feature, i) => (
            <li key={`${feature}-${i}`} className="flex items-center gap-2">
              <ImageFallback width={24} height={24} src="/images/icons/Plus.svg" alt="" />
              {feature}
            </li>
          ))
        }
      </ul>
    </article>

  )
}

export default PricingCardV2;
