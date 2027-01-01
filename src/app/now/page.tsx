import type { Metadata } from "next";
import NowEntries, { NowDate } from "@/components/NowEntries";
import Chapter from "@/components/stage/Chapter";
import now from "@/static/now.json";

export const metadata: Metadata = {
	title: "Now",
	description: "What Jayesh Padhiar is working on, building and reading right now.",
	alternates: { canonical: "/now" },
};

export default function Now() {
	return (
		<Chapter page title="Now" art={<NowDate />}>
			<h1 className="heading">What&apos;s going on with me.</h1>
			<p className="soft">Newest first.</p>
			<NowEntries />
			<p className="text-sm text-subtle mt-6" dangerouslySetInnerHTML={{ __html: now.attribution }} />
		</Chapter>
	);
}
