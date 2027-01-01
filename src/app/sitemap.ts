import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

const paths = ["", "/shippin.io", "/books", "/now", "/resume", "/posts", "/posts/blog", "/posts/article"];

export default function sitemap(): MetadataRoute.Sitemap {
	return paths.map((path) => ({ url: `${SITE_URL}${path}` }));
}
