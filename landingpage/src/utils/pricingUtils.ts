import { PricingCardType } from '@/common/components/cards/PricingCard';
import { SubscriptionPlan } from '@/services/api';

// Pricing translations
const pricingTranslations: Record<string, { en: string; ar: string }> = {
  // Plan names
  "Pay as You Go": { en: "Pay as You Go", ar: "الدفع حسب الاستخدام" },
  "Starter Plan": { en: "Starter Plan", ar: "خطة البداية" },
  "Growth Plan": { en: "Growth Plan", ar: "خطة النمو" },
  "Enterprise Plan": { en: "Enterprise Plan", ar: "خطة المؤسسات" },

  // Descriptions
  "Perfect for small businesses with occasional payment needs": { en: "Perfect for small businesses with occasional payment needs", ar: "مثالية للشركات الصغيرة ذات احتياجات الدفع العرضية" },
  "Great for growing businesses needing API integration": { en: "Great for growing businesses needing API integration", ar: "رائعة للشركات النامية التي تحتاج إلى تكامل API" },
  "Perfect for businesses with regular API usage": { en: "Perfect for businesses with regular API usage", ar: "مثالية للشركات ذات الاستخدام المنتظم لواجهة API" },
  "Best for high-volume merchants and enterprise applications": { en: "Best for high-volume merchants and enterprise applications", ar: "الأفضل للتجار ذوي الحجم الكبير وتطبيقات المؤسسات" },

  // Intervals
  "per month": { en: "per month", ar: "شهرياً" },
  "per credit": { en: "per credit", ar: "لكل رصيد" },

  // Features
  "Buy Credits Anytime": { en: "Buy Credits Anytime", ar: "شراء الرصيد في أي وقت" },
  "Payment Links & QR Codes": { en: "Payment Links & QR Codes", ar: "روابط الدفع ورموز QR" },
  "Basic Dashboard Analytics": { en: "Basic Dashboard Analytics", ar: "تحليلات لوحة التحكم الأساسية" },
  "Email Support": { en: "Email Support", ar: "دعم البريد الإلكتروني" },
  "Credits Never Expire": { en: "Credits Never Expire", ar: "الرصيد لا ينتهي" },
  "⚠️ No API Access": { en: "⚠️ No API Access", ar: "⚠️ بدون وصول API" },
  "Dashboard Use Only": { en: "Dashboard Use Only", ar: "استخدام لوحة التحكم فقط" },
  "250 Credits/Month": { en: "250 Credits/Month", ar: "250 رصيد/شهر" },
  "Full API Access": { en: "Full API Access", ar: "وصول كامل لواجهة API" },
  "Advanced Dashboard & Analytics": { en: "Advanced Dashboard & Analytics", ar: "لوحة تحكم وتحليلات متقدمة" },
  "Credits Reset Monthly": { en: "Credits Reset Monthly", ar: "يتم إعادة تعيين الرصيد شهرياً" },
  "Integration Support": { en: "Integration Support", ar: "دعم التكامل" },
  "850 Credits/Month": { en: "850 Credits/Month", ar: "850 رصيد/شهر" },
  "Full API Access & Webhooks": { en: "Full API Access & Webhooks", ar: "وصول كامل لـ API و Webhooks" },
  "Custom Payment Pages": { en: "Custom Payment Pages", ar: "صفحات دفع مخصصة" },
  "Priority Support": { en: "Priority Support", ar: "دعم ذو أولوية" },
  "Bulk Transaction Reports": { en: "Bulk Transaction Reports", ar: "تقارير المعاملات الجماعية" },
  "2000 Credits/Month": { en: "2000 Credits/Month", ar: "2000 رصيد/شهر" },
  "White-label Payment Pages": { en: "White-label Payment Pages", ar: "صفحات دفع بعلامة تجارية خاصة" },
  "Custom Integration Support": { en: "Custom Integration Support", ar: "دعم التكامل المخصص" },
  "Dedicated Account Manager": { en: "Dedicated Account Manager", ar: "مدير حساب مخصص" },
  "Advanced Fraud Protection": { en: "Advanced Fraud Protection", ar: "حماية متقدمة من الاحتيال" },
  "Custom Reporting & Analytics": { en: "Custom Reporting & Analytics", ar: "تقارير وتحليلات مخصصة" },

  // Button texts
  "Get Started": { en: "Get Started", ar: "ابدأ الآن" },
  "Subscribe Now": { en: "Subscribe Now", ar: "اشترك الآن" },
  "Scale Your Business": { en: "Scale Your Business", ar: "قم بتوسيع أعمالك" },
  "Go Enterprise": { en: "Go Enterprise", ar: "انتقل للمؤسسات" },
  "Choose Plan": { en: "Choose Plan", ar: "اختر الخطة" },
};

