
/** @type {import('tailwindcss').Config} */
const flowbite = require("flowbite-react/tailwind"); // Add this line

module.exports = {
	// IMPORTANT: Ensure your content paths correctly include your src directory
	content: [
		'./src/**/*.{js,ts,jsx,tsx,mdx}', // Your existing path for src
		//flowbite.content(), // Add this line for Flowbite React components
	],
	theme: {
		extend: {
			// You can add custom theme configurations here if needed
		},
	},
	plugins: [
		//flowbite.plugin(), // Add this line for Flowbite Tailwind plugin
	],
};
