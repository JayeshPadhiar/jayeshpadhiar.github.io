import type { Metadata } from "next";
import PostList from "@/components/PostList";

export const metadata: Metadata = {
	title: "Writing",
	description: "Blogs and articles by Jayesh Padhiar.",
	alternates: { canonical: "/posts" },
};

export default function Posts() {
	return <PostList />;
}
