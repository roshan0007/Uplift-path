"use client";

import { withCaseIdPrefill } from "@/lib/case-id";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import React from "react";

/**
 * Every Zoho form on the site, in one place.
 *
 * Five surfaces embed a Zoho form: the three intake steps that are forms
 * (Application, Eligibility, Consent), the contact page and the grievance page.
 * Step 3 (/booking) is not a form — it is the scheduler in components/booking.
 *
 * **All of them point at `forms.zohopublic.com`, on purpose.** Consent and Contact
 * were supplied on the vanity host `forms.upliftpathwellness.com`, and that
 * hostname does not exist — it returns NXDOMAIN from the public resolvers, so
 * an iframe pointed at it renders nothing at all. The apex `upliftpathwellness.com`
 * resolves; only the `forms.` record is missing, which is the CNAME Zoho asks
 * you to create when you set a custom domain on a form.
 *
 * The same two forms answer on `forms.zohopublic.com` at byte-identical paths,
 * so that is what ships. Once the CNAME exists, swapping the host back on these
 * two entries is the whole change — the form IDs do not differ.
 *
 * ## About `height`
 *
 * A cross-origin iframe cannot tell us how tall its content is, so a short form
 * stretched to fill a tall screen leaves a lot of empty white inside a 2px
 * rectangle. `height` is the form's own measured height, and the frame is drawn
 * at that size and centred in the space it was given rather than stretched to
 * fill it. It is a preference, not a cap in the other direction: the frame
 * still shrinks to the space available on a short screen, and it carries enough
 * slack above the measurement to absorb the extra lines Zoho adds when required
 * fields come back with errors.
 *
 * Consent has no `height` — at 5771px nothing is gained by declaring it, and
 * filling the screen is exactly what that form wants.
 *
 * ## About `caseIdFields`
 *
 * The Zoho **field link names** of that form's hidden "Case ID" field(s), which
 * the funnel's case id is prefilled into from the page URL. They are not the
 * field titles — every one of these is titled "Case ID" in the builder — and
 * they are per-form. Read them off the form's own markup, where the field
 * carries `linkname="..."`, and expect them to look arbitrary: the eligibility
 * form's is `SingleLine`, the consent form's are `SingleLine10` and
 * `SingleLine11`.
 *
 * Getting this wrong is quiet rather than loud. Zoho ignores a query parameter
 * that does not name a field, the hidden mandatory field stays empty, it does
 * not block submission, and the first sign of trouble is the *next* step
 * receiving `?caseid=` with nothing after it — because that form's redirect
 * merges the field we failed to fill.
 *
 * Application has none: it is where the id is minted. Its redirect merges
 * `${zf:UniqueId}`, a Zoho system value, which is why step 1 always worked
 * while every step after it did not.
 *
 * To re-measure after editing a form in Zoho: open its URL on its own at a
 * window at least 780px wide — narrower than that and the browser serves the
 * mobile layout, which is shorter and will under-measure — and take the deepest
 * element bottom, not the <form> box. Zoho wraps the form in padding the
 * <form> element does not account for, and measuring the box alone is what
 * first sized the Application frame 100px short and left it scrolling.
 */
export const ZOHO_FORMS = {
  application: {
    title: "Find the Right Uplift Coach for You",
    src: "https://forms.zohopublic.com/upliftpathinc/form/UPPersonalDataSubmit/formperma/l22DiBYbUh7nw9hOoEPvFYx2znqdzsvp9z7Cp_MEKAg",
    height: "36rem", // measured 501px
  },
  eligibility: {
    title: "CMPS",
    src: "https://forms.zohopublic.com/upliftpathinc/form/CMPS/formperma/fSKimojEfxrmY7O5CyGw-80PZAr6SzacLv0_BcGDnmw",
    height: "38rem", // measured 546px
    caseIdFields: ["SingleLine"],
  },
  consent: {
    title: "Consent Form",
    src: "https://forms.zohopublic.com/upliftpathinc/form/ConsentFormclient/formperma/l1giydGIPzdtmEl0cHDHzWrOHvXcqyGQ6abxPefIru8",
    height: null, // measured 5771px — fills the screen instead
    // Long enough that people want to read it before they sign: the slot offers
    // a "View larger" button that lifts the same iframe to near full screen.
    expandable: true,
    // Two of them. `SingleLine10` is the plain hidden field and takes the
    // prefill; `SingleLine11` is a Search field — a lookup into another form —
    // and did not, when the URL parameter was tried against it directly. It is
    // listed anyway: sending it costs nothing, and if that lookup is what pulls
    // the client's record into the consent form it needs configuring on the
    // Zoho side, at which point this already sends it the value.
    caseIdFields: ["SingleLine10", "SingleLine11"],
  },
  grievance: {
    title: "Grievance Form",
    // Supplied 2026-09-12 as the embed to use. It replaces the older
    // MergedGrievanceForm permalink, which is the form the legacy site shows.
    src: "https://forms.zohopublic.com/upliftpathinc/form/UpliftPathIncFileaGrievanceCommon/formperma/ErifxOSERbgnlJ0_-YeahMAIBoThr0xo1I420vC-img",
    // Same reasoning as contact: an ordinary scrolling page, so the height is
    // set at the call site rather than negotiated with a surplus.
    height: null,
  },
  contact: {
    title: "Contact Us",
    src: "https://forms.zohopublic.com/upliftpathinc/form/ContactUs1/formperma/7AYoSioYjRVm-VttoDKxrMEX5TtZVASiwm8LCS37G7A",
    // No `height` here even though this form measures 769px: `height` means
    // "the size to settle at once there is surplus room", which is a question
    // only the intake screens ask. The contact page is an ordinary scrolling
    // page with no surplus to speak of, so it sets its own height at the call
    // site — see contact-panel.jsx.
    height: null,
  },
};

