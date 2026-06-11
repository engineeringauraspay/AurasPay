'use client';

import { useEffect } from 'react';

interface LocaleHandlerProps {
  locale: string;
}

export default function LocaleHandler({ locale }: LocaleHandlerProps) {
  useEffect(() => {
    // Set language and direction attributes
    document.documentElement.lang = locale;
    document.documentElement.dir = locale === 'ar' ? 'rtl' : 'ltr';
  }, [locale]);

  return null;
}
