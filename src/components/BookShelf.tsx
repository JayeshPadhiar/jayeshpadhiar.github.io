"use client";
import { useState } from "react";
import BookCard, { Stars } from "@/components/BookCard";
import type { Book } from "@/lib/books";

/**
 * The shelves, plus (on wide screens) the review of the last book pointed at or focused, over the stage.
 * It stays after the pointer leaves the row, so a long review can be scrolled.
 */
export default function BookShelf({ shelves }: { shelves: { shelf: string; books: Book[] }[] }) {
	const [shown, setShown] = useState<Book | null>(null);

	return (
		<>
			{shelves.map(({ shelf, books }) => (
				<div key={shelf} className="flex flex-col gap-3">
					<h2 className="subheading">{shelf.charAt(0).toUpperCase() + shelf.slice(1)}</h2>
					<ul className="rows">
						{books.map((book) => (
							<BookCard key={book.title} book={book} onPeek={() => setShown(book)} />
						))}
					</ul>
				</div>
			))}

			{shown && (
				// A visual preview of what the row's dialog already says, so it is hidden from assistive tech.
				// Keyed by title so each book starts at the top of its review.
				<div key={shown.title} className="book-peek" aria-hidden="true" tabIndex={-1}>
					<p className="text-3xl font-medium leading-tight tracking-tight">{shown.title}</p>
					<p className="mt-2">{shown.author}</p>
					<div className="mt-3">
						<Stars value={shown.myRating} />
					</div>
					{shown.myReview && <div className="mt-6 max-w-[34rem]" dangerouslySetInnerHTML={{ __html: shown.myReview }} />}
				</div>
			)}
		</>
	);
}
