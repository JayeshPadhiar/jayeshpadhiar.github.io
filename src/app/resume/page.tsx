import type { Metadata } from "next";
import Chapter from "@/components/stage/Chapter";
import { RESUMES } from "@/lib/resumes";
import dots from "@/static/world-dots.json";

export const metadata: Metadata = {
	title: "Resume",
	description: "Jayesh Padhiar's resume in five regional versions: India, US & Canada, UK & Ireland, Germany/Austria/Switzerland and the Gulf.",
	alternates: { canonical: "/resume" },
};

const regionDots = dots.regions as Record<string, string>;
const href = (file: string) => `/files/${file}`;

// Decorative: the list beside it is the real, keyboard-reachable navigation.
function RegionMap() {
	return (
		<svg viewBox={`-0.5 -0.5 ${dots.cols} ${dots.rows}`} aria-hidden="true" className="w-full h-auto" fill="none" strokeLinecap="round">
			<path d={dots.land} className="map-land" strokeWidth={0.7} />
			{RESUMES.map((r) => (
				<a key={r.id} href={href(r.file)} target="_blank" rel="noopener noreferrer" tabIndex={-1} data-region={r.id}>
					<path d={regionDots[r.id]} className="map-dots" data-region={r.id} strokeWidth={0.7} />
					<path d={regionDots[r.id]} className="map-hit" strokeWidth={2} strokeLinecap="square" />
				</a>
			))}
		</svg>
	);
}

export default function Resume() {
	return (
		<Chapter page className="resume" title="Resume" art={<RegionMap />}>
			<h1 className="heading">Same person, five formats.</h1>
			<p className="soft">Pick your region.</p>
			<ul className="rows">
				{RESUMES.map((r) => (
					<li key={r.id}>
						<a href={href(r.file)} target="_blank" rel="noopener noreferrer" data-region={r.id} className="resume-row flex items-center justify-between gap-4 py-4">
							<span className="flex flex-col gap-1">
								<span className="text-xl font-medium leading-snug">{r.name}</span>
								<span className="text-sm text-muted">{r.countries}</span>
							</span>
							<span className="text-sm text-muted shrink-0">
								PDF
								<span className="sr-only"> (opens in a new tab)</span>
							</span>
						</a>
					</li>
				))}
			</ul>
		</Chapter>
	);
}
