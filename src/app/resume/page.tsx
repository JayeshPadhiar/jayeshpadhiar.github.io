import type { Metadata } from "next";
import MainContent from "@/components/MainContent";
import { RESUMES } from "@/lib/resumes";
import dots from "@/static/world-dots.json";

export const metadata: Metadata = {
	title: "Resume",
	description: "Jayesh Padhiar's resume in five regional versions: India, US & Canada, UK & Ireland, Germany/Austria/Switzerland and the Gulf.",
	alternates: { canonical: "/resume" },
};

const regionDots = dots.regions as Record<string, string>;
const href = (file: string) => `/files/${file}`;

export default function Resume() {
	return (
		<MainContent>
			<section className="resume w-full md:max-w-6xl mx-auto py-16 flex flex-col gap-10">
				<div className="flex flex-col gap-2">
					<h1 className="text-2xl font-bold">Resume</h1>
					<p className="text-md text-muted max-w-2xl">
						The same experience, formatted to each region&apos;s hiring conventions. Pick where you are hiring from.
					</p>
				</div>

				<div className="grid md:grid-cols-[3fr_2fr] gap-10 items-center">
					{/* Decorative: the list on the right is the real, keyboard-reachable navigation. */}
					<svg viewBox={`-0.5 -0.5 ${dots.cols} ${dots.rows}`} aria-hidden="true" className="w-full h-auto" fill="none" strokeLinecap="round">
						<path d={dots.land} className="map-land" strokeWidth={0.7} />
						{RESUMES.map((r) => (
							<a key={r.id} href={href(r.file)} target="_blank" rel="noopener noreferrer" tabIndex={-1} data-region={r.id}>
								<path d={regionDots[r.id]} className="map-dots" data-region={r.id} strokeWidth={0.7} />
								<path d={regionDots[r.id]} className="map-hit" strokeWidth={2} strokeLinecap="square" />
							</a>
						))}
					</svg>

					<ul className="flex flex-col border-t border-border">
						{RESUMES.map((r) => (
							<li key={r.id} className="border-b border-border">
								<a href={href(r.file)} target="_blank" rel="noopener noreferrer" data-region={r.id} className="resume-row flex items-center justify-between gap-4 px-2 py-4 rounded-md">
									<span className="flex flex-col gap-1">
										<span className="font-semibold">{r.name}</span>
										<span className="text-sm text-muted">{r.countries}</span>
									</span>
									<span className="text-sm text-muted shrink-0">
										PDF<span aria-hidden="true"> ↗</span>
										<span className="sr-only"> (opens in a new tab)</span>
									</span>
								</a>
							</li>
						))}
					</ul>
				</div>
			</section>
		</MainContent>
	);
}
