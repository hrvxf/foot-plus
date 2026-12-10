import { formatReviewMonth, getFirstReview, type ReviewLocation } from "../../lib/reviews";
import Stars from "./Stars";

/**
 * A single review for a location with too few to show a rating. No count, so it doesn't look thin.
 * Renders nothing once the location's reviews are switched on (ReviewsSection takes over).
 */
export default function FirstReview({
  location,
  heading,
  id,
}: {
  location: ReviewLocation;
  heading: string;
  id: string;
}) {
  const review = getFirstReview(location);
  if (!review) return null;

  const at = review.highlight ? review.text.indexOf(review.highlight) : -1;

  return (
    <section id={id} aria-labelledby={`${id}-heading`} className="px-5 py-12 sm:px-8 lg:py-20">
      <div className="mx-auto max-w-2xl text-center">
        <h2
          id={`${id}-heading`}
          className="font-heading text-[1.625rem] font-semibold leading-[1.1] tracking-[-0.01em] text-brand-sageDeep lg:text-4xl"
        >
          {heading}
        </h2>
        <figure className="mt-6 rounded-2xl bg-white p-6 shadow-[0_14px_34px_-18px_rgba(36,48,40,0.4)] lg:p-9">
          <Stars rating={review.rating} className="h-5 w-5" />
          <blockquote className="mt-4 text-[1.0625rem] leading-[1.6] text-brand-charcoal lg:text-xl lg:leading-[1.6]">
            {review.highlight && at !== -1 ? (
              <>
                {review.text.slice(0, at)}
                <mark className="-mx-[3px] rounded-[3px] bg-brand-wash px-[3px] font-semibold text-brand-sageDeep [box-decoration-break:clone]">
                  {review.highlight}
                </mark>
                {review.text.slice(at + review.highlight.length)}
              </>
            ) : (
              review.text
            )}
          </blockquote>
          <figcaption className="mt-5 text-[0.9375rem] text-brand-muted">
            <span className="block font-semibold text-brand-sageDeep">{review.name}</span>
            {formatReviewMonth(review.month)}, on Google
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
