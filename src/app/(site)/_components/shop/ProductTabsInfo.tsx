"use client";
import { FormEvent, useEffect, useState } from "react";
import { call } from "./accountParts";

export type Review = { id: string; rating: number; text: string; authorName: string; date: string };

const fmtDate = (iso: string) => new Date(iso).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "Asia/Kolkata" });

/** WooCommerce's star bar: "Rated 4 out of 5". */
const Stars = ({ rating }: { rating: number }) => (
  <div className="star-rating" role="img" aria-label={`Rated ${rating} out of 5`}>
    <span style={{ width: `${(rating / 5) * 100}%` }}>Rated <strong className="rating">{rating}</strong> out of 5</span>
  </div>
);

/** WooCommerce's star picker (`p.stars`): five links acting as radio buttons, arrow keys move between them. */
function StarPicker({ value, onChange }: { value: number; onChange: (n: number) => void }) {
  return (
    <p className={`stars${value ? " selected" : ""}`}>
      <span role="radiogroup" aria-labelledby="comment-form-rating-label">
        {[1, 2, 3, 4, 5].map((n) => (
          <a
            key={n}
            role="radio"
            tabIndex={n === (value || 1) ? 0 : -1}
            aria-checked={value === n}
            className={`star-${n}${value === n ? " active" : ""}`}
            href="#"
            onClick={(e) => { e.preventDefault(); onChange(n); }}
            onKeyDown={(e) => {
              const next = e.key === "ArrowRight" || e.key === "ArrowUp" ? Math.min(5, (value || 0) + 1) : e.key === "ArrowLeft" || e.key === "ArrowDown" ? Math.max(1, (value || 2) - 1) : 0;
              if (next) {
                e.preventDefault();
                onChange(next);
                (e.currentTarget.parentElement?.children[next - 1] as HTMLElement | undefined)?.focus();
              }
            }}
          >
            {n} of 5 stars
          </a>
        ))}
      </span>
    </p>
  );
}

/** The comment form under the reviews (WooCommerce's `#review_form`). Reviews wait for an editor's approval. */
function ReviewForm({ productSlug, productName, first }: { productSlug: string; productName: string; first: boolean }) {
  const [me, setMe] = useState<{ displayName: string } | null>(null);
  const [rating, setRating] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  useEffect(() => {
    call<{ customer: { displayName: string } | null }>("/api/shop/account/me", "GET").then((d) => setMe(d.customer)).catch(() => setMe(null));
  }, []);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    const v = Object.fromEntries(new FormData(e.currentTarget).entries()) as Record<string, string>;
    if (!rating) { setError("Please select a rating."); return; }
    if (!v.comment?.trim()) { setError("Please type your review."); return; }
    setBusy(true);
    setError("");
    try {
      await call("/api/shop/reviews", "POST", { ...v, rating, product: productSlug });
      setSent(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }

  if (sent) {
    return (
      <div id="review_form_wrapper"><div id="review_form"><div id="respond" className="comment-respond">
        <p className="woocommerce-message" role="status">Thank you! Your review is awaiting approval.</p>
      </div></div></div>
    );
  }
  return (
    <div id="review_form_wrapper">
      <div id="review_form">
        <div id="respond" className="comment-respond">
          <span id="reply-title" className="comment-reply-title">{first ? <>Be the first to review &ldquo;{productName}&rdquo;</> : "Add a review"}</span>
          <form id="commentform" className="comment-form" noValidate onSubmit={submit}>
            {me ? (
              <p className="logged-in-as">Logged in as {me.displayName}.</p>
            ) : (
              <p className="comment-notes">
                <span id="email-notes">Your email address will not be published.</span> <span className="required-field-message">Required fields are marked <span className="required">*</span></span>
              </p>
            )}
            {error && <ul className="woocommerce-error" role="alert"><li>{error}</li></ul>}
            <div className="comment-form-rating">
              <label id="comment-form-rating-label">Your rating&nbsp;<span className="required">*</span></label>
              <StarPicker value={rating} onChange={setRating} />
            </div>
            <p className="comment-form-comment">
              <label htmlFor="comment">Your review&nbsp;<span className="required">*</span></label>
              <textarea id="comment" name="comment" cols={45} rows={8} maxLength={3000} required />
            </p>
            {!me && (
              <>
                <p className="comment-form-author">
                  <label htmlFor="author">Name&nbsp;<span className="required">*</span></label>
                  <input id="author" name="author" type="text" size={30} maxLength={80} autoComplete="name" required />
                </p>
                <p className="comment-form-email">
                  <label htmlFor="email">Email&nbsp;<span className="required">*</span></label>
                  <input id="email" name="email" type="email" size={30} maxLength={120} autoComplete="email" aria-describedby="email-notes" required />
                </p>
              </>
            )}
            <p className="form-submit">
              <input name="submit" type="submit" id="submit" className="submit" value={busy ? "Submitting…" : "Submit"} disabled={busy} />
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}

/** The single-product "Description / Reviews" tabs in WooCommerce's markup. */
export default function ProductTabsInfo({ html, productSlug, productName, reviews }: { html: string; productSlug: string; productName: string; reviews: Review[] }) {
  const [tab, setTab] = useState<"description" | "reviews">(html ? "description" : "reviews");
  const li = (id: "description" | "reviews", text: string) => (
    <li className={`${id}_tab${tab === id ? " active" : ""}`} id={`tab-title-${id}`} role="tab" aria-controls={`tab-${id}`} aria-selected={tab === id}>
      <a
        href={`#tab-${id}`}
        onClick={(e) => {
          e.preventDefault();
          setTab(id);
        }}
      >
        {text}
      </a>
    </li>
  );
  const n = reviews.length;
  return (
    <div className="woocommerce-tabs wc-tabs-wrapper tablist">
      <ul className="tabs wc-tabs nav nav-tabs" role="tablist">
        {html && li("description", "Description")}
        {li("reviews", `Reviews (${n})`)}
      </ul>
      {html && tab === "description" && <div className="woocommerce-Tabs-panel woocommerce-Tabs-panel--description panel entry-content wc-tab" id="tab-description" role="tabpanel" dangerouslySetInnerHTML={{ __html: html }} />}
      {tab === "reviews" && (
        <div className="woocommerce-Tabs-panel woocommerce-Tabs-panel--reviews panel entry-content wc-tab" id="tab-reviews" role="tabpanel">
          <div id="reviews" className="woocommerce-Reviews">
            <div id="comments">
              <h2 className="woocommerce-Reviews-title">{n ? <>{n} review{n === 1 ? "" : "s"} for <span>{productName}</span></> : "Reviews"}</h2>
              {n ? (
                <ol className="commentlist">
                  {reviews.map((r) => (
                    <li key={r.id} className="review" id={`li-comment-${r.id}`}>
                      <div id={`comment-${r.id}`} className="comment_container">
                        <div className="comment-text">
                          <Stars rating={r.rating} />
                          <p className="meta">
                            <strong className="woocommerce-review__author">{r.authorName}</strong> <span className="woocommerce-review__dash">&ndash;</span>{" "}
                            <time className="woocommerce-review__published-date" dateTime={r.date}>{fmtDate(r.date)}</time>
                          </p>
                          <div className="description"><p style={{ whiteSpace: "pre-line" }}>{r.text}</p></div>
                        </div>
                      </div>
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="woocommerce-noreviews">There are no reviews yet.</p>
              )}
            </div>
            <ReviewForm productSlug={productSlug} productName={productName} first={n === 0} />
            <div className="clear" />
          </div>
        </div>
      )}
    </div>
  );
}
