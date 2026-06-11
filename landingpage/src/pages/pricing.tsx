import Head from "next/head";
import Section from "@/common/components/containers/Section";
import AppLayout from "@/common/layouts/AppLayout";
import PageHeader from "@/common/modules/PageHeader";
import DynamicPricingTable from "@/common/modules/DynamicPricingTable";
import {
  PricingPageHeaderContent,
} from "@/content/PricingTable.Content";

export default function PricingPage() {
  return (
    <>
      {/* Meta Tags */}
      <Head>
        <title>Pricing - AURAS Pay</title>
        <meta name="description" content="Simple, transparent pricing for crypto payments. No monthly fees, no hidden costs." />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <AppLayout>
        <PageHeader center {...PricingPageHeaderContent} />

        <Section background="lighter" className="px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-white mb-4">
              Simple, Transparent Pricing
            </h2>
            <p className="text-lg text-gray-300 max-w-2xl mx-auto">
              Prepaid transaction credits. No monthly fees, no hidden costs, no surprises. Pay only for what you use.
            </p>
          </div>
          <DynamicPricingTable />
          <div className="text-center mt-8">
            <p className="text-sm text-gray-400">
              🔷 Additional transaction packs available anytime. All prices exclude Solana network fees (~$0.00025 per transaction).
            </p>
          </div>
        </Section>
      </AppLayout>
    </>
  );
}
