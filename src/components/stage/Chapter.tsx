import type { ReactNode } from "react";

type Props = {
	/** What the stage shows while this chapter is on screen. */
	art?: ReactNode;
	/** Large decorative name at the bottom of the stage. The chapter's own heading is in `children`. */
	title?: string;
	/** The chapter shown before any scrolling, so the server HTML has a stage without JavaScript. */
	first?: boolean;
	/** A whole inner page: text starts at the top instead of being centred. */
	page?: boolean;
	id?: string;
	className?: string;
	children: ReactNode;
};

/**
 * One stretch of the split stage. The same DOM serves both layouts: on wide screens the art is fixed on the
 * left and only the active chapter's is visible; on narrow ones it sits above the text (see globals.css).
 * The art comes after the text in the DOM, so tabbing reaches its links once the chapter is on screen.
 */
export default function Chapter({ art, title, first, page, id, className, children }: Props) {
	return (
		<section
			id={id}
			className={["chapter", page && "chapter-page", className].filter(Boolean).join(" ")}
			data-active={first || page ? "" : undefined}
		>
			<div className="chapter-text">{children}</div>
			<div className="chapter-art">
				<div className="stage-body">{art}</div>
				{title && (
					<p className="stage-title" aria-hidden="true">
						{title}
					</p>
				)}
			</div>
		</section>
	);
}
