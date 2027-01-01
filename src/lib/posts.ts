import raw from "@/static/posts.json";
import type { Post, PostType } from "./content";

export const POST_TYPES: PostType[] = ["blog", "article"];

export const POST_LABELS: Record<PostType, string> = {
	blog: "Blogs",
	article: "Articles",
};

// The line that heads each list.
export const POST_INTROS: Record<PostType, string> = {
	blog: "Life, books and whatever else.",
	article: "Things I tried, then wrote down.",
};

export const POST_DESCRIPTIONS: Record<PostType, string> = {
	blog: "Blogs by Jayesh Padhiar: life, books and other things.",
	article: "Articles by Jayesh Padhiar.",
};

// Pages with a "For more writing, find me on ..." footer. Only Blogs has one.
export const POST_SOURCES: Partial<Record<PostType, { name: string; url: string }>> = {
	blog: { name: "Substack", url: "https://jayeshpadhiar.substack.com" },
};

export const posts = raw as Post[];

export const postsOfType = (type: PostType) => posts.filter((post) => post.type === type);
