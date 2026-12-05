'use client';

import type { ComponentProps } from 'react';
import NextLink from 'next/link';

// Fetch the destination when a visitor navigates. Link-heavy pages otherwise
// request route payloads as links enter view, even when nobody opens them.
export default function Link(props: Omit<ComponentProps<typeof NextLink>, 'prefetch'>) {
  return <NextLink {...props} prefetch={false} />;
}
