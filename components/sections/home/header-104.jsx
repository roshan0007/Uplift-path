"use client";

import { Card } from "@/components/ui/card";
import { AnimatePresence, motion } from "motion/react";
import React, { useEffect, useState } from "react";
import { ChevronRight, KeyboardArrowDown } from "relume-icons";

/**
 * The two audiences are the whole information architecture of this site, so the
 * hero asks the visitor which one they are instead of making them read the nav.
 * Two cards, not three: "individual / couple / team" was floated, but only
 * /for-business and /coaching exist — a third card would be a
 * dead link.
 */
const AUDIENCES = [
  {
    title: "For Businesses",
    description: "Consulting services for business growth.",
    href: "/for-business",
    image: "/images/home-audience-for-business.png",
    alt: "An illustration of someone meeting their team over a video call",
  },
  {
    title: "For Individuals",
    description: "Coaching and connections to community resources.",
    href: "/coaching",
    image: "/images/home-audience-for-individual.png",
    alt: "An illustration of two people reaching through their screens to embrace",
  },
];

export function Header104() {
  return (
    // `bg-transparent` because the mint wash lives on the wrapper in
    // `app/(site)/page.tsx` and `scheme-1` would otherwise paint white over it.
    // The scheme class stays for its text, border and accent tokens.
    <section className="relative bg-transparent px-[5%] py-12 md:py-16 lg:pt-10 lg:pb-10 scheme-1 badge-alt">
      {/* The v3 Figma drops the two framing hand illustrations the previous
          pass had in the top corners, and with them the `lg:pt-60` that was
          only ever there to clear them. The frame then put the heading 59px
          below the navbar (`lg:pt-[3.6875rem]`); cut to 40px on 2026-09-29
          because at 1366x768, the commonest laptop, the card CTAs fell below
          the fold. The assets are still in `public/images/` and are used by
          no page. */}
      <div className="relative container text-center">
        {/* Two lines by design, not by wrapping: the break after "Life" is in
            the Figma and holds at every width, so it is a <span> rather than a
            max-width left to chance. "Serve" is the italic. */}
        {/* The lg step is the Figma's 70px. The three below it are not the
            frame's - they were 28/40/52px, which put the page title *below*
            every section h2 (40px on mobile, 50 at lg) and made the h1 the
            fourth-largest heading on the page at the width most visitors
            arrive on. Weight cannot recover it, because `--font-weight-bold`
            is 400 here. The ladder is now monotone and clears `text-h2` at
            every breakpoint: 44 -> 52 -> 60 -> 70.

            The `lg:leading-[1.333]` is also gone, so the whole ladder runs on
            `leading-[1.2]` - which is `--text-h1`'s own line height. 1.333 on
            a 70px didone is the wrong direction: large type wants tighter
            leading, not looser, and the two-line composition is held by the
            <span>, not by the leading. Worth 19px of the fold, too.

            `text-balance` is what makes 44px survive a 338px measure: the
            frame's two-line break is a 1440px composition and cannot hold at
            a size that beats the h2 on a phone, so "Uplifting Every Life"
            wraps — balanced into "Uplifting" / "Every Life" rather than left
            to orphan "Life" on a line of its own. The <span> still holds
            "We Serve", and from sm up the whole string fits on one line
            again, so the frame's own two-line composition is untouched at the
            widths the frame specifies. */}
        <h1 className="mb-5 text-balance text-[2.75rem] leading-[1.2] font-bold sm:text-[3.25rem] md:mb-6 md:text-[3.75rem] lg:mb-[0.625rem] lg:text-[4.375rem]">
          Uplifting Every Life{" "}
          <span className="block">
            We <em className="font-heading-italic">Serve</em>
          </span>
        </h1>
        {/* The Chief Compliance Officer's exact wording (email, 2026-12-23),
            which replaced the Figma's line for regulatory reasons. Do not
            shorten or rephrase it without their sign-off. The only change is
            the full stop before "This".

            Set as two levels, so five centred lines of one size do not bury the
            headline: the first sentence is the pitch, the CARF scope sentences
            follow as supporting text. Both stay in one block, in the order
            written. */}
        <div className="mx-auto max-w-md lg:max-w-[66rem]">
          <p className="text-balance text-medium font-semibold lg:text-[1.375rem] lg:leading-[1.4]">
            Uplift Path Inc. provides operational and marketing consulting for
            growing organizations.
          </p>
          <p className="mt-3 text-balance text-regular">
            Uplift Path Inc. holds CARF Accreditation to provide person-centered
            behavioral health Coaching services to Ohio Adults. This does not
            extend to Uplift Path Inc. business consulting services, which is
            not CARF Accredited nor Ohio Certified Behavioral Health consulting.
          </p>
        </div>

        {/* Above the cards, not below. The Figma puts it underneath, where it
            reads as a caption on the pair the visitor has just looked at; asked
            for it as a lead-in instead, which is what it was before the v3
            pass — the question is put, then the two answers follow. This is a
            deliberate departure from the frame.

            32px above and 16px below (2026-09-29), not 24/24: equidistant, it
            belonged to neither the paragraph nor the cards it introduces. */}
        <p className="mt-8 font-semibold lg:text-[1.375rem] lg:leading-[1.21]">
          Where Would You Like to Start?
        </p>

        <div className="mt-4 grid grid-cols-1 gap-6 text-left sm:grid-cols-2 md:gap-8">
          {AUDIENCES.map((audience, index) => (
            <motion.div
              key={audience.href}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.3,
                delay: index * 0.08,
                ease: "easeOut",
              }}
            >
              <a href={audience.href} className="group block h-full">
                <Card className="flex h-full flex-col transition-colors duration-200 hover:bg-scheme-text/5">
                  {/* `object-contain`, not cover: these are line illustrations
                      on a transparent ground, so cropping them to a 5:2 band
                      would cut the figures in half. They sit inside the band
                      with the card showing through instead. 3:1 from lg
                      (2026-09-29) is ~37px of fold back at 1366x768; the
                      contain fit means nothing is cropped. */}
                  <div className="aspect-[5/2] lg:aspect-[3/1] w-full min-h-0 border-b-2 border-scheme-border p-4">
                    <img
                      src={audience.image}
                      alt={audience.alt}
                      className="size-full object-contain"
                    />
                  </div>
                  <div className="flex flex-1 flex-col p-6">
                    <h2 className="text-h5 font-bold">{audience.title}</h2>
                    <p className="mt-2">{audience.description}</p>
                    <span className="mt-3 inline-flex items-center gap-1 font-medium">
                      Start Here
                      <ChevronRight className="size-5" />
                    </span>
                  </div>
                </Card>
              </a>
            </motion.div>
          ))}
        </div>

        {/* Scroll cue. The audience selector ends near the fold, and without a
            cue the two cards read as the whole page. It is a real control, not
            decoration: it scrolls to the next section.

            It retires as soon as the CARF strip below is on screen. The arrow
            only ever had one thing to say - "there is more below" - and once
            the visitor can see there is, leaving it up is just an arrow
            pointing at something they are already looking at.

            No bounce and no pulse. That is the usual treatment for a scroll
            cue and this brand does not bounce, spring or scale anything; it
            gets a fade and the standard link hover instead. */}
        <ScrollCue />
      </div>
    </section>
  );
}

function ScrollCue() {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const carf = document.getElementById("carf-trust-strip");
    if (!carf) return;
    const observer = new IntersectionObserver(
      ([entry]) => setVisible(!entry.isIntersecting),
      { threshold: 0 },
    );
    observer.observe(carf);
    return () => observer.disconnect();
  }, []);

  const handleClick = () => {
    const next = document.getElementById("uplift-pathways");
    if (!next) return;
    // `scrollIntoView` rather than a hash link: a hash would push a URL nobody
    // asked for into the address bar and the back button.
    next.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "auto"
        : "smooth",
      block: "start",
    });
  };

  return (
    // The row keeps its height whether or not the arrow is in it, so retiring
    // the cue does not shift the cards above it up the page.
    <div className="mt-2 flex h-10 justify-center lg:mt-2">
      <AnimatePresence>
        {visible && (
          <motion.button
            type="button"
            onClick={handleClick}
            aria-label="See what we do"
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.6 }}
            exit={{ opacity: 0 }}
            whileHover={{ opacity: 1 }}
            transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
            className="inline-flex size-10 items-center justify-center"
          >
            <KeyboardArrowDown className="size-8 text-scheme-text" />
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}