/**
 * Zoho's embed snippet ships a `<script>` that appends the hosting page's URL to
 * the iframe `src` as `referrername`, so submissions record where they came
 * from. This is that script, unchanged in behaviour and rewritten as a function
 * so it runs once per embed instead of as four copies of inline JS.
 *
 * The details that look arbitrary are theirs and are kept deliberately:
 *
 * - The regex requires a dot and a TLD, so `http://localhost:3000` fails it and
 *   no referrer is sent in development. That is intended — it keeps local page
 *   URLs out of the form records.
 * - Reading `window.top.location.href` throws when the page is framed
 *   cross-origin, hence the try/catch.
 * - Over 1800 characters the query string is dropped first, then the whole
 *   thing is truncated. Zoho's field has a limit.
 */
function withReferrer(src) {
  if (/[?&]referrername=/.test(src)) return src;

  let rfr = "";
  try {
    rfr =
      window.self !== window.top
        ? window.top.location.href
        : /^https?:\/\/[\w.-]+\.[a-zA-Z]{2,}/i.test(window.location.href)
          ? window.location.href
          : "";
  } catch {
    rfr = "";
  }
  if (!rfr) return src;

  if (rfr.length > 1800) {
    const queryIndex = rfr.indexOf("?");
    if (queryIndex > -1) rfr = rfr.substring(0, queryIndex);
    if (rfr.length > 1800) rfr = rfr.substring(0, 1800);
  }

  return `${src}${src.indexOf("?") > 0 ? "&" : "?"}referrername=${encodeURIComponent(rfr)}`;
}

/**
 * A Zoho form, filling whatever box it is given.
 *
 * Zoho's own snippet hard-codes `height:500px`. That is wrong for this site:
 * every intake screen is exactly one viewport tall and hands the form all the
 * height that is left, so the frame is sized by its container and the form
 * scrolls inside it. A fixed 500px would either leave a gap on a desktop or
 * overflow a laptop.
 *
 * A form with a declared `height` is drawn at that height, centred in whatever
 * box it was handed, and shrinks if the box is smaller. A form without one
 * fills the box outright. Either way the parent needs a definite height for the
 * shrinking half to work — a flex or grid child that stretches, which is what
 * the intake layout gives it. The contact and grievance pages have no such
 * height and do not need one — they set an explicit height class at the call
 * site and the card grows to fit.
 *
 * **The outer wrapper needs a parent with a definite height. Do not mount this
 * inside a plain block column.** `flex h-full min-h-0 items-center` is written
 * for the intake screens, where the slot is a flex child that has been handed
 * a height and centring the frame in the surplus is the point. Mounted in a
 * plain block, `h-full` resolves against the *column's* height instead — so
 * the wrapper comes out taller than the frame inside it, `items-center` splits
 * the difference into dead space above and below, and if the wrapper starts
 * part-way down the column it overflows the section by however far down it
 * started. That is exactly what happened on `/grievance`: 511px of white space
 * and 463px of overflow. Its docblock has the measurements. `/contact-us` is
 * fine because there the slot is a grid child with a real height.
 *
 * The frame is mounted client-side only. The `referrername` value comes from
 * `window.location`, which does not exist during the static export, so building
 * the URL on the server and correcting it on the client would either mismatch
 * during hydration or load the form twice. Waiting a tick costs one frame and
 * these screens are noindexed anyway — there is nothing for a crawler to miss.
 */
/**
 * ## Expandable forms
 *
 * A form with `expandable: true` gets a "View larger" button above its frame.
 * It does not open a second copy of the form: the *same* iframe is lifted to a
 * fixed, near-full-screen box over a dimmed backdrop, and put back on close.
 * Moving an iframe in the DOM reloads it and wipes what has been typed, so this
 * only restyles the element that is already there. Whatever the person has
 * filled in is still there when they shrink it again.
 *
 * Escape closes it, as does the backdrop, but Escape only reaches us while focus
 * is outside the iframe — the visible Close button is the dependable way out.
 *
 * @param {{ form: string, className?: string }} props
 */
