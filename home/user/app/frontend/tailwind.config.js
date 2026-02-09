/** @type {import('tailwindcss').Config} */
module.exports = {
    content: ['./app/**/*.{js,jsx,ts,tsx}', './components/**/*.{js,jsx,ts,tsx}'],
    presets: [require('nativewind/preset')],
    theme: {
        extend: {
            colors: {
                background: 'hsl(222, 47%, 11%)',
                foreground: 'hsl(210, 40%, 98%)',
                card: 'hsl(217, 33%, 17%)',
                'card-foreground': 'hsl(210, 40%, 98%)',
                primary: 'hsl(217, 91%, 60%)',
                'primary-foreground': 'hsl(222, 47%, 11%)',
                secondary: 'hsl(217, 33%, 17%)',
                muted: 'hsl(217, 33%, 17%)',
                'muted-foreground': 'hsl(215, 20%, 65%)',
                accent: 'hsl(160, 84%, 39%)',
                'accent-foreground': 'hsl(222, 47%, 11%)',
                destructive: 'hsl(0, 84%, 60%)',
                border: 'hsl(217, 33%, 24%)',
                input: 'hsl(217, 33%, 24%)',
                ring: 'hsl(217, 91%, 60%)',
            },
        },
    },
    plugins: [],
};
