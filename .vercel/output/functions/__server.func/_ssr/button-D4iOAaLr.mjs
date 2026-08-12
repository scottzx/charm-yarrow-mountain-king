import "../_runtime.mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { v as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
import { t as Slot } from "../_libs/radix-ui__react-slot.mjs";
import { n as clsx, t as cva } from "../_libs/class-variance-authority+clsx.mjs";
import { t as twMerge } from "../_libs/tailwind-merge.mjs";
require_react();
var import_jsx_runtime = require_jsx_runtime();
function cn(...inputs) {
	return twMerge(clsx(inputs));
}
var buttonVariants = cva("inline-flex items-center justify-center whitespace-nowrap font-sans font-medium transition-[transform,opacity,background-color,border-color] duration-150 ease-out active:not-disabled:scale-[0.96] disabled:pointer-events-none disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-paper/40", {
	variants: {
		variant: {
			primary: "bg-paper text-ink hover:bg-paper-dim rounded-md",
			ghost: "bg-transparent text-paper border border-border hover:bg-paper/10 rounded-md",
			ink: "bg-ink-soft text-paper border border-border-strong hover:bg-ink rounded-md",
			text: "bg-transparent text-muted hover:text-paper rounded-sm"
		},
		size: {
			default: "h-11 px-5 text-sm tracking-[0.28em]",
			lg: "h-12 px-9 text-base tracking-[0.42em]",
			sm: "h-9 px-3 text-xs tracking-[0.22em]",
			icon: "size-11 rounded-full"
		}
	},
	defaultVariants: {
		variant: "primary",
		size: "default"
	}
});
function Button({ className, variant, size, asChild = false, ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(asChild ? Slot : "button", {
		className: cn(buttonVariants({
			variant,
			size
		}), className),
		...props
	});
}
//#endregion
export { Button as t };
