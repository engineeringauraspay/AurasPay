import ImageFallback from "@/helpers/ImageFallback";
import { TPricingV1 } from "@/types";

type Props = {
  features: TPricingV1["frontmatter"]["comparison_section"]["comparison_table"]["features"];
  planNames: {
    starter: string;
    professional: string;
    enterprise: string;
  };
};



const PricingTableV1 = ({ features, planNames }: Props) => {
  return (
    <div className="overflow-x-auto hidden md:block">
      <table className="min-w-full border border-border text-left">
        <thead className="text-text-light">
          <tr>
            {/* Wider column (colspan=2) for Features */}
            <th colSpan={2} className="w-[40%] h6 p-6 border border-border">
              Features
            </th>
            {/* Equal width for others */}
            <th className="w-[20%] h6 p-6 border border-border text-center">
              {planNames.starter}
            </th>
            <th className="w-[20%] h6 p-6 border border-border text-center">
              {planNames.professional}
            </th>
            <th className="w-[20%] h6 p-6 border border-border text-center">
              {planNames.enterprise}
            </th>
          </tr>
        </thead>

        <tbody>
          {
            features.map((feature, i) => (
              <tr key={`${feature.name}-${i}`}>
                <td colSpan={2} className="w-[40%] p-6 border border-border">
                  <h6>{feature.name}</h6>
                  <p className="mt-1">{feature.description}</p>
                </td>
                <td className="w-[20%] p-6 border border-border text-center">
                  {feature.starter === "active" ? (
                    <ImageFallback
                      className="mx-auto"
                      src="/images/icons/active.svg"
                      alt=""
                      aria-hidden="true"
                      width={24}
                      height={24}
                    />
                  ) : feature.starter === "cross" ? (
                    <ImageFallback
                      className="mx-auto"
                      src="/images/icons/cross.svg"
                      alt=""
                      aria-hidden="true"
                      width={24}
                      height={24}
                    />
                  ) : (
                    feature.starter
                  )}
                </td>
                <td className="w-[20%] p-6 border border-border text-center">
                  {feature.professional === "active" ? (
                    <ImageFallback
                      className="mx-auto"
                      src="/images/icons/active.svg"
                      alt=""
                      aria-hidden="true"
                      width={24}
                      height={24}
                    />
                  ) : feature.professional === "cross" ? (
                    <ImageFallback
                      className="mx-auto"
                      src="/images/icons/cross.svg"
                      alt=""
                      aria-hidden="true"
                      width={24}
                      height={24}
                    />
                  ) : (
                    feature.professional
                  )}
                </td>
                <td className="w-[20%] p-6 border border-border text-center">
                  {feature.enterprise === "active" ? (
                    <ImageFallback
                      className="mx-auto"
                      src="/images/icons/active.svg"
                      alt=""
                      aria-hidden="true"
                      width={24}
                      height={24}
                    />
                  ) : feature.enterprise === "cross" ? (
                    <ImageFallback
                      className="mx-auto"
                      src="/images/icons/cross.svg"
                      alt=""
                      aria-hidden="true"
                      width={24}
                      height={24}
                    />
                  ) : (
                    feature.enterprise
                  )}
                </td>
              </tr>
            ))
          }
        </tbody>
      </table>
    </div>

  )
}

export default PricingTableV1;
