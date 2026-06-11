export type RegularPage = {
  frontmatter: {
    title: string;
    badge: string;
    meta_title?: string;
    description?: string;
    image?: string;
    draft: boolean;
  };
  content: string;
  slug?: string;
};

export type THomepage = {
  frontmatter: {
    hero_section: {
      badge: {
        enable: boolean;
        title: string;
        platform: string;
      };
      banner: {
        title: string;
        content: string;
        button: {
          enable: boolean;
          label: string;
          link: string;
        };
        video_button: {
          enable: boolean;
          label: string;
          yt_id: string;
        };
      };
      facts: {
        enable: boolean;
        first_part: {
          title: string;
          content: string;
          image: string;
        };
        face_scan_part: {
          title: string;
          content: string;
          image: string;
          counter: {
            target: number;
            prefix?: string;
            suffix?: string;
            text?: string;
          };
        };
        last_part: {
          title: string;
          success_rate: {
            title: string;
            success: {
              target: number;
              prefix?: string;
              suffix?: string;
              text?: string;
            };
            progress: {
              target: number;
              prefix?: string;
              suffix?: string;
              text?: string;
            };
            failed: {
              target: number;
              prefix?: string;
              suffix?: string;
              text?: string;
            };
          };
        };
      };
    };
    solutions_section: {
      enable: boolean;
      title: string;
      badge: string;
      left_content: {
        title: string;
        content: string;
        logo: string;
        button: {
          enable: boolean;
          label: string;
          link: string;
        };
      };
      middle_content: {
        title: string;
        content: string;
        image: string;
        floating_card: {
          enable: boolean;
          title: string;
          content: string;
          counter: {
            target: number;
            prefix?: string;
            suffix?: string;
          };
        };
        arrow_button: {
          enable: boolean;
          link: string;
        };
      };
      right_content: {
        items: Array<{
          title: string;
          content: string;
          icon: string;
        }>;
      };
    };
    key_points_section: {
      enable: boolean;
      badge: string;
      title: string;
      content: string;
      points: Array<{
        title: string;
        content: string;
        image: string;
      }>;
    };
    services_section: {
      enable: boolean;
      badge: string;
      title: string;
      content: string;
      button: {
        enable: boolean;
        label: string;
        link: string;
      };
    };
    blog_section: {
      enable: boolean;
      badge: string;
      title: string;
      content: string;
    };
  };
  content: string;
  slug?: string;
};

export type TServices = RegularPage & {
  frontmatter: RegularPage["frontmatter"] & {
    services: Array<{
      title: string;
      content: string;
      image: string;
      featured: boolean;
      categories: string[];
      arrow_button: {
        enable: boolean;
        link: string;
      };
    }>;
    key_points_section: {
      enable: boolean;
      badge: string;
      title: string;
      content: string;
      points: Array<{
        title: string;
        content: string;
        image: string;
      }>;
    };
  };
};

export type TBlog = RegularPage & {
  frontmatter: RegularPage["frontmatter"] & {
    categories: string[];
    author: string;
    tags: string[];
    featured: boolean;
    featured_section?: {
      enable: boolean;
      badge: string;
      title: string;
    };
  };
};

export type TAboutV1 = RegularPage & {
  frontmatter: RegularPage["frontmatter"] & {
    gallery: {
      enable: boolean;
      title: string;
      images: string[];
      facts: Array<{
        label: string;
        counter: {
          target: number;
          prefix?: string;
          suffix?: string;
        };
      }>;
    };
    mission: {
      enable: boolean;
      title: string;
      badge: string;
      content: string;
      facts: Array<{
        label: string;
        counter: {
          target: number;
          prefix?: string;
          suffix?: string;
        };
      }>;
    };
    team: {
      enable: boolean;
      badge: string;
      title: string;
      content: string;
    };
  };
};

export type TAboutV2 = RegularPage & {
  frontmatter: RegularPage["frontmatter"] & {
    contact: {
      enable: boolean;
      title: string;
      content: string;
      button: {
        enable: boolean;
        label: string;
        link: string;
      };
    };
    key_points_section: {
      enable: boolean;
      badge: string;
      title: string;
      content: string;
      points: Array<{
        title: string;
        content: string;
        image: string;
      }>;
    };
    mission: {
      enable: boolean;
      title: string;
      content: string;
      image: string;
      counters: Array<{
        target: number;
        prefix?: string;
        suffix?: string;
        label: string;
      }>;
    };
    metrics: {
      enable: boolean;
      badge: string;
      title: string;
      content: string;
      button: {
        enable: boolean;
        label: string;
        link: string;
      };
      counters: Array<{
        target: number;
        prefix?: string;
        suffix?: string;
        label: string;
      }>;
    };
    team: {
      enable: boolean;
      badge: string;
      title: string;
      content: string;
    };
  };
};

