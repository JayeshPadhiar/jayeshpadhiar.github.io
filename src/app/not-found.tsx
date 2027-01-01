import Link from "next/link";
import Chapter from "@/components/stage/Chapter";

export default function NotFound() {
	return (
		<Chapter page art={<p className="stage-big">404</p>}>
			<h1 className="heading">This page got zero upvotes, so it left.</h1>
			<div className="actions">
				<Link href="/" className="btn">Go home</Link>
			</div>
		</Chapter>
	);
}
