// One entry per regional resume PDF in public/files/ (built by `npm run resume`).
// `id` must match the region ids in src/static/world-dots.json (scripts/generate-map-dots.mjs).
export const RESUMES = [
	{ id: "india", name: "India", countries: "India", file: "Jayesh_Padhiar_Resume_India.pdf" },
	{ id: "us-canada", name: "US & Canada", countries: "United States, Canada", file: "Jayesh_Padhiar_Resume_US-Canada.pdf" },
	{ id: "uk-ireland", name: "UK & Ireland", countries: "United Kingdom, Ireland, Australia, Singapore", file: "Jayesh_Padhiar_Resume_UK-Ireland.pdf" },
	{ id: "dach", name: "Germany, Austria & Switzerland", countries: "Germany, Austria, Switzerland", file: "Jayesh_Padhiar_Resume_DACH.pdf" },
	{ id: "gulf", name: "Gulf", countries: "UAE, Saudi Arabia, Qatar, Kuwait, Oman, Bahrain", file: "Jayesh_Padhiar_Resume_Gulf.pdf" },
] as const;
