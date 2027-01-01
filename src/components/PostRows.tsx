/* eslint-disable @next/next/no-img-element -- hotlinked remote images are intentionally not run through next/image */
import type { Post } from "@/lib/content";

const formatDate = (iso: string) =>
	new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

/** What the stage shows before any row is hovered or focused: one post's cover, normally the newest. */
export function PostCover({ post }: { post?: Post }) {
	return post?.image ? <img src={post.image} alt="" referrerPolicy="no-referrer" className="post-cover" /> : null;
}

// Each row's image is its thumbnail on narrow screens and takes over the stage on hover or focus on wide ones.
// Lazy, and not displayed on wide screens until then, so a long list does not download every cover.
export default function PostRows({ posts, titleAs: Title = "h2" }: { posts: Post[]; titleAs?: "h2" | "h3" | "h4" }) {
	return (
		<ul className="rows">
			{posts.map((post) => (
				<li key={post.link} className="post-row">
					<a href={post.link} target="_blank" rel="noopener noreferrer" className="flex items-center justify-between gap-4 py-4 hover:bg-surface">
						<span className="flex flex-col gap-1">
							<Title className="text-xl font-medium leading-snug">{post.title}</Title>
							{post.description && <span className="text-sm text-muted">{post.description}</span>}
							{post.createdAt && <time dateTime={post.createdAt} className="text-sm text-subtle tabular-nums">{formatDate(post.createdAt)}</time>}
						</span>
						{post.image && <img src={post.image} alt="" loading="lazy" referrerPolicy="no-referrer" className="post-peek" />}
					</a>
				</li>
			))}
		</ul>
	);
}
