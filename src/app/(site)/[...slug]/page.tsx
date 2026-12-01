import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SiteService } from "@/app/api/services/siteService";
import ElementorRenderer from "@/app/(site)/_components/elementor/ElementorRenderer";
import { isSiteEditorFromCookies } from "@/app/api/utils/staffSession";
import Breadcrumb from "@/app/(site)/_components/shared/Breadcrumb";
import { cleanContent } from "@/app/api/utils/cleanContent";

type Props = { params: Promise<{ slug: string[] }>; searchParams: Promise<{ preview?: string }> };
const decode = (s: string) => {
  try {
    return decodeURIComponent(s);
  } catch {
    return s;
  }
};

/** Pages visible to everyone; a signed-in website editor adding ?preview=1 can also open drafts. */
const find = async (slug: string, preview = false) => {
  const draft = preview && (await isSiteEditorFromCookies());
  return (await SiteService.getPage(slug, "page", { includeDraft: draft })) ?? (await SiteService.getPage(slug, "post", { includeDraft: draft }));
};

// WordPress pages were flat (/aboutus/), so only a single path segment is a page slug.
const slugOf = (parts: string[]) => decode(parts[0]);

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { slug } = await params;
  const preview = (await searchParams).preview === "1";
  const page = slug.length === 1 ? await find(slugOf(slug), preview) : null;
  return { title: page?.seo?.title || page?.title || "Page not found", description: page?.seo?.description || undefined, robots: preview ? { index: false } : undefined };
}

/**
 * Pages use one of the theme's two templates, as on the current site:
 *  - "Groser template" (e.g. About Us): the Elementor layout runs full width straight under the header.
 *  - the standard page template: a breadcrumb bar, then the content inside the theme's page wrapper.
 */
export default async function CmsPage({ params, searchParams }: Props) {
  const { slug } = await params;
  if (slug.length !== 1) notFound();
  const page = await find(slugOf(slug), (await searchParams).preview === "1");
  if (!page) notFound();

  // A simple page (edited with the page form) has no sections: its content is the HTML.
  const hasLayout = Boolean(page.elementor?.length && page.wpId);
  if (hasLayout && /groser-template/.test(page.template ?? "")) {
    return <ElementorRenderer pageId={page.wpId!} elements={page.elementor!} />;
  }

  return (
    <>
      <Breadcrumb items={[{ label: page.title }]} />
      <div className="groser-main-page-wrapper pb-80">
        <div className="container">
          <div className="row">
            <div className="col-lg-12">
              <article id={`post-${page.wpId ?? page.slug}`} className={`post-${page.wpId ?? page.slug} page type-page status-publish hentry`}>
                {page.type === "post" && <h1 className="entry-title mb-30">{page.title}</h1>}
                {page.subtitle && !hasLayout && <p className="tnsf-page-subtitle">{page.subtitle}</p>}
                <div className="entry-content">
                  {hasLayout ? (
                    <ElementorRenderer pageId={page.wpId!} elements={page.elementor!} inner />
                  ) : (
                    <div className="tnsf-simple-page" dangerouslySetInnerHTML={{ __html: cleanContent(page.html) }} />
                  )}
                </div>
              </article>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
