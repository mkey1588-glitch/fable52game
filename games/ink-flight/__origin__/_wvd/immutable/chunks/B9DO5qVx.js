(function(){try{var e=typeof globalThis<`u`?globalThis:typeof window<`u`?window:typeof global<`u`?global:typeof self<`u`?self:{},t=new e.Error().stack;t&&(e._sentryDebugIds=e._sentryDebugIds||{},e._sentryDebugIds[t]=`55703ed1-41ae-4f6b-a354-a6e9d6f3e91f`,e._sentryDebugIdIdentifier=`sentry-dbid-55703ed1-41ae-4f6b-a354-a6e9d6f3e91f`)}catch{}})();var e=({status:e,message:t})=>`<!doctype html>
<html lang="en">
	<head>
		<meta charset="utf-8" />
		<meta name="viewport" content="width=device-width, initial-scale=1" />
		<link rel="icon" href="/favicon.svg" type="image/svg+xml" />
		<title>Wavedash</title>
		<style>
			@font-face {
				font-family: 'Geist';
				src: url('/fonts/geist-variable.woff2') format('woff2');
				font-weight: 100 900;
				font-display: swap;
			}
			:root {
				--bg: #ffffff;
				--fg: #0f1419;
				--muted-foreground: #536471;
				--border: rgb(15 20 25 / 0.07);
				--input: rgb(15 20 25 / 0.16);
			}
			@media (prefers-color-scheme: dark) {
				:root {
					--bg: #0d0e12;
					--fg: #e4e4e6;
					--muted-foreground: #989aa0;
					--border: rgb(255 255 255 / 0.09);
					--input: rgb(255 255 255 / 0.16);
				}
			}
			body {
				margin: 0;
				min-height: 100dvh;
				display: flex;
				flex-direction: column;
				align-items: center;
				justify-content: center;
				gap: 24px;
				padding: 0 24px;
				box-sizing: border-box;
				background: var(--bg);
				color: var(--fg);
				font-family: 'Geist', system-ui, sans-serif;
				text-align: center;
			}
			p {
				margin: 0;
				max-width: 28rem;
				font-size: 18px;
				color: var(--muted-foreground);
			}
			nav {
				display: flex;
				gap: 12px;
			}
			a {
				display: inline-flex;
				align-items: center;
				height: 40px;
				padding: 0 16px;
				border-radius: 12px;
				font-size: 14px;
				text-decoration: none;
				border: 1px solid var(--border);
				color: var(--fg);
			}
			a:first-child {
				border-color: var(--input);
			}
		</style>
	</head>
	<body>
		<p>`+t+`</p>
		<nav>
			<a href="" data-sveltekit-reload>Try again</a>
			<a href="/" data-sveltekit-reload>Go Home</a>
		</nav>
	</body>
</html>
`;export{e as default};