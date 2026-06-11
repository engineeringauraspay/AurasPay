import ImageFallback from '@/helpers/ImageFallback';
import { TableFeature, TTableComparison } from './PricingTableV2';

const PricingTableMobileV2 = ({ features, planNames }: TTableComparison) => {

  const plans = [
    {
      name: planNames.starter,
      getValue: (feature: TableFeature) => feature.starter,
      headerClass: "text-xl p-6 border-none text-center",
    },
    {
      name: planNames.professional,
      getValue: (feature: TableFeature) => feature.professional,
      headerClass: "text-xl p-6 text-center bg-dark",
      rowClass: "bg-dark",
    },
    {
      name: planNames.enterprise,
      getValue: (feature: TableFeature) => feature.enterprise,
      headerClass: "text-xl p-6 border-none text-center",
    },
    {
      name: planNames.corporate,
      getValue: (feature: TableFeature) => feature.corporate,
      headerClass: "text-xl font-semibold p-6 border-none text-center",
    },
  ];
  return (
    <div className="space-y-4 lg:hidden">
      {
        plans.map((plan) => (
          <table key={plan.name} className="min-w-full text-left border-separate border-spacing-0 border border-border rounded-2xl overflow-hidden">
            <thead className="text-text-light">
              <tr>
                <th colSpan={2} className="h5 p-6 border-none">
                  Features
                </th>
                <th className={plan.headerClass}>{plan.name}</th>
              </tr>
            </thead>
            <tbody>
              {features.map((feature, i) => {
                const value = plan.getValue(feature);
                return (
                  <tr key={`${feature.name}-${i}`}>
                    <td colSpan={2} className="p-6 border-none">
                      <h6>{feature.name}</h6>
                      <p className="mt-1">{feature.description}</p>
                    </td>
                    <td
                      className={`p-6 border-none ${plan.rowClass || ""} ${value === "active" || value === "cross" ? "" : "text-center"}`}
                    >
                      {value === "active" ? (
                        <ImageFallback
                          className="h-6 w-6 mx-auto"
                          src="/images/icons/active.svg"
                          alt=""
                          aria-hidden="true"
                          width={24}
                          height={24}
                        />
                      ) : value === "cross" ? (
                        <ImageFallback
                          className="h-6 w-6 mx-auto"
                          src="/images/icons/cross.svg"
                          alt=""
                          aria-hidden="true"
                          width={24}
                          height={24}
                        />
                      ) : (
                        <span className="text-center block">{value}</span>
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

export default PricingTableMobileV2;
