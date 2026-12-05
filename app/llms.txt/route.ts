import { BRAND, TAGLINE, CONTACT } from '@/content/site';
import { PRACTICE_GROUPS, SERVICES, serviceHref, practiceHref } from '@/content/services';
import { TOOL_GROUPS, toolHref } from '@/content/tools';
import { CLUSTERS, clusterHref, guideHref } from '@/content/guides';
import {
  POST_CLUSTERS,
  postClusterHref,
  postHref,
} from '@/content/posts';
import { managedArticles, managedGuides } from '@/lib/editorial-content';
import { RATES_REVIEWED } from '@/content/provenance';
import { absoluteUrl } from '@/lib/seo';

/**
 * llms.txt, the proposed convention for telling an AI assistant what a site is
 * and where its substance lives.
 *
 * Generated from the same content layer as the sitemap rather than written by
 * hand, for the same reason: a service added to `content/services/` should not
 * need a second edit here to be discoverable.
 *
 * Plain text, not markdown-rendered HTML, so it stays readable to a crawler
 * that fetches it directly.
 */

export const dynamic = 'force-dynamic';

export async function GET() {
  const [publishedGuides, publishedPosts] = await Promise.all([managedGuides(), managedArticles()]);
  const activeGuideClusters = CLUSTERS.filter((cluster) => publishedGuides.some((guide) => guide.cluster === cluster.slug));
  const activeArticleClusters = POST_CLUSTERS.filter((cluster) => publishedPosts.some((post) => post.cluster === cluster.slug));
  const lines: string[] = [];

  lines.push(`# ${BRAND.name}`);
  lines.push('');
  lines.push(`> ${TAGLINE}`);
  lines.push('');
  lines.push(
    `${BRAND.name} is a firm in ${CONTACT.address.city}, Pakistan, offering ${SERVICES.length} services across software and AI, growth and e-commerce, and corporate, tax and legal work. One contract, one accountable team.`,
  );
  lines.push('');

  lines.push('## Contact');
  lines.push('');
  lines.push(`- Email: ${CONTACT.email}`);
  lines.push(`- Phone: ${CONTACT.phone}`);
  lines.push(`- Hours: ${CONTACT.hours}`);
  lines.push(`- Enquiries: ${absoluteUrl('/contact')}`);
  lines.push('');

  for (const { practice, groups } of PRACTICE_GROUPS) {
    lines.push(`## ${practice.title}`);
    lines.push('');
    lines.push(`- [${practice.title}](${absoluteUrl(practiceHref(practice.slug))})`);
    for (const group of groups) {
      for (const service of group.services) {
        lines.push(
          `- [${service.title}](${absoluteUrl(serviceHref(service))}): ${service.oneLiner}`,
        );
      }
    }
    lines.push('');
  }

  // Derived from TOOLS, the same way the services above are derived from
  // SERVICES. The calculator used to be written out here by hand, which was
  // fine while it was the only one and would have quietly omitted the second.
  lines.push('## Tools');
  lines.push('');
  lines.push(`- [Tools](${absoluteUrl('/tools')}): free calculators, computed in the browser.`);
  for (const group of TOOL_GROUPS) {
    for (const tool of group.tools) {
      lines.push(`- [${tool.title}](${absoluteUrl(toolHref(tool))}): ${tool.card}`);
    }
  }
  lines.push('');

  /* Guides, derived from PUBLISHED_GUIDES for the same reason the tools are
     derived from TOOL_GROUPS. An AI crawler reading this file is exactly the
     audience a reference guide is written for, so listing them individually
     rather than only the hub is deliberate. */
  if (publishedGuides.length > 0) {
    lines.push('## Guides');
    lines.push('');
    lines.push(
      `- [Guides](${absoluteUrl('/guides')}): reference answers on Pakistani tax and company compliance, each citing the section it comes from.`,
    );
    /* How the figures are produced, stated once for a crawler that reads this
       file instead of fetching every guide. It is the thing that distinguishes
       these pages from a tax blog, and it is invisible unless said plainly. */
    lines.push(
      `- Every rate in these guides is rendered from the same modules the site's calculators compute with, reconciled against the Income Tax Ordinance 2001 and the current Finance Act on each build, so a guide cannot state a figure its calculator disagrees with. Each guide names the provision it rests on, for example "section 231B(2)", rather than restating a number without a source. Where the law could not be established, the guide says so instead of guessing. Figures last checked against the statute on ${RATES_REVIEWED}.`,
    );
    for (const cluster of activeGuideClusters) {
      lines.push(`- [${cluster.title}](${absoluteUrl(clusterHref(cluster.slug))}): ${cluster.card}`);
    }
    for (const guide of publishedGuides) {
      lines.push(`- [${guide.title}](${absoluteUrl(guideHref(guide))}): ${guide.card}`);
    }
    lines.push('');
  }

  /* Posts, listed individually for the same reason the guides are. The
     sourcing sentence is different on purpose: guides rest on one statute named
     once, posts rest on their own sources, and the honest summary for a crawler
     is that each post carries its own citations with the date they were read. */
  if (publishedPosts.length > 0) {
    lines.push('## Blog');
    lines.push('');
    lines.push(
      `- [Blog](${absoluteUrl('/blog')}): dated arguments about what software and automation cost, and where they break.`,
    );
    lines.push(
      '- Every figure in these posts is sourced to the page it came from and the date it was read, listed at the foot of each post and emitted as schema citations. Prices are quoted in a named currency with the billing period stated. Each post also carries an explicit statement of what it does not cover. Where a primary document could not be retrieved, the post is not written rather than sourced second-hand.',
    );
    for (const cluster of activeArticleClusters) {
      lines.push(
        `- [${cluster.title}](${absoluteUrl(postClusterHref(cluster.slug))}): ${cluster.card}`,
      );
    }
    for (const post of publishedPosts) {
      lines.push(
        `- [${post.title}](${absoluteUrl(postHref(post))}), ${post.publishedAt.slice(0, 10)}: ${post.card}`,
      );
    }
    lines.push('');
  }

  lines.push('## About');
  lines.push('');
  lines.push(`- [How we work](${absoluteUrl('/about')})`);
  lines.push(`- [Results](${absoluteUrl('/work')})`);
  lines.push(`- [Privacy](${absoluteUrl('/privacy')}): contact-form data and consent-controlled Google Analytics and TikTok measurement.`);
  lines.push(`- [Terms](${absoluteUrl('/terms')})`);
  lines.push('');

  return new Response(lines.join('\n'), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=0, must-revalidate',
      // Share the public index at the CDN for five minutes so repeat crawler
      // requests reuse it while editorial changes and scheduled posts appear promptly.
      'Vercel-CDN-Cache-Control': 'public, s-maxage=300',
    },
  });
}
