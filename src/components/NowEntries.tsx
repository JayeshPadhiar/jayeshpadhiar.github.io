import now from "@/static/now.json";

// Shared by /now and the home page's Now chapter.

/** The newest entry's month, set large on the stage. */
export function NowDate() {
	const [month, year] = now.entries[0].month.split(" ");

	return (
		<p className="stage-big tabular-nums">
			{month}
			<br />
			{year}
		</p>
	);
}

export default function NowEntries({ titleAs: Title = "h2" }: { titleAs?: "h2" | "h3" }) {
	return now.entries.map((entry) => (
		<div key={entry.month} className="flex flex-col gap-3">
			<Title className="subheading">{entry.month}</Title>
			<ul className="rows">
				{entry.items.map((item) => (
					<li key={item.label} className="py-3">
						<span className="font-medium">{item.label}.</span>{" "}
						<span className="soft" dangerouslySetInnerHTML={{ __html: item.text }} />
					</li>
				))}
			</ul>
		</div>
	));
}
