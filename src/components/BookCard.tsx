"use client";
import { useId, useRef } from "react";
import type { Book } from "@/lib/books";

export function Stars({ value }: { value: number }) {
	return (
		<span className="flex shrink-0 gap-0.5 text-sm" role="img" aria-label={`${value} out of 5 stars`}>
			{[1, 2, 3, 4, 5].map((star) => (
				<i
					key={star}
					aria-hidden="true"
					className={`text-star ${value >= star ? "fa-solid fa-star" : value >= star - 0.5 ? "fa-solid fa-star-half-stroke" : "fa-regular fa-star"}`}
				></i>
			))}
		</span>
	);
}

// One row of the bookshelf; the whole row opens the details dialog. onPeek fires on hover and focus.
export default function BookCard({ book, onPeek }: { book: Book; onPeek: () => void }) {
	const { title, author, averageRating, myRating, myReview, numberOfPages, yearPublished } = book;
	const dialogRef = useRef<HTMLDialogElement>(null);
	const titleId = useId();

	return (
		<li onMouseEnter={onPeek} onFocus={onPeek} className="relative flex items-center justify-between gap-4 py-3 hover:bg-surface">
			<div>
				<h3 className="font-medium">{title}</h3>
				<p className="text-sm text-muted">{author}</p>
			</div>
			<Stars value={myRating} />
			<button
				type="button"
				onClick={() => dialogRef.current?.showModal()}
				aria-label={`Show details for ${title}`}
				className="absolute inset-0 cursor-pointer"
			/>

			<dialog
				ref={dialogRef}
				aria-labelledby={titleId}
				onClick={(e) => {
					// Only the backdrop can be the click target: the dialog itself has no padding.
					if (e.target === e.currentTarget) e.currentTarget.close();
				}}
				className="m-auto w-[min(92vw,40rem)] max-h-[80vh] overflow-y-auto rounded-xl border border-border bg-background text-foreground p-0 backdrop:bg-black/60"
			>
				<div className="flex flex-col gap-4 p-6">
					<div className="flex items-start justify-between gap-4">
						<div>
							<h3 id={titleId} className="text-2xl font-medium">{title}</h3>
							<p className="text-sm text-muted">{author}</p>
						</div>
						<button type="button" onClick={() => dialogRef.current?.close()} aria-label="Close details" className="cursor-pointer px-2 py-1">
							<i className="fa-solid fa-xmark" aria-hidden="true"></i>
						</button>
					</div>
					<dl className="grid grid-cols-[auto_1fr] items-center gap-x-6 gap-y-1 text-sm">
						<dt className="text-muted">My rating</dt>
						<dd><Stars value={myRating} /></dd>
						<dt className="text-muted">Average rating</dt>
						<dd>{averageRating.toFixed(2)}</dd>
						{numberOfPages > 0 && (
							<>
								<dt className="text-muted">Pages</dt>
								<dd>{numberOfPages}</dd>
							</>
						)}
						{yearPublished && (
							<>
								<dt className="text-muted">First published</dt>
								<dd>{yearPublished}</dd>
							</>
						)}
					</dl>
					{myReview && <div className="text-base" dangerouslySetInnerHTML={{ __html: myReview }} />}
				</div>
			</dialog>
		</li>
	);
}
