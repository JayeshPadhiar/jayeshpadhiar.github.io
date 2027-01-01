import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import ContributionCalendar from "@/components/ContributionCalendar";
import NowEntries, { NowDate } from "@/components/NowEntries";
import PersonJsonLd from "@/components/PersonJsonLd";
import PostRows, { PostCover } from "@/components/PostRows";
import Projects from "@/components/Projects";
import ReviewTicker from "@/components/ReviewTicker";
import ShippinLogo from "@/components/ShippinLogo";
import Chapter from "@/components/stage/Chapter";
import { getBooks } from "@/lib/books";
import { POST_LABELS, POST_TYPES, postsOfType } from "@/lib/posts";

import home from "@/static/home.json";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

const external = { target: "_blank", rel: "noopener noreferrer" };
// How many of each kind the home page shows; /posts has them all.
const SNIPPETS = { blog: 3, article: 2 };

export default function Home() {
  const { hero, shippin, writing, books, github, experience, offClock, contact, projects } = home;
  const shelf = getBooks();
  const reading = shelf.filter((book) => book.status === "currently-reading").map((book) => book.title);
  // A line is shown only while it is still word for word in that book's review.
  const quotes = books.quotes.flatMap(({ book, quote }) => {
    const match = shelf.find((b) => b.title === book && b.myReview.includes(quote));
    // The short name: without a series suffix or a subtitle.
    return match ? [{ quote, title: match.title.split(/ \(|: /)[0], rating: match.myRating }] : [];
  });
  // X, LinkedIn, Email, then GitHub, in the order home.json lists them.
  const links = hero.socialLinks;
  const githubUrl = links.find((link) => link.platform === "GitHub")!.url;

  return (
    <>
      <PersonJsonLd />

      <Chapter
        first
        className="hero"
        art={
          <Image
            src={hero.image}
            alt={`${hero.name} looking at a painting in a gallery`}
            width={660}
            height={880}
            priority
            sizes="(min-width: 60rem) 26rem, 16rem"
            className="portrait"
          />
        }
      >
        <h1 className="display">{hero.name}</h1>
        <p className="lead">{hero.line}</p>
        <p className="soft">{hero.intro}</p>
        <div className="actions">
          <a href={shippin.url} {...external} className="btn btn-primary">Visit shippin.io</a>
          <a href="#contact" className="btn">Get in touch</a>
        </div>
      </Chapter>

      <Chapter title="Now" art={<NowDate />}>
        <h2 className="heading">What&apos;s going on with me.</h2>
        {/* Every entry, in its own scroll area on wide screens so the section stays one screen tall. */}
        <div className="now-scroll" tabIndex={0} role="region" aria-label="Now, newest first">
          <NowEntries titleAs="h3" />
        </div>
        <div className="actions">
          <Link href="/now" className="btn">Open the Now page</Link>
        </div>
      </Chapter>

      <Chapter art={<ShippinLogo />}>
        <h2 className="heading">{shippin.headline}</h2>
        <p className="lead">{shippin.tagline}</p>
        <p>{shippin.body}</p>
        <p className="lead tabular-nums">{shippin.numbers}</p>
        <p className="soft">
          {shippin.run}{" "}
          <a href={shippin.runUrl} {...external} className="link text-foreground">Sponsor a run</a>
        </p>
        <div className="actions">
          <Link href="/shippin.io" className="btn">How I built it</Link>
        </div>
      </Chapter>

      <Chapter title="GitHub" art={<ContributionCalendar />}>
        <h2 className="heading">{github.headline}</h2>
        <div className="actions">
          <a href={githubUrl} {...external} className="btn">See my GitHub</a>
        </div>
        <Projects projects={projects} />
      </Chapter>

      <Chapter title="Writing" art={<PostCover post={postsOfType(POST_TYPES[0])[0]} />}>
        <h2 className="heading">{writing.headline}</h2>
        {POST_TYPES.map((type) => (
          <div key={type} className="flex flex-col gap-3">
            <div className="subheading flex items-baseline justify-between gap-4">
              <h3>{POST_LABELS[type]}</h3>
              <Link href={`/posts/${type}`} className="link text-sm font-normal">All {POST_LABELS[type].toLowerCase()}</Link>
            </div>
            <PostRows posts={postsOfType(type).slice(0, SNIPPETS[type])} titleAs="h4" />
          </div>
        ))}
      </Chapter>

      <Chapter
        title="Books"
        art={<ReviewTicker quotes={quotes} />}
      >
        <h2 className="heading">
          {reading.length ? `Reading ${reading.join(" and ")}.` : `${shelf.length} books finished.`}
        </h2>
        <div className="actions">
          <Link href="/books" className="btn">See the bookshelf</Link>
        </div>
      </Chapter>

      <Chapter
        title="Experience"
        art={
          <div>
            <p className="stage-big">{experience.company}</p>
            <p className="lead mt-4">{experience.since}</p>
          </div>
        }
      >
        <h2 className="heading">{experience.headline}</h2>
        <div className="actions">
          <Link href="/resume" className="btn">See my resume</Link>
        </div>
      </Chapter>

      <Chapter
        title="Off the clock"
        art={
          <ul className="stage-list">
            {offClock.interests.map((interest) => (
              <li key={interest}>{interest}</li>
            ))}
          </ul>
        }
      >
        <h2 className="heading">{offClock.headline}</h2>
        <div className="actions">
          <a href={offClock.runUrl} {...external} className="btn">See the half on Strava</a>
        </div>
      </Chapter>

      <Chapter
        id="contact"
        art={
          <ul className="stage-list">
            {links.map((link) => (
              <li key={link.platform}>
                <a href={link.url} {...(link.url.startsWith("http") ? external : {})}>{link.platform}</a>
              </li>
            ))}
          </ul>
        }
      >
        <h2 className="display">{contact.headline}</h2>
        {contact.lines.map((line) => (
          <p key={line} className="soft">{line}</p>
        ))}
        <a href={`mailto:${contact.email}`} className="link lead break-all">{contact.email}</a>
      </Chapter>
    </>
  );
}
