export const dec = (s) => {
  try {
    return decodeURIComponent(s);
  } catch {
    return s;
  }
};
export const strip = (h) =>
  h
    .replace(/<style[\s\S]*?<\/style>|<script[\s\S]*?<\/script>|<[^>]+>/g, " ")
    .replace(/&[a-z#0-9]+;/g, " ")
    .replace(/\s+/g, " ")
    .trim();

export const rules = [
  ["commerce", /^(shop|cart|checkout|my-account|order-tracking|wishlist)$/, "Rebuild natively (catalogue, cart, checkout, account, wishlist)"],
  ["membership-plugin", /^(membership-|your-profile)/, "Paid Memberships Pro pages: replace with API membership flow (confirm PMPro is in use)"],
  ["legacy-auth", /^(register|forgot_password|edit_profile|change_password|guest|thank_you|cancel_payment|magazine|magazine_list|under-maintenance)$/, "ARMember/legacy plugin pages: replace with new auth screens"],
  ["demo-duplicate", /^(home-\d|home-new-2|home-6-2|home-3-2|home-4-copy|homepage-two|landingpage|shop-\d|cart-2|checkout-2|blog|blog-2|contact-2|wishlist-3|about-us)$/, "Theme demo / duplicate: do not migrate (confirm)"],
  ["legal", /^(privacy-policy|terms-and-conditions|shipping-and-refund-policies|refund_returns)$/, "Migrate content"],
  ["about", /^(aboutus|about-tamilnadu-science-forum|state-office-bearers|state-executive-committee|district-secretaries|contact)$/, "Migrate content (tables, map, contact form)"],
  ["subcommittee", /^(education|environment|science-communication|youth-for-science|samam|health|science-publications)$/, "Migrate content"],
  ["activity", /^(childrens-science-congress|thulir-talent-test.*|thulir-jantar-mantar-quiz|media-news.*|photos|others|announcements|national-.*|womens-day|world-.*|hiroshima-nagasaki-day|thulir-illam-youths|ttt-model-question.*)$/, "Migrate content (video embeds, PDFs)"],
  ["articles", /^(pdf-books|special-articles|program-resource-papers|e-book|articles-2|publications)$/, "Migrate content (PDF library)"],
  ["magazine", /^(thulir|jantar-mantar|arivu-thenral|puthu-vizhuthu|https-tnsf-co-in-product-vignana-siragu|magazines-subscriptions)$/, "Rebuild as magazine/subscription pages"],
];

export const classify = (slug, text) => {
  for (const [k, re, note] of rules) if (re.test(slug)) return { group: k, note };
  return { group: text > 80 ? "article-tamil" : "empty-or-misc", note: text > 80 ? "Tamil article page: migrate content" : "Empty page: review, likely drop" };
};

// Groups published on the new site. Everything else stays as an unpublished draft for review.
export const PUBLISHED_GROUPS = new Set(["legal", "about", "subcommittee", "activity", "articles", "magazine", "article-tamil"]);
