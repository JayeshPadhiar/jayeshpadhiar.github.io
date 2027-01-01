import type { Metadata } from "next";
import Link from "next/link";
import ShippinLogo from "@/components/ShippinLogo";
import Chapter from "@/components/stage/Chapter";
import home from "@/static/home.json";
import shippin from "@/static/shippin.json";

export const metadata: Metadata = {
	title: "shippin.io",
	description: "Why Jayesh Padhiar is building shippin.io, what it does today, and what is not built yet.",
	alternates: { canonical: "/shippin.io" },
};

export default function Shippin() {
	return (
		<Chapter page art={<ShippinLogo />}>
			<h1 className="heading">{shippin.headline}</h1>
			{shippin.sections.map((section) => (
				<div key={section.title} className="flex flex-col gap-3">
					<h2 className="subheading">{section.title}</h2>
					{section.paragraphs?.map((paragraph) => (
						<p key={paragraph} className="soft">{paragraph}</p>
					))}
					{section.items && (
						<ul className="flex flex-col gap-3">
							{section.items.map((item) => (
								<li key={item.lead} className="soft">
									<span className="font-medium text-foreground">{item.lead}</span>{" "}
									<span dangerouslySetInnerHTML={{ __html: item.text }} />
								</li>
							))}
						</ul>
					)}
				</div>
			))}
			<div className="actions">
				<a href={home.shippin.url} target="_blank" rel="noopener noreferrer" className="btn btn-primary">Visit shippin.io</a>
				<Link href="/#contact" className="btn">Get in touch</Link>
			</div>
		</Chapter>
	);
}