export type TTeam = RegularPage & {
  frontmatter: RegularPage["frontmatter"] & {
    members: Array<{
      name: string;
      role: string;
      photo: string;
      featured: boolean;
    }>;
    cta_section: {
      enable: boolean;
      title: string;
      subtitle: string;
      description: string;
      image: string;
      button: {
        enable: boolean;
        label: string;
        link: string;
      };
    };
    key_points_section: {
      enable: boolean;
      badge: string;
      title: string;
      content: string;
      points: Array<{
        title: string;
        content: string;
        image: string;
      }>;
    };
  };
};

export type TPricingV1 = RegularPage & {
  frontmatter: RegularPage["frontmatter"] & {
    pricing: {
      pricing_toggle: {
        monthly_label: string;
        annually_label: string;
        annual_discount: number;
      };
      pricing_plans: Array<{
        name: string;
        description: string;
        price: number;
        popular: boolean;
        features: string[];
        button: {
          enable: boolean;
          label: string;
          link: string;
        };
      }>;
    };
    startup_boost: {
      enable: boolean;
      title: string;
      description: string;
      button: {
        enable: boolean;
        label: string;
        link: string;
      };
    };
    comparison_section: {
      badge: string;
      title: string;
      description: string;
      comparison_table: {
        features: Array<{
          name: string;
          description: string;
          starter: string;
          professional: string;
          enterprise: string;
        }>;
      };
    };
  };
};

export type TPricingV2 = RegularPage & {
  frontmatter: RegularPage["frontmatter"] & {
    pricing: {
      pricing_toggle: {
        monthly_label: string;
        annually_label: string;
        annual_discount: number;
      };
      pricing_plans: Array<{
        name: string;
        description: string;
        price: number;
        popular: boolean;
        features: string[];
        button: {
          enable: boolean;
          label: string;
          link: string;
        };
      }>;
    };
    comparison_section: {
      badge: string;
      title: string;
      description: string;
      comparison_table: {
        features: Array<{
          name: string;
          description: string;
          starter: string;
          professional: string;
          enterprise: string;
          corporate: string; // New field added in V2
        }>;
      };
    };
    testimonial: {
      enable: boolean;
      author: {
        name: string;
        position: string;
        image: string;
        feedback: string;
      };
    };
  };
};

export type TAuthors = RegularPage & {
  frontmatter: RegularPage["frontmatter"] & {
    social: Array<{
      name: string;
      icon: string;
      link?: string;
    }>;
  };
};

export type TReviews = RegularPage & {
  frontmatter: RegularPage["frontmatter"] & {
    reviews: Array<{
      name: string;
      designation: string;
      avatar: string;
      rating: number; // Rating should be between 1 and 5
      content: string;
    }>;
  };
};

export type THowItWorks = RegularPage & {
  frontmatter: RegularPage["frontmatter"] & {
    steps: Array<{
      badge: string;
      title: string;
      content: string;
      image: string;
    }>;
  };
};

export type TContact = RegularPage & {};

export type TPages = RegularPage & {};

// Sections
export type TBrandPartners = {
  frontmatter: {
    enable: boolean;
    partners: Array<{
      logo: string;
      name: string;
    }>;
  };
  content: string;
  slug?: string;
};

export type TSteps = {
  frontmatter: {
    enable: boolean;
    badge: string;
    title: string;
    content: string;
    steps: Array<{
      badge: string;
      title: string;
      content: string;
      image: string;
    }>;
  };
  content: string;
  slug?: string;
};

export type TTestimonial = {
  frontmatter: {
    enable: boolean;
    badge: string;
    title: string;
    content: string;
    testimonials: Array<{
      name: string;
      designation: string;
      avatar: string;
      rating: number; // Rating between 1 and 5
      content: string;
    }>;
    facts: {
      enable: boolean;
      title: string;
      content: string;
      counter: {
        target: number;
        suffix: string;
        prefix: string;
        text: string;
      };
    };
  };
  content: string;
  slug?: string;
};

export type TFaqs = {
  frontmatter: {
    enable: boolean;
    badge: string;
    title: string;
    content: string;
    button: {
      enable: boolean;
      label: string;
      link: string;
    };
    faqs: Array<{
      question: string;
      answer: string;
    }>;
  };
  content: string;
  slug?: string;
};
export type TCallToAction = {
  frontmatter: {
    enable: boolean;
    title: string;
    image: string;
    content: string;
    button: {
      enable: boolean;
      label: string;
      link: string;
    };
    bars: Array<{
      counter: {
        target: number;
        suffix?: string;
        prefix?: string;
      };
      label: string;
      percentage: number; // Should be between 0 and 100
    }>;
  };
  content: string;
  slug?: string;
};
