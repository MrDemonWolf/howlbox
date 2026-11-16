// Match public/howlbox-mark.svg and favicon.svg when changing the silhouette.
export function HowlBoxMark({ className }: { className?: string }) {
	return (
		<svg
			aria-hidden="true"
			className={className}
			fill="none"
			focusable="false"
			viewBox="0 0 64 64"
			xmlns="http://www.w3.org/2000/svg"
		>
			<rect
				x="4"
				y="4"
				width="56"
				height="56"
				rx="12"
				stroke="currentColor"
				strokeWidth="3"
			/>
			<path
				d="M14 52C17 45 19 39 24 35L21 28L28 30L26 20L33 25C35 22 38 21 41 19L45 12L49 13L51 18L44 26L38 30L45 27L47 30C43 34 39 38 37 42L36 46L39 52ZM35 26L39 24L38 27Z"
				fill="currentColor"
				fillRule="evenodd"
			/>
		</svg>
	);
}
