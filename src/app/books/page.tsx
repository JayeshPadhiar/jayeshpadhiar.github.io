import type { Metadata } from "next";
import BookShelf from "@/components/BookShelf";
import Chapter from "@/components/stage/Chapter";
import { getBooks } from "@/lib/books";

export const metadata: Metadata = {
	title: "Bookshelf",
	description: "Books Jayesh Padhiar has read or is reading, with ratings and reviews.",
	alternates: { canonical: "/books" },
};

export default function Books() {
	const books = getBooks();
	const reading = books.filter((book) => book.status === "currently-reading");
	const finished = books.filter((book) => book.status === "read");
	// Finished books by Goodreads shelf, newest read first within each (getBooks already sorts that way).
	const shelves = [...new Set(finished.flatMap((book) => book.type))]
		.sort((a, b) => a.localeCompare(b))
		.map((shelf) => ({ shelf, books: finished.filter((book) => book.type.includes(shelf)) }));

	return (
		<Chapter
			page
			title="Books"
			art={
				<div className="flex flex-col gap-10">
					{reading.map((book) => (
						<p key={book.title} className="flex flex-col gap-2">
							<span>Reading now</span>
							<span className="stage-quote font-medium">{book.title}</span>
							<span>{book.author}</span>
						</p>
					))}
					<p className="lead tabular-nums">{finished.length} finished.</p>
				</div>
			}
		>
			<h1 className="heading">I read Steinbeck on purpose and The 5 AM Club by mistake.</h1>
			<p className="soft">The ratings are honest. Some are harsh.</p>
			<BookShelf shelves={shelves} />
		</Chapter>
	);
}
