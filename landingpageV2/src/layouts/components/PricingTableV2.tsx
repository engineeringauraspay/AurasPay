import ImageFallback from "@/helpers/ImageFallback";

export type TableFeature = {
  name: string;
  description: string;
  starter: string;
  professional: string;
  enterprise: string;
  corporate: string;
}

export type TTableComparison = {
  features: TableFeature[];
  planNames: {
    starter: string;
    professional: string;
    enterprise: string;
    corporate: string;
  };
}

const PricingTableV2 = ({ features, planNames }: TTableComparison) => {
  return (
    <div className="overflow-x-auto hidden lg:block">
      <table className="min-w-full text-left">
        <thead className="text-text-light">
          <tr>
            <th colSpan={2} className="h5 p-6 border-none"> Features </th>
            <th scope="col" className="p-6 border-none text-center h5">
              {planNames.starter}
            </th>
            <th scope="col" className="p-6 h5 text-center bg-dark rounded-t-3xl">
              {planNames.professional}
            </th>
            <th scope="col" className="p-6 border-none text-center h5">
              {planNames.enterprise}
            </th>
            <th scope="col" className="p-6 border-none text-center h5">
              {planNames.corporate}
            </th>
          </tr>
        </thead>

        <tbody>
          {
            features.map((feature, i) => (
              <tr key={i}>
                <td colSpan={2} className="p-6 border-none">
                  <h6>{feature.name}</h6>
                  <p className="mt-1">{feature.description}</p>
                </td>
                <td className="p-6 border-none text-center">
                  {feature.starter === "active" ? (
                    <ImageFallback
                      className="h-6 w-6 mx-auto"
                      src="/images/icons/active.svg"
                      alt=""
                      aria-hidden="true"
                      width={24}
                      height={24}
                    />
                  ) : feature.starter === "cross" ? (
                    <ImageFallback
                      className="h-6 w-6 mx-auto"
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
                <td className="p-6 bg-dark text-center">
                  {feature.professional === "active" ? (
                    <ImageFallback
                      className="h-6 w-6 mx-auto"
                      src="/images/icons/active.svg"
                      alt=""
                      aria-hidden="true"
                      width={24}
                      height={24}
                    />
                  ) : feature.professional === "cross" ? (
                    <ImageFallback
                      className="h-6 w-6 mx-auto"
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
                <td className="p-6 border-none text-center">
                  {feature.enterprise === "active" ? (
                    <ImageFallback
                      className="h-6 w-6 mx-auto"
                      src="/images/icons/active.svg"
                      alt=""
                      aria-hidden="true"
                      width={24}
                      height={24}
                    />
                  ) : feature.enterprise === "cross" ? (
                    <ImageFallback
                      className="h-6 w-6 mx-auto"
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
                <td className="p-6 border-none text-center">
                  {feature.corporate === "active" ? (
                    <ImageFallback
                      className="h-6 w-6 mx-auto"
                      src="/images/icons/active.svg"
                      alt=""
                      aria-hidden="true"
                      width={24}
                      height={24}
                    />
                  ) : feature.corporate === "cross" ? (
                    <ImageFallback
                      className="h-6 w-6 mx-auto"
                      src="/images/icons/cross.svg"
                      alt=""
                      aria-hidden="true"
                      width={24}
                      height={24}
                    />
                  ) : (
                    feature.corporate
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

export default PricingTableV2;
