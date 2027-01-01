import Image from "next/image";
import home from "@/static/home.json";

// shippin.io's stacked wordmark, cut from its site icon: white, with ".io" softened, straight on the walnut.
export default function ShippinLogo() {
	return (
		<a href={home.shippin.url} target="_blank" rel="noopener noreferrer" className="block self-center w-[min(15rem,72%)] min-[60rem]:w-[min(30rem,76%)]">
			<Image
				src="/images/shippin-logo.png"
				alt="shippin.io"
				width={1631}
				height={845}
				sizes="(min-width: 60rem) 30rem, 15rem"
				className="w-full h-auto"
			/>
		</a>
	);
}