/**
 * Transform subscription plan data from API to PricingCard format
 */
export function transformSubscriptionPlanToPricingCard(plan: SubscriptionPlan): PricingCardType {
  // Determine if this plan should be featured (Starter Plan is featured/most popular)
  const isFeatured = plan.name === 'starter' || plan.displayName.toLowerCase().includes('starter');

  // Format price
  const formattedPrice = `$${plan.price}`;

  // Format interval based on plan type
  const formattedInterval = plan.isMonthly ? 'per month' : 'per credit';

  // Get button text based on plan type
  const getButtonText = (planName: string): string => {
    switch (planName.toLowerCase()) {
      case 'starter':
        return 'Subscribe Now';
      case 'growth':
        return 'Scale Your Business';
      case 'enterprise':
        return 'Go Enterprise';
      case 'payasyougo':
        return 'Get Started';
      default:
        return 'Choose Plan';
    }
  };

  return {
    name: plan.displayName,
    description: plan.description,
    price: formattedPrice,
    interval: formattedInterval,
    features: plan.features,
    featured: isFeatured,
    buttton: {
      title: getButtonText(plan.name),
      href: '/register',
      type: isFeatured ? 'primary' : 'secondary',
    },
  };
}

/**
 * Transform array of subscription plans to pricing cards
 */
export function transformSubscriptionPlansToCards(plans: SubscriptionPlan[]): PricingCardType[] {
  return plans
    .filter(plan => plan.isActive !== false) // Show plans unless explicitly inactive
    .sort((a, b) => a.sortOrder - b.sortOrder) // Sort by sortOrder
    .map(transformSubscriptionPlanToPricingCard);
}

/**
 * Fallback pricing data in case API fails
 */
export const fallbackPricingData: PricingCardType[] = [
  {
    name: "Pay as You Go",
    description: "Perfect for small businesses with occasional payment needs",
    price: "$1",
    interval: "per credit",
    features: [
      "Buy Credits Anytime",
      "Payment Links & QR Codes",
      "Basic Dashboard Analytics",
      "Email Support",
      "Credits Never Expire",
      "⚠️ No API Access",
      "Dashboard Use Only"
    ],
    buttton: {
      title: "Get Started",
      href: "/register",
      type: "secondary",
    },
  },
  {
    name: "Starter Plan",
    description: "Great for growing businesses needing API integration",
    price: "$40",
    interval: "per month",
    featured: true,
    features: [
      "250 Credits/Month",
      "Full API Access",
      "Payment Links & QR Codes",
      "Advanced Dashboard & Analytics",
      "Email Support",
      "Credits Reset Monthly",
      "Integration Support"
    ],
    buttton: {
      title: "Subscribe Now",
      href: "/register",
      type: "primary",
    },
  },
  {
    name: "Growth Plan",
    description: "Perfect for businesses with regular API usage",
    price: "$110",
    interval: "per month",
    features: [
      "850 Credits/Month",
      "Full API Access & Webhooks",
      "Custom Payment Pages",
      "Advanced Dashboard & Analytics",
      "Priority Support",
      "Credits Reset Monthly",
      "Bulk Transaction Reports"
    ],
    buttton: {
      title: "Scale Your Business",
      href: "/register",
      type: "secondary",
    },
  },
  {
    name: "Enterprise Plan",
    description: "Best for high-volume merchants and enterprise applications",
    price: "$270",
    interval: "per month",
    features: [
      "2000 Credits/Month",
      "Full API Access & Webhooks",
      "White-label Payment Pages",
      "Custom Integration Support",
      "Dedicated Account Manager",
      "Credits Reset Monthly",
      "Advanced Fraud Protection",
      "Custom Reporting & Analytics"
    ],
    buttton: {
      title: "Go Enterprise",
      href: "/register",
      type: "secondary",
    },
  },
];

/**
 * Translate pricing plans to the specified language
 */
export function translatePricingPlans(
  plans: PricingCardType[],
  language: 'en' | 'ar'
): PricingCardType[] {
  if (language === 'en') {
    return plans; // No translation needed for English
  }

  return plans.map(plan => ({
    ...plan,
    name: plan.name && pricingTranslations[plan.name]?.[language] || plan.name,
    description: plan.description && pricingTranslations[plan.description]?.[language] || plan.description,
    interval: plan.interval && pricingTranslations[plan.interval]?.[language] || plan.interval,
    features: plan.features.map(feature =>
      pricingTranslations[feature]?.[language] || feature
    ),
    buttton: {
      ...plan.buttton,
      title: pricingTranslations[plan.buttton.title]?.[language] || plan.buttton.title,
    },
  }));
}
