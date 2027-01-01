"use client";
import { useEffect, useState } from "react";
import { Stars } from "@/components/BookCard";

export type Quote = { quote: string; title: string; rating: number };

const INTERVAL_MS = 6000;

/**
 * Lines from the book reviews, one at a time. It advances by itself unless paused, pointed at,
 * or the visitor asked for reduced motion.
 */
export default function ReviewTicker({ quotes }: { quotes: Quote[] }) {
	const [index, setIndex] = useState(0);
	const [paused, setPaused] = useState(false);
	const [pointed, setPointed] = useState(false);
	const running = !paused && !pointed;
	const next = () => setIndex((i) => (i + 1) % quotes.length);

	useEffect(() => {
		if (!running || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
		// A timeout per quote, so "Next" also restarts the clock.
		const timer = setTimeout(() => setIndex((i) => (i + 1) % quotes.length), INTERVAL_MS);
		return () => clearTimeout(timer);
	}, [running, index, quotes.length]);

	if (quotes.length === 0) return null;

	return (
		<div className="w-full">
			{/* All quotes share one grid cell, so the block keeps the height of the longest. */}
			<div
				className="quote-stack"
				onPointerEnter={(e) => e.pointerType === "mouse" && setPointed(true)}
				onPointerLeave={() => setPointed(false)}
			>
				{quotes.map((q, i) => (
					<figure key={q.title} data-shown={i === index ? "" : undefined}>
						<blockquote className="stage-quote">“{q.quote}”</blockquote>
						<figcaption className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-1">
							<span>From my review of {q.title}</span>
							<Stars value={q.rating} />
						</figcaption>
					</figure>
				))}
			</div>

			<div className="mt-8 flex gap-6 text-sm">
				<button type="button" onClick={() => setPaused(!paused)} className="link cursor-pointer motion-reduce:hidden">
					{paused ? "Play" : "Pause"}
				</button>
				<button type="button" onClick={next} className="link cursor-pointer">
					Next review
				</button>
			</div>
		</div>
	);
}
