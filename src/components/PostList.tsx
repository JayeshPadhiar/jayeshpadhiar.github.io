import PostRows, { PostCover } from "@/components/PostRows";
import Chapter from "@/components/stage/Chapter";
import type { PostType } from "@/lib/content";
import { POST_INTROS, POST_LABELS, POST_SOURCES, POST_TYPES, postsOfType } from "@/lib/posts";
import home from "@/static/home.json";

// With no type, lists every post, grouped by type.
export default function PostList({ type }: { type?: PostType }) {
	const source = type ? POST_SOURCES[type] : undefined;

	const newest = postsOfType(type ?? POST_TYPES[0])[0];

	return (
		<Chapter page title={type ? POST_LABELS[type] : "Writing"} art={<PostCover post={newest} />}>
			<h1 className="heading">{type ? POST_INTROS[type] : home.writing.headline}</h1>

			{type ? (
				<PostRows posts={postsOfType(type)} />
			) : (
				POST_TYPES.map((postType) => (
					<div key={postType} className="flex flex-col gap-3">
						<h2 className="subheading">{POST_LABELS[postType]}</h2>
						<p className="soft">{POST_INTROS[postType]}</p>
						<PostRows posts={postsOfType(postType)} titleAs="h3" />
					</div>
				))
			)}

			{source && (
				<p className="text-sm text-subtle">
					For more writing, find me on{" "}
					<a href={source.url} target="_blank" rel="noopener noreferrer" className="link text-foreground">{source.name}</a>.
				</p>
			)}
		</Chapter>
	);
}