export function ZohoFormSlot({ form, className = undefined }) {
  const config = ZOHO_FORMS[form];
  const [src, setSrc] = React.useState(null);
  const [expanded, setExpanded] = React.useState(false);
  const expandRef = React.useRef(null);
  const closeRef = React.useRef(null);

  // Both of these read `window.location`, so both belong here rather than in
  // render — see the note on client-side mounting below.
  React.useEffect(() => {
    if (config)
      setSrc(withCaseIdPrefill(withReferrer(config.src), config.caseIdFields));
  }, [config]);

  const height = config?.height ?? null;
  const expandable = Boolean(config?.expandable);

  // While expanded: Escape closes, the page behind stops scrolling, and focus
  // moves to Close — then returns to the button that opened it.
  React.useEffect(() => {
    if (!expanded) return undefined;
    const trigger = expandRef.current;
    const previousOverflow = document.body.style.overflow;
    const onKeyDown = (event) => {
      if (event.key === "Escape") setExpanded(false);
    };
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKeyDown);
    closeRef.current?.focus();
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
      trigger?.focus();
    };
  }, [expanded]);

  const frame = (
    <div
      data-zoho-slot={form}
      role={expanded ? "dialog" : undefined}
      aria-modal={expanded ? "true" : undefined}
      aria-label={expanded ? config.title : undefined}
      style={height ? { "--zoho-form-height": height } : undefined}
      className={cn(
        "overflow-hidden rounded-card border-2 border-scheme-border bg-white",
        expanded
          ? // Lifted out of the layout. The wrapper around it keeps its size,
            // so the page behind does not jump.
            "fixed inset-3 z-[100] flex flex-col text-neutral-darkest sm:inset-6"
          : "h-full w-full",
        // The declared height only applies from `lg`, where the two-column
        // layout leaves surplus height to centre the frame in. Below that the
        // stacked layout is tight enough that the form should take everything
        // it can get, and there is no surplus to look empty.
        //
        // The cap is measured off the viewport, not off the parent. `100%`
        // here would be circular — the row sizes to its content, the content
        // is a percentage of the row — and the browser resolves that circle
        // by letting the row grow, which put 325px of page scroll on a phone.
        // `100dvh` is a fixed reference, so it caps instead of feeding back.
        // The 8rem is the step bar plus the bottom padding, with slack.
        !expanded &&
          height &&
          "lg:h-[var(--zoho-form-height)] lg:max-h-[calc(100dvh-8rem)]",
        className,
      )}
    >
      {expanded && (
        <div className="flex shrink-0 items-center justify-between gap-4 border-b-2 border-scheme-border px-4 py-3">
          <p className="font-medium">{config.title}</p>
          <Button
            ref={closeRef}
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => setExpanded(false)}
          >
            Close
          </Button>
        </div>
      )}
      {config && src && (
        <iframe
          src={src}
          title={config.title}
          className={cn(
            "block border-0",
            expanded ? "min-h-0 w-full flex-1" : "size-full",
          )}
        />
      )}
      {/* The enlarged form covers the whole screen, footer included, so the
          help line travels with it (team call, 2026-12-04). */}
      {expanded && (
        <p className="shrink-0 border-t-2 border-scheme-border px-4 py-3 text-small">
          Need help? Call us on{" "}
          <a href="tel:+15132994553" className="underline">
            (513) 299-4553
          </a>
          . For life-threatening emergencies, dial{" "}
          <a href="tel:911" className="font-semibold underline">
            9-1-1
          </a>
          .
        </p>
      )}
      {!config && <UnknownForm form={form} />}
    </div>
  );

  if (!expandable) {
    return (
      // The outer box is the full space the caller gave us; the inner one is the
      // frame. They are the same thing when no height is declared.
      <div className="flex h-full min-h-0 w-full items-center">{frame}</div>
    );
  }

  return (
    <div className="flex h-full min-h-0 w-full flex-col gap-3">
      <div className="flex shrink-0 justify-end">
        <Button
          ref={expandRef}
          type="button"
          variant="secondary"
          size="sm"
          aria-expanded={expanded}
          onClick={() => setExpanded(true)}
          iconLeft={<ExpandIcon />}
        >
          View larger
        </Button>
      </div>
      <div className="flex min-h-0 w-full flex-1 items-center">{frame}</div>
      {expanded && (
        <div
          aria-hidden="true"
          onClick={() => setExpanded(false)}
          className="fixed inset-0 z-[99] bg-neutral-darkest/90"
        />
      )}
    </div>
  );
}

function ExpandIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="size-4"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="square"
      aria-hidden="true"
    >
      <path d="M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7" />
    </svg>
  );
}

/**
 * Only reachable from a typo in the `form` prop. Loud enough to notice in
 * development, quiet enough not to look like a design element if it ever ships.
 */
function UnknownForm({ form }) {
  return (
    <div className="flex size-full flex-col items-center justify-center p-6 text-center">
      <p className="font-semibold">No form is registered as “{form}”</p>
      <p className="mt-2 max-w-sm text-small text-scheme-text/60">
        Add it to ZOHO_FORMS in components/forms/zoho-form-slot.jsx.
      </p>
    </div>
  );
}
