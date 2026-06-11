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

const PricingTableMobileV1 = ({ features, planNames }: Props) => {
  const plans = [
    {
      name: planNames.starter,
      getValue: (feature: Props["features"][number]) => feature.starter,
    },
    {
      name: planNames.professional,
      getValue: (feature: Props["features"][number]) => feature.professional,
    },
    {
      name: planNames.enterprise,
      getValue: (feature: Props["features"][number]) => feature.enterprise,
    },
  ];

  return (
    <div className="md:hidden flex flex-col gap-8">
      {
        plans.map((plan, i) => (
          <table key={`${plan.name}-${i}`} className="min-w-full border border-border text-left">
            <thead className="text-text-light">
              <tr>
                <th
                  colSpan={2}
                  className="w-[40%] h6 font-semibold p-6 border border-border"
                >
                  Features
                </th>
                <th className="w-[20%] text-xl leading-[34px] font-semibold p-6 border border-border text-center">
                  {plan.name}
                </th>
              </tr>
            </thead>

            <tbody>
              {features.map((feature, i) => {
                const value = plan.getValue(feature);
                return (
                  <tr key={`${feature.name}-${i}`}>
                    <td colSpan={2} className="w-[40%] p-6 border border-border">
                      <h6>{feature.name}</h6>
                      <p className="mt-1">{feature.description}</p>
                    </td>
                    <td className="w-[20%] p-6 border border-border text-center">
                      {value === "active" ? (
                        <ImageFallback
                          className="mx-auto"
                          src="/images/icons/active.svg"
                          alt=""
                          aria-hidden="true"
                          width={24}
                          height={24}
                        />
                      ) : value === "cross" ? (
                        <ImageFallback
                          className="mx-auto"
                          src="/images/icons/cross.svg"
                          alt=""
                          aria-hidden="true"
                          width={24}
                          height={24}
                        />
                      ) : (
                        value
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        ))
      }
    </div>
  )
}

export default PricingTableMobileV1;
