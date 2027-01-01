"use client";
import { useEffect, useState } from "react";

const API_URL = "https://github-contributions-api.jogruber.de/v4/jayeshpadhiar?y=last";
const PROFILE_URL = "https://github.com/jayeshpadhiar";

// Grid units inside the SVG: a 10 unit square every 12 units, under a 12 unit row of month names.
const STEP = 12;
const LABELS_H = 12;

type Day = { date: string; count: number; level: number };
type Week = (Day | null)[];

// January is labelled with its year, which marks where the new one starts.
const monthName = (date: string) =>
	date.slice(5, 7) === "01" ? date.slice(0, 4) : new Date(date).toLocaleDateString("en-GB", { month: "short", timeZone: "UTC" });

// Weeks run Sunday to Saturday, so the first one is padded up to the first day's weekday.
function toWeeks(days: Day[]): Week[] {
	const cells: Week = [...Array<null>(new Date(days[0].date).getUTCDay()).fill(null), ...days];
	const weeks: Week[] = [];
	for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
	return weeks;
}

function Half({ weeks, columns, label }: { weeks: Week[]; columns: number; label: string }) {
	const months = weeks.map((week) => monthName(week.find(Boolean)!.date));

	return (
		<svg className="year-graph w-full h-auto" viewBox={`0 0 ${columns * STEP - 2} ${LABELS_H + 7 * STEP - 2}`} role="img" aria-label={label}>
			{months.map(
				(month, x) =>
					// A name where the month changes; skipped in the last two columns, where it would be cut off.
					month !== months[x - 1] && months[x + 2] === month && (
						<text key={x} x={x * STEP} y={7}>
							{month}
						</text>
					),
			)}
			{weeks.map((week, x) =>
				week.map(
					(day, y) =>
						day && (
							<rect key={day.date} x={x * STEP} y={LABELS_H + y * STEP} width={10} height={10} rx={2} data-level={day.level}>
								<title>{`${day.count} on ${day.date}`}</title>
							</rect>
						),
				),
			)}
		</svg>
	);
}

/** The past twelve months of GitHub contributions, as two half-year blocks with squares big enough to read. */
export default function ContributionCalendar() {
	const [days, setDays] = useState<Day[] | null>(null);
	const [failed, setFailed] = useState(false);

	useEffect(() => {
		const controller = new AbortController();

		fetch(API_URL, { signal: controller.signal })
			.then((response) => (response.ok ? response.json() : Promise.reject(new Error(String(response.status)))))
			.then((data: { contributions?: Day[] }) => {
				if (!data.contributions?.length) throw new Error("No contribution data");
				setDays(data.contributions);
			})
			.catch(() => {
				if (!controller.signal.aborted) setFailed(true);
			});

		return () => controller.abort();
	}, []);

	if (failed) {
		return (
			<p className="lead">
				GitHub didn&apos;t answer.{" "}
				<a href={PROFILE_URL} target="_blank" rel="noopener noreferrer" className="link">
					See the graph on GitHub
				</a>
				.
			</p>
		);
	}

	if (!days) return <p className="lead">Fetching a year of commits.</p>;

	const total = days.reduce((sum, day) => sum + day.count, 0);
	// The graph rolls over the past twelve months, so it never empties on 1 January; this year is counted beside it.
	const year = days[days.length - 1].date.slice(0, 4);
	const thisYear = days.reduce((sum, day) => sum + (day.date.startsWith(year) ? day.count : 0), 0);
	const weeks = toWeeks(days);
	const columns = Math.ceil(weeks.length / 2);

	return (
		<div className="w-full flex flex-col gap-6 tabular-nums">
			<p className="lead">
				{total.toLocaleString("en-US")} contributions on GitHub in the past year.{" "}
				{thisYear > 0 ? `${thisYear.toLocaleString("en-US")} so far in ${year}.` : `${year} starts at zero.`}
			</p>
			<Half weeks={weeks.slice(0, columns)} columns={columns} label="GitHub contributions, first half of the past year" />
			<Half weeks={weeks.slice(columns)} columns={columns} label="GitHub contributions, last six months" />
		</div>
	);
}
