"use client";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

// Marks the chapter crossing the middle of the screen as active; CSS does the rest.
export default function StageWatcher() {
	const pathname = usePathname();

	useEffect(() => {
		const chapters = [...document.querySelectorAll<HTMLElement>(".chapter")];
		if (chapters.length < 2) return;

		const observer = new IntersectionObserver(
			(entries) => {
				for (const entry of entries) {
					if (!entry.isIntersecting) continue;
					for (const chapter of chapters) chapter.toggleAttribute("data-active", chapter === entry.target);
				}
			},
			{ rootMargin: "-50% 0px -50% 0px" },
		);

		for (const chapter of chapters) observer.observe(chapter);
		return () => observer.disconnect();
	}, [pathname]);

	return null;
}
