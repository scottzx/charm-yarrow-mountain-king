import { o as __toESM } from "../_runtime.mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { v as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
import { n as Volume2, t as VolumeX } from "../_libs/lucide-react.mjs";
import { t as Button } from "./button-D4iOAaLr.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/routes-BkGoZtsA.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var TeaAudio = class {
	ctx = null;
	master = null;
	sfx = null;
	amb = null;
	whiskGain = null;
	whiskFilter = null;
	noiseSrc = null;
	ambientNodes = [];
	muted = false;
	unlocked = false;
	unlock() {
		if (this.unlocked && this.ctx) {
			if (this.ctx.state === "suspended") this.ctx.resume();
			return;
		}
		const ctx = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: "interactive" });
		this.ctx = ctx;
		if (ctx.state === "suspended") ctx.resume();
		const master = ctx.createGain();
		const sfx = ctx.createGain();
		const amb = ctx.createGain();
		master.gain.value = .7;
		sfx.gain.value = .9;
		amb.gain.value = .18;
		sfx.connect(master);
		amb.connect(master);
		master.connect(ctx.destination);
		this.master = master;
		this.sfx = sfx;
		this.amb = amb;
		this.setupWhisk(ctx, sfx);
		this.setupAmbient(ctx, amb);
		this.unlocked = true;
		document.addEventListener("visibilitychange", () => {
			if (document.visibilityState === "visible" && this.ctx?.state === "suspended") this.ctx.resume();
		});
	}
	setupWhisk(ctx, sfx) {
		const buffer = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
		const data = buffer.getChannelData(0);
		for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
		const src = ctx.createBufferSource();
		src.buffer = buffer;
		src.loop = true;
		const filter = ctx.createBiquadFilter();
		filter.type = "bandpass";
		filter.frequency.value = 420;
		filter.Q.value = .7;
		const g = ctx.createGain();
		g.gain.value = 0;
		src.connect(filter);
		filter.connect(g);
		g.connect(sfx);
		src.start();
		this.noiseSrc = src;
		this.whiskFilter = filter;
		this.whiskGain = g;
	}
	setupAmbient(ctx, amb) {
		for (const freq of [98, 146.83]) {
			const osc = ctx.createOscillator();
			const g = ctx.createGain();
			osc.type = "sine";
			osc.frequency.value = freq;
			g.gain.value = .07;
			const lfo = ctx.createOscillator();
			const lg = ctx.createGain();
			lfo.frequency.value = .05 + Math.random() * .04;
			lg.gain.value = .02;
			lfo.connect(lg);
			lg.connect(g.gain);
			osc.connect(g);
			g.connect(amb);
			osc.start();
			lfo.start();
			this.ambientNodes.push(osc, lfo, g);
		}
	}
	setMuted(next) {
		this.muted = next;
		if (this.master && this.ctx) this.master.gain.setTargetAtTime(next ? 0 : .7, this.ctx.currentTime, .04);
	}
	setWhisk(speed) {
		if (!this.ctx || !this.whiskGain || !this.whiskFilter) return;
		const t = this.ctx.currentTime;
		const v = Math.min(1, speed / 2.4) ** 1.1 * .22;
		this.whiskGain.gain.setTargetAtTime(v, t, .04);
		this.whiskFilter.frequency.setTargetAtTime(280 + speed * 180, t, .05);
	}
	pour() {
		this.burst(180, .22, .7, "lowpass");
	}
	pop() {
		this.burst(1400, .045, .12, "highpass");
	}
	chime() {
		if (!this.ctx || !this.sfx) return;
		const scale = [
			392,
			440,
			523.25,
			587.33
		];
		const t0 = this.ctx.currentTime;
		scale.forEach((freq, i) => {
			const osc = this.ctx.createOscillator();
			const g = this.ctx.createGain();
			osc.type = "sine";
			osc.frequency.value = freq;
			g.gain.setValueAtTime(0, t0);
			g.gain.linearRampToValueAtTime(.11, t0 + .02 + i * .12);
			g.gain.exponentialRampToValueAtTime(.001, t0 + 1.4 + i * .08);
			osc.connect(g);
			g.connect(this.sfx);
			osc.start(t0 + i * .12);
			osc.stop(t0 + 1.6 + i * .08);
		});
	}
	burst(freq, dur, vol, type) {
		if (!this.ctx || !this.sfx) return;
		const ctx = this.ctx;
		const buffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
		const data = buffer.getChannelData(0);
		for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
		const src = ctx.createBufferSource();
		src.buffer = buffer;
		const filter = ctx.createBiquadFilter();
		filter.type = type;
		filter.frequency.value = freq;
		const g = ctx.createGain();
		g.gain.value = vol;
		src.connect(filter);
		filter.connect(g);
		g.connect(this.sfx);
		src.start();
	}
};
var teaAudio = new TeaAudio();
var PATTERNS = {
	moon: {
		id: "moon",
		title: "一轮新月",
		verses: ["新月如钩挂乳花", "半盏清辉照夜茶"]
	},
	mountain: {
		id: "mountain",
		title: "远山横黛",
		verses: ["远山如眉横秋水", "一抹青黛入茶心"]
	},
	plum: {
		id: "plum",
		title: "暗香疏影",
		verses: ["疏影横斜水清浅", "暗香浮动月黄昏"]
	},
	crane: {
		id: "crane",
		title: "孤鹤横江",
		verses: ["孤鹤横江踏雪归", "一声清唳破茶烟"]
	},
	bamboo: {
		id: "bamboo",
		title: "修竹数竿",
		verses: ["数竿修竹倚窗绿", "风过茶面起清音"]
	},
	cloud: {
		id: "cloud",
		title: "行云流水",
		verses: ["行云流水本无意", "却在瓯中自成诗"]
	},
	lotus: {
		id: "lotus",
		title: "出水芙蓉",
		verses: ["清水芙蓉出天然", "一朵乳花照玉盏"]
	},
	fish: {
		id: "fish",
		title: "游鱼吹絮",
		verses: ["游鱼吹絮春池暖", "细沫翻成水底云"]
	},
	rain: {
		id: "rain",
		title: "雨打芭蕉",
		verses: ["雨打芭蕉夜初长", "点点茶声入梦凉"]
	},
	pavilion: {
		id: "pavilion",
		title: "水亭待月",
		verses: ["水亭待月人未至", "先有清辉满一瓯"]
	},
	swallow: {
		id: "swallow",
		title: "双燕归来",
		verses: ["双燕归来认旧梁", "茶烟轻飏画堂东"]
	},
	snow: {
		id: "snow",
		title: "茶烟雪乳",
		verses: ["茶烟轻扬雪乳生", "击拂千转为一人"]
	}
};
var QUALITY = {
	yunjiao: {
		label: "云脚初生",
		hint: "沫尚薄，云脚未定"
	},
	mobo: {
		label: "沫饽成花",
		hint: "饽沫初凝，已可观花"
	},
	xueru: {
		label: "雪乳盈盏",
		hint: "雪乳满瓯，乳花欲活"
	},
	ruhua: {
		label: "乳花绝品",
		hint: "击拂入神，乳花绝品"
	}
};
function qualityFromFoam(foam) {
	if (foam >= .62) return "ruhua";
	if (foam >= .42) return "xueru";
	if (foam >= .24) return "mobo";
	return "yunjiao";
}
function fillBase(ctx, s, tone = 236) {
	ctx.fillStyle = `rgb(${tone},${tone - 4},${tone - 16})`;
	ctx.fillRect(0, 0, s, s);
}
function ink(ctx, a = .88) {
	ctx.strokeStyle = `rgba(24,18,14,${a})`;
	ctx.fillStyle = `rgba(24,18,14,${a})`;
}
function drawPatternMask(id, size) {
	const canvas = document.createElement("canvas");
	canvas.width = size;
	canvas.height = size;
	const ctx = canvas.getContext("2d", { willReadFrequently: true });
	if (!ctx) return new Float32Array(size * size).fill(.7);
	ctx.clearRect(0, 0, size, size);
	fillBase(ctx, size, 240);
	const S = size;
	ctx.lineCap = "round";
	ctx.lineJoin = "round";
	ctx.lineWidth = S * .02;
	switch (id) {
		case "moon":
			ink(ctx, .18);
			ctx.beginPath();
			ctx.arc(S * .5, S * .52, S * .28, 0, Math.PI * 2);
			ctx.fill();
			ctx.globalCompositeOperation = "destination-out";
			ctx.beginPath();
			ctx.arc(S * .6, S * .46, S * .24, 0, Math.PI * 2);
			ctx.fill();
			ctx.globalCompositeOperation = "source-over";
			ink(ctx, .55);
			ctx.lineWidth = S * .012;
			ctx.beginPath();
			ctx.arc(S * .46, S * .55, S * .22, .45, 2.4);
			ctx.stroke();
			break;
		case "mountain":
			ink(ctx, .22);
			mountainRange(ctx, S, .62, .18, 3);
			ink(ctx, .38);
			mountainRange(ctx, S, .7, .16, 4);
			ink(ctx, .55);
			mountainRange(ctx, S, .78, .14, 5);
			ctx.strokeStyle = "rgba(32,26,20,0.28)";
			ctx.lineWidth = S * .008;
			ctx.beginPath();
			ctx.moveTo(S * .12, S * .8);
			ctx.quadraticCurveTo(S * .5, S * .76, S * .88, S * .82);
			ctx.stroke();
			break;
		case "plum":
			branch(ctx, S);
			blossom(ctx, S * .38, S * .36, S * .07);
			blossom(ctx, S * .56, S * .28, S * .055);
			blossom(ctx, S * .48, S * .5, S * .048);
			blossom(ctx, S * .68, S * .42, S * .042);
			blossom(ctx, S * .3, S * .52, S * .036);
			break;
		case "crane":
			ink(ctx, .62);
			ctx.lineWidth = S * .018;
			ctx.beginPath();
			ctx.moveTo(S * .3, S * .7);
			ctx.quadraticCurveTo(S * .36, S * .48, S * .5, S * .42);
			ctx.quadraticCurveTo(S * .62, S * .38, S * .66, S * .3);
			ctx.stroke();
			ctx.beginPath();
			ctx.moveTo(S * .5, S * .42);
			ctx.quadraticCurveTo(S * .7, S * .36, S * .78, S * .48);
			ctx.quadraticCurveTo(S * .72, S * .58, S * .58, S * .56);
			ctx.stroke();
			ctx.beginPath();
			ctx.arc(S * .68, S * .27, S * .028, 0, Math.PI * 2);
			ctx.fill();
			ctx.lineWidth = S * .01;
			ctx.beginPath();
			ctx.moveTo(S * .7, S * .25);
			ctx.lineTo(S * .78, S * .2);
			ctx.stroke();
			ctx.beginPath();
			ctx.moveTo(S * .32, S * .7);
			ctx.lineTo(S * .28, S * .8);
			ctx.moveTo(S * .34, S * .7);
			ctx.lineTo(S * .38, S * .8);
			ctx.stroke();
			break;
		case "bamboo":
			ink(ctx, .58);
			bambooStalk(ctx, S, S * .34, 6);
			bambooStalk(ctx, S, S * .5, 7);
			bambooStalk(ctx, S, S * .64, 5);
			break;
		case "cloud":
			ink(ctx, .28);
			cloudBand(ctx, S, .34, .1);
			ink(ctx, .4);
			cloudBand(ctx, S, .5, .12);
			ink(ctx, .32);
			cloudBand(ctx, S, .66, .09);
			break;
		case "lotus": {
			ink(ctx, .72);
			const cx = S * .5;
			const cy = S * .48;
			ctx.lineWidth = S * .016;
			for (let i = 0; i < 8; i++) {
				const a = i / 8 * Math.PI * 2 - .4;
				ctx.beginPath();
				ctx.ellipse(cx + Math.cos(a) * S * .13, cy + Math.sin(a) * S * .11, S * .1, S * .042, a, 0, Math.PI * 2);
				ctx.fill();
			}
			ink(ctx, .35);
			ctx.beginPath();
			ctx.arc(cx, cy, S * .035, 0, Math.PI * 2);
			ctx.fill();
			ink(ctx, .7);
			ctx.lineWidth = S * .014;
			ctx.beginPath();
			ctx.moveTo(cx, cy + S * .04);
			ctx.quadraticCurveTo(cx - S * .04, cy + S * .22, cx, cy + S * .3);
			ctx.stroke();
			leaf(ctx, S * .3, S * .7, S * .12, -.6);
			leaf(ctx, S * .7, S * .72, S * .1, .5);
			break;
		}
		case "fish":
			fishShape(ctx, S, S * .4, S * .5, 1);
			fishShape(ctx, S, S * .64, S * .4, -1);
			break;
		case "rain":
			ink(ctx, .5);
			ctx.lineWidth = S * .016;
			ctx.beginPath();
			ctx.moveTo(S * .22, S * .58);
			ctx.quadraticCurveTo(S * .48, S * .22, S * .78, S * .4);
			ctx.quadraticCurveTo(S * .55, S * .48, S * .28, S * .62);
			ctx.stroke();
			ctx.beginPath();
			ctx.moveTo(S * .48, S * .34);
			ctx.quadraticCurveTo(S * .62, S * .5, S * .5, S * .7);
			ctx.stroke();
			ink(ctx, .35);
			ctx.lineWidth = S * .01;
			for (let i = 0; i < 14; i++) {
				const x = S * (.18 + i % 7 * .1);
				const y = S * (.18 + Math.floor(i / 7) * .16);
				ctx.beginPath();
				ctx.moveTo(x, y);
				ctx.lineTo(x + S * .02, y + S * .06);
				ctx.stroke();
			}
			break;
		case "pavilion": {
			ink(ctx, .2);
			ctx.beginPath();
			ctx.arc(S * .7, S * .3, S * .07, 0, Math.PI * 2);
			ctx.fill();
			ink(ctx, .55);
			ctx.lineWidth = S * .014;
			const px = S * .42;
			const py = S * .52;
			ctx.beginPath();
			ctx.moveTo(px - S * .16, py);
			ctx.lineTo(px, py - S * .12);
			ctx.lineTo(px + S * .16, py);
			ctx.closePath();
			ctx.stroke();
			ctx.beginPath();
			ctx.moveTo(px - S * .1, py);
			ctx.lineTo(px - S * .1, py + S * .14);
			ctx.lineTo(px + S * .1, py + S * .14);
			ctx.lineTo(px + S * .1, py);
			ctx.stroke();
			ctx.beginPath();
			ctx.moveTo(S * .16, S * .72);
			ctx.quadraticCurveTo(S * .5, S * .66, S * .86, S * .74);
			ctx.stroke();
			break;
		}
		case "swallow":
			swallow(ctx, S, S * .38, S * .4, .2);
			swallow(ctx, S, S * .62, S * .52, -.35);
			break;
		case "snow":
			ink(ctx, .18);
			for (let i = 0; i < 9; i++) {
				ctx.beginPath();
				const a = i / 9 * Math.PI * 2;
				ctx.ellipse(S * .5 + Math.cos(a) * S * .16, S * .5 + Math.sin(a) * S * .14, S * .16, S * .07, a, 0, Math.PI * 2);
				ctx.stroke();
			}
	}
	const { data } = ctx.getImageData(0, 0, size, size);
	const out = new Float32Array(size * size);
	for (let i = 0; i < out.length; i++) {
		const r = data[i * 4] ?? 200;
		const a = (data[i * 4 + 3] ?? 255) / 255;
		const lum = r / 255;
		out[i] = .1 + lum * .86 * a;
	}
	return out;
}
function mountainRange(ctx, s, base, amp, peaks) {
	ctx.beginPath();
	ctx.moveTo(0, s);
	ctx.lineTo(0, s * base);
	for (let i = 0; i <= peaks; i++) {
		const x = i / peaks * s;
		const y = s * (base - amp * (i % 2 === 0 ? .45 : 1) * (.7 + i % 3 * .12));
		const nx = (i + .5) / peaks * s;
		const ny = s * (base - amp * .25);
		ctx.quadraticCurveTo(x, y, nx, ny);
	}
	ctx.lineTo(s, s);
	ctx.closePath();
	ctx.fill();
}
function branch(ctx, s) {
	ink(ctx, .62);
	ctx.lineWidth = s * .02;
	ctx.beginPath();
	ctx.moveTo(s * .18, s * .78);
	ctx.quadraticCurveTo(s * .3, s * .5, s * .52, s * .34);
	ctx.quadraticCurveTo(s * .68, s * .24, s * .82, s * .22);
	ctx.stroke();
	ctx.lineWidth = s * .012;
	ctx.beginPath();
	ctx.moveTo(s * .48, s * .38);
	ctx.quadraticCurveTo(s * .42, s * .3, s * .32, s * .28);
	ctx.stroke();
}
function blossom(ctx, x, y, r) {
	ink(ctx, .5);
	for (let i = 0; i < 5; i++) {
		const a = i / 5 * Math.PI * 2 - Math.PI / 2;
		ctx.beginPath();
		ctx.ellipse(x + Math.cos(a) * r * .7, y + Math.sin(a) * r * .7, r * .55, r * .32, a, 0, Math.PI * 2);
		ctx.stroke();
	}
	ctx.beginPath();
	ctx.arc(x, y, r * .16, 0, Math.PI * 2);
	ctx.fill();
}
function bambooStalk(ctx, s, x, segs) {
	ctx.lineWidth = s * .018;
	const top = s * .16;
	const bot = s * .82;
	const h = (bot - top) / segs;
	ctx.beginPath();
	ctx.moveTo(x, bot);
	ctx.lineTo(x, top);
	ctx.stroke();
	ctx.lineWidth = s * .01;
	for (let i = 1; i < segs; i++) {
		const y = bot - i * h;
		ctx.beginPath();
		ctx.moveTo(x - s * .018, y);
		ctx.lineTo(x + s * .018, y);
		ctx.stroke();
	}
	ctx.beginPath();
	ctx.moveTo(x, top + h * .4);
	ctx.quadraticCurveTo(x + s * .08, top, x + s * .12, top + h * .2);
	ctx.moveTo(x, top + h * 1.2);
	ctx.quadraticCurveTo(x - s * .08, top + h * .7, x - s * .11, top + h);
	ctx.stroke();
}
function cloudBand(ctx, s, y, amp) {
	ctx.lineWidth = s * .014;
	ctx.beginPath();
	ctx.moveTo(s * .12, s * y);
	for (let i = 0; i < 5; i++) {
		const x = s * (.12 + i * .18);
		ctx.quadraticCurveTo(x + s * .08, s * (y - amp * (i % 2 === 0 ? 1 : .4)), x + s * .18, s * y);
	}
	ctx.stroke();
}
function leaf(ctx, x, y, r, rot) {
	ctx.save();
	ctx.translate(x, y);
	ctx.rotate(rot);
	ctx.beginPath();
	ctx.ellipse(0, 0, r, r * .45, 0, 0, Math.PI * 2);
	ctx.stroke();
	ctx.restore();
}
function fishShape(ctx, s, x, y, dir) {
	ink(ctx, .55);
	ctx.lineWidth = s * .012;
	ctx.beginPath();
	ctx.ellipse(x, y, s * .11, s * .05, dir * .2, 0, Math.PI * 2);
	ctx.stroke();
	ctx.beginPath();
	ctx.moveTo(x - dir * s * .1, y);
	ctx.lineTo(x - dir * s * .16, y - s * .04);
	ctx.lineTo(x - dir * s * .16, y + s * .04);
	ctx.closePath();
	ctx.stroke();
}
function swallow(ctx, s, x, y, rot) {
	ink(ctx, .58);
	ctx.save();
	ctx.translate(x, y);
	ctx.rotate(rot);
	ctx.lineWidth = s * .012;
	ctx.beginPath();
	ctx.moveTo(-s * .08, 0);
	ctx.quadraticCurveTo(0, -s * .02, s * .09, 0);
	ctx.stroke();
	ctx.beginPath();
	ctx.moveTo(0, 0);
	ctx.lineTo(-s * .06, -s * .05);
	ctx.moveTo(0, 0);
	ctx.lineTo(-s * .05, s * .045);
	ctx.stroke();
	ctx.restore();
}
var SIM = 192;
var N = 36864;
var FoamSim = class {
	size = SIM;
	foam = new Float32Array(N);
	tmp = new Float32Array(N);
	vx = new Float32Array(N);
	vy = new Float32Array(N);
	pattern = null;
	patternId = null;
	bubbles = [];
	steam = [];
	swirl = 0;
	foamPeak = 0;
	fill = 0;
	reveal = 0;
	pourT = 0;
	reduced = false;
	teaCanvas;
	teaCtx;
	pixels;
	constructor() {
		this.teaCanvas = document.createElement("canvas");
		this.teaCanvas.width = SIM;
		this.teaCanvas.height = SIM;
		const ctx = this.teaCanvas.getContext("2d", { willReadFrequently: true });
		if (!ctx) throw new Error("canvas");
		this.teaCtx = ctx;
		this.pixels = ctx.createImageData(SIM, SIM);
	}
	reset() {
		this.foam.fill(0);
		this.tmp.fill(0);
		this.vx.fill(0);
		this.vy.fill(0);
		this.bubbles = [];
		this.steam = [];
		this.swirl = 0;
		this.foamPeak = 0;
		this.fill = 0;
		this.reveal = 0;
		this.pourT = 0;
		this.pattern = null;
		this.patternId = null;
	}
	setPattern(id) {
		if (this.patternId === id && this.pattern) return;
		this.patternId = id;
		this.pattern = drawPatternMask(id, SIM);
	}
	get foamAmount() {
		let s = 0;
		let n = 0;
		const c = SIM / 2;
		const r2 = (SIM * .46) ** 2;
		for (let y = 0; y < SIM; y++) for (let x = 0; x < SIM; x++) {
			const dx = x + .5 - c;
			const dy = y + .5 - c;
			if (dx * dx + dy * dy > r2) continue;
			s += this.foam[y * SIM + x] ?? 0;
			n += 1;
		}
		return n ? s / n : 0;
	}
	seedFoam(amount) {
		const c = SIM / 2;
		const rMax = SIM * .46;
		for (let y = 0; y < SIM; y++) for (let x = 0; x < SIM; x++) {
			const dx = x + .5 - c;
			const dy = y + .5 - c;
			const r = Math.hypot(dx, dy);
			if (r > rMax) continue;
			const ring = Math.exp(-((r / rMax - .35) ** 2) * 8);
			const i = y * SIM + x;
			this.foam[i] = Math.min(.55, (this.foam[i] ?? 0) + amount * (.35 + ring));
		}
	}
	whisk(x, y, px, py, dt) {
		const speed = Math.hypot(x - px, y - py) / Math.max(dt, .008);
		let dAng = Math.atan2(y, x) - Math.atan2(py, px);
		if (dAng > Math.PI) dAng -= Math.PI * 2;
		if (dAng < -Math.PI) dAng += Math.PI * 2;
		this.swirl += dAng * .28;
		this.swirl = clamp(this.swirl, -1.8, 1.8);
		const steps = Math.max(1, Math.ceil(speed * 8));
		for (let i = 0; i <= steps; i++) {
			const t = i / steps;
			this.stamp(px + (x - px) * t, py + (y - py) * t, speed);
		}
		if (speed > .6 && this.bubbles.length < 80) this.bubbles.push({
			x: x + (Math.random() - .5) * .08,
			y: y + (Math.random() - .5) * .08,
			r: .01 + Math.random() * .018,
			life: 0,
			max: .4 + Math.random() * .5
		});
	}
	stamp(nx, ny, speed) {
		const c = SIM / 2;
		const cx = c + nx * c * .92;
		const cy = c + ny * c * .92;
		const rad = 9 + Math.min(12, speed * 3.6);
		const add = .09 + Math.min(.16, speed * .07);
		const r0 = Math.max(0, Math.floor(cx - rad - 1));
		const r1 = Math.min(191, Math.ceil(cx + rad + 1));
		const c0 = Math.max(0, Math.floor(cy - rad - 1));
		const c1 = Math.min(191, Math.ceil(cy + rad + 1));
		const tx = -ny;
		const ty = nx;
		for (let y = c0; y <= c1; y++) for (let x = r0; x <= r1; x++) {
			const dx = x + .5 - cx;
			const dy = y + .5 - cy;
			const d2 = dx * dx + dy * dy;
			if (d2 > rad * rad) continue;
			const w = Math.exp(-d2 / (rad * rad * .45));
			const i = y * SIM + x;
			this.foam[i] = Math.min(1, (this.foam[i] ?? 0) + add * w);
			this.vx[i] = (this.vx[i] ?? 0) + tx * 18 * w + this.swirl * -(y + .5 - c) * .04 * w;
			this.vy[i] = (this.vy[i] ?? 0) + ty * 18 * w + this.swirl * (x + .5 - c) * .04 * w;
		}
	}
	step(dt, whisking, pouring) {
		const cap = Math.min(dt, .05);
		if (pouring) {
			this.pourT += cap;
			this.fill = Math.min(1, this.pourT / 1.8);
			if (this.pourT > .6 && this.pourT < 1.9) this.seedFoam(.012);
			if (this.steam.length < 18 && Math.random() < .4) this.steam.push({
				x: (Math.random() - .5) * .45,
				y: .15 + Math.random() * .2,
				vx: (Math.random() - .5) * .08,
				life: 0,
				max: 1.2 + Math.random() * .8
			});
		} else this.fill = 1;
		if (!whisking) this.swirl *= Math.exp(-1.8 * cap);
		this.advect(cap);
		this.diffuse(whisking ? .12 : .22);
		this.damp(cap, whisking);
		if (this.reveal > 0 && this.pattern) this.blendPattern(this.reveal);
		this.foamPeak = Math.max(this.foamPeak, this.foamAmount);
		for (const b of this.bubbles) b.life += cap;
		this.bubbles = this.bubbles.filter((b) => b.life < b.max);
		for (const s of this.steam) {
			s.life += cap;
			s.y -= cap * .22;
			s.x += s.vx * cap;
		}
		this.steam = this.steam.filter((s) => s.life < s.max);
	}
	advect(dt) {
		const c = SIM / 2;
		const rMax = SIM * .48;
		for (let y = 0; y < SIM; y++) for (let x = 0; x < SIM; x++) {
			const i = y * SIM + x;
			const dx = x + .5 - c;
			const dy = y + .5 - c;
			const r = Math.hypot(dx, dy);
			if (r > rMax) {
				this.tmp[i] = 0;
				continue;
			}
			const swirlX = -dy * this.swirl * dt * (1 - (r / rMax) ** 2);
			const swirlY = dx * this.swirl * dt * (1 - (r / rMax) ** 2);
			const sx = x - (this.vx[i] ?? 0) * dt + swirlX;
			const sy = y - (this.vy[i] ?? 0) * dt + swirlY;
			this.tmp[i] = sample(this.foam, sx, sy);
		}
		this.foam.set(this.tmp);
	}
	diffuse(amount) {
		const a = amount;
		for (let y = 1; y < 191; y++) for (let x = 1; x < 191; x++) {
			const i = y * SIM + x;
			const n = (this.foam[i - 1] ?? 0) + (this.foam[i + 1] ?? 0) + (this.foam[i - SIM] ?? 0) + (this.foam[i + SIM] ?? 0);
			this.tmp[i] = (this.foam[i] ?? 0) * (1 - a) + n / 4 * a;
		}
		this.foam.set(this.tmp);
	}
	damp(dt, whisking) {
		const fv = Math.exp(-(whisking ? 1.2 : 2.4) * dt);
		const ff = Math.exp(-(whisking ? .02 : .08) * dt);
		const c = SIM / 2;
		const rMax = SIM * .48;
		for (let y = 0; y < SIM; y++) for (let x = 0; x < SIM; x++) {
			const i = y * SIM + x;
			const dx = x + .5 - c;
			const dy = y + .5 - c;
			const r = Math.hypot(dx, dy);
			if (r > rMax) {
				this.foam[i] = 0;
				this.vx[i] = 0;
				this.vy[i] = 0;
				continue;
			}
			this.vx[i] = (this.vx[i] ?? 0) * fv;
			this.vy[i] = (this.vy[i] ?? 0) * fv;
			const edge = Math.max(0, r - rMax * .9) / (rMax * .1);
			this.foam[i] = (this.foam[i] ?? 0) * ff * (1 - edge * .35);
		}
	}
	blendPattern(t) {
		if (!this.pattern) return;
		const c = SIM / 2;
		const rMax = SIM * .48;
		const k = this.reduced ? 1 : smoothstep(0, 1, t);
		for (let y = 0; y < SIM; y++) for (let x = 0; x < SIM; x++) {
			const dx = (x + .5 - c) / rMax;
			const dy = (y + .5 - c) / rMax;
			const r = Math.hypot(dx, dy);
			if (r > 1) continue;
			const wave = this.reduced ? 1 : smoothstep(0, 1, k * 1.35 - r * .55);
			const i = y * SIM + x;
			const target = this.pattern[i] ?? .7;
			this.foam[i] = lerp(this.foam[i] ?? 0, target, wave * .92);
		}
	}
	renderTea() {
		const data = this.pixels.data;
		const c = SIM / 2;
		const rMax = SIM * .48;
		const fill = this.fill;
		const lightX = -.45;
		const lightY = -.72;
		for (let y = 0; y < SIM; y++) for (let x = 0; x < SIM; x++) {
			const i = (y * SIM + x) * 4;
			const dx = (x + .5 - c) / rMax;
			const dy = (y + .5 - c) / rMax;
			const r = Math.hypot(dx, dy);
			if (r > 1) {
				data[i] = 0;
				data[i + 1] = 0;
				data[i + 2] = 0;
				data[i + 3] = 0;
				continue;
			}
			const meniscus = smoothstep(.86, 1, r);
			const h = (this.foam[y * SIM + x] ?? 0) * fill;
			const hx = (sample(this.foam, x + 1, y) - sample(this.foam, x - 1, y)) * 3;
			const hy = (sample(this.foam, x, y + 1) - sample(this.foam, x, y - 1)) * 3;
			const nx = -hx;
			const ny = -hy;
			const nz = 1;
			const inv = 1 / Math.hypot(nx, ny, nz);
			const ndot = Math.max(0, nx * inv * lightX + ny * inv * lightY + nz * inv * .65);
			const lr = 44 + r * 18;
			const lg = 36 + r * 10;
			const lb = 22 + r * 6;
			let cr;
			let cg;
			let cb;
			if (h < .08) {
				const k = h / .08;
				cr = lerp(lr, 122, k);
				cg = lerp(lg, 108, k);
				cb = lerp(lb, 72, k);
			} else if (h < .28) {
				const k = (h - .08) / .2;
				cr = lerp(122, 214, k);
				cg = lerp(108, 204, k);
				cb = lerp(72, 176, k);
			} else {
				const k = Math.min(1, (h - .28) / .45);
				cr = lerp(214, 247, k);
				cg = lerp(204, 241, k);
				cb = lerp(176, 226, k);
			}
			const shade = .72 + ndot * .4;
			cr *= shade;
			cg *= shade;
			cb *= shade;
			const spec = h > .25 ? ndot ** 18 * h * 55 : ndot ** 28 * 18;
			cr += spec;
			cg += spec;
			cb += spec * .9;
			const cau = Math.max(0, 1 - Math.hypot(dx + .28, dy + .32) * 1.6) * (.08 + h * .1);
			cr += cau * 40;
			cg += cau * 36;
			cb += cau * 28;
			cr = lerp(cr, 22, meniscus * .55);
			cg = lerp(cg, 16, meniscus * .55);
			cb = lerp(cb, 10, meniscus * .55);
			const alpha = Math.min(255, 230 + fill * 25);
			data[i] = clamp(cr, 0, 255);
			data[i + 1] = clamp(cg, 0, 255);
			data[i + 2] = clamp(cb, 0, 255);
			data[i + 3] = alpha * (r > .97 ? 1 - (r - .97) / .03 : 1);
		}
		this.teaCtx.putImageData(this.pixels, 0, 0);
		this.teaCtx.save();
		this.teaCtx.globalCompositeOperation = "lighter";
		for (const b of this.bubbles) {
			const p = 1 - b.life / b.max;
			const sx = c + b.x * rMax;
			const sy = c + b.y * rMax;
			this.teaCtx.fillStyle = `rgba(255,248,236,${.22 * p})`;
			this.teaCtx.beginPath();
			this.teaCtx.arc(sx, sy, b.r * SIM, 0, Math.PI * 2);
			this.teaCtx.fill();
		}
		this.teaCtx.restore();
		return this.teaCanvas;
	}
};
function sample(f, x, y) {
	const x0 = Math.floor(x);
	const y0 = Math.floor(y);
	const x1 = x0 + 1;
	const y1 = y0 + 1;
	const tx = x - x0;
	const ty = y - y0;
	const a = at(f, x0, y0);
	const b = at(f, x1, y0);
	const c = at(f, x0, y1);
	const d = at(f, x1, y1);
	return lerp(lerp(a, b, tx), lerp(c, d, tx), ty);
}
function at(f, x, y) {
	if (x < 0 || y < 0 || x >= SIM || y >= SIM) return 0;
	return f[y * SIM + x] ?? 0;
}
function lerp(a, b, t) {
	return a + (b - a) * t;
}
function clamp(v, a, b) {
	return Math.max(a, Math.min(b, v));
}
function smoothstep(e0, e1, x) {
	const t = clamp((x - e0) / (e1 - e0), 0, 1);
	return t * t * (3 - 2 * t);
}
var KEY = "diancha.v1";
var MAX = 24;
function loadGallery() {
	try {
		const raw = localStorage.getItem(KEY);
		if (!raw) return [];
		const parsed = JSON.parse(raw);
		return Array.isArray(parsed) ? parsed : [];
	} catch {
		return [];
	}
}
function saveTea(entry) {
	const list = loadGallery().filter((t) => t.id !== entry.id);
	list.unshift(entry);
	localStorage.setItem(KEY, JSON.stringify(list.slice(0, MAX)));
}
function analyzeWhisk(samples, foam) {
	if (samples.length < 4) return {
		duration: 0,
		avgSpeed: 0,
		avgRadius: .35,
		circularity: 0,
		smoothness: 0,
		angularCoverage: 0,
		directionChanges: 0,
		twoCenter: 0,
		verticalBias: 0,
		deceleration: 0,
		foam
	};
	const first = samples[0];
	const last = samples[samples.length - 1];
	const duration = Math.max(.001, last.t - first.t);
	let speedSum = 0;
	let speedN = 0;
	let radiusSum = 0;
	let absDx = 0;
	let absDy = 0;
	let turn = 0;
	let dirChanges = 0;
	let prevAng = 0;
	let angAcc = 0;
	const angles = [];
	const speeds = [];
	for (let i = 1; i < samples.length; i++) {
		const a = samples[i - 1];
		const b = samples[i];
		const dt = Math.max(.001, b.t - a.t);
		const dx = b.x - a.x;
		const dy = b.y - a.y;
		const spd = Math.hypot(dx, dy) / dt;
		speeds.push(spd);
		speedSum += spd;
		speedN += 1;
		const r = Math.hypot(b.x, b.y);
		radiusSum += r;
		absDx += Math.abs(dx);
		absDy += Math.abs(dy);
		const ang = Math.atan2(b.y, b.x);
		angles.push(ang);
		if (i > 1) {
			let d = ang - prevAng;
			if (d > Math.PI) d -= Math.PI * 2;
			if (d < -Math.PI) d += Math.PI * 2;
			angAcc += d;
			if (Math.sign(d) !== 0 && Math.sign(d) !== Math.sign(turn) && Math.abs(d) > .12) {
				dirChanges += 1;
				turn = d;
			} else if (Math.sign(d) !== 0) turn = d;
		}
		prevAng = ang;
	}
	const avgSpeed = speedN ? speedSum / speedN : 0;
	const avgRadius = radiusSum / (samples.length - 1);
	let uniqueBins = 0;
	const bins = /* @__PURE__ */ new Uint8Array(16);
	for (const ang of angles) {
		const bin = Math.floor((ang + Math.PI) / (Math.PI * 2) * 16) % 16;
		if (!bins[bin]) {
			bins[bin] = 1;
			uniqueBins += 1;
		}
	}
	const circularity = uniqueBins / 16;
	let varSpd = 0;
	for (const s of speeds) varSpd += (s - avgSpeed) ** 2;
	const smoothness = Math.max(0, 1 - Math.sqrt(varSpd / Math.max(1, speeds.length)) / 3);
	const half = Math.floor(samples.length / 2);
	const c1 = centroid(samples, 0, half);
	const c2 = centroid(samples, half, samples.length);
	const twoCenter = Math.min(1, Math.hypot(c1.x - c2.x, c1.y - c2.y) / .55);
	const verticalBias = absDy / Math.max(1e-4, absDx + absDy);
	const early = avgOf(speeds.slice(0, Math.max(2, Math.floor(speeds.length * .4))));
	const late = avgOf(speeds.slice(Math.floor(speeds.length * .6)));
	const deceleration = Math.max(0, (early - late) / Math.max(.2, early));
	return {
		duration,
		avgSpeed,
		avgRadius,
		circularity,
		smoothness,
		angularCoverage: Math.min(1, Math.abs(angAcc) / (Math.PI * 4)),
		directionChanges: dirChanges,
		twoCenter,
		verticalBias,
		deceleration,
		foam
	};
}
function centroid(samples, from, to) {
	let x = 0;
	let y = 0;
	const n = Math.max(1, to - from);
	for (let i = from; i < to; i++) {
		x += samples[i].x;
		y += samples[i].y;
	}
	return {
		x: x / n,
		y: y / n
	};
}
function avgOf(xs) {
	if (!xs.length) return 0;
	return xs.reduce((a, b) => a + b, 0) / xs.length;
}
function classifyPattern(p) {
	const scores = {
		moon: 0,
		mountain: 0,
		plum: 0,
		crane: 0,
		bamboo: 0,
		cloud: 0,
		lotus: 0,
		fish: 0,
		rain: 0,
		pavilion: 0,
		swallow: 0,
		snow: 0
	};
	if (p.twoCenter > .28 && p.circularity > .35) {
		scores.swallow += 2.2 + p.twoCenter;
		scores.fish += 1.6 + p.twoCenter * .6;
	}
	if (p.verticalBias > .62 && p.circularity < .45) scores.bamboo += 2.4 + p.verticalBias;
	if (p.avgRadius > .48 && p.avgSpeed < 1.4 && p.circularity > .45) scores.mountain += 2.3 + p.avgRadius;
	if (p.avgRadius < .32 && p.avgSpeed > 1.2) scores.plum += 2.1 + (1.2 - p.avgRadius);
	if (p.avgSpeed < .95 && p.smoothness > .45 && p.avgRadius > .28 && p.avgRadius < .5) scores.moon += 2.2 + p.smoothness;
	if (p.duration > 6 && p.smoothness > .4 && p.circularity > .4) scores.crane += 1.9 + Math.min(1, p.duration / 12);
	if (p.smoothness < .38 && p.avgSpeed > .9) scores.cloud += 2 + (1 - p.smoothness);
	if (p.circularity > .5 && p.avgSpeed > .7 && p.avgSpeed < 1.6 && p.foam > .3) scores.lotus += 1.8 + p.circularity;
	if (p.deceleration > .35 && p.avgSpeed > .8) scores.rain += 2.1 + p.deceleration;
	if (p.smoothness > .55 && p.avgSpeed < .85 && p.duration > 5) scores.pavilion += 2 + p.smoothness;
	if (p.avgSpeed > 1.8 && p.foam > .45) scores.snow += 2.4 + Math.min(1, p.avgSpeed / 3);
	if (p.foam > .55 && p.circularity > .4) {
		scores.snow += .8;
		scores.lotus += .5;
	}
	const jitter = Math.sin(p.duration * 12.9898 + p.avgRadius * 78.233) * .25;
	scores.moon += jitter;
	scores.mountain -= jitter * .4;
	let best = "snow";
	let bestScore = -Infinity;
	for (const id of Object.keys(PATTERNS)) if (scores[id] > bestScore) {
		bestScore = scores[id];
		best = id;
	}
	if (bestScore < 1.1) {
		if (p.foam > .5) return "snow";
		if (p.avgRadius > .42) return "mountain";
		return "moon";
	}
	return best;
}
async function composeShareCard(bowlDataUrl, result, paperUrl) {
	const W = 1080;
	const H = 1620;
	const canvas = document.createElement("canvas");
	canvas.width = W;
	canvas.height = H;
	const ctx = canvas.getContext("2d");
	if (!ctx) return bowlDataUrl;
	const paper = await loadImg(paperUrl);
	ctx.drawImage(paper, 0, 0, W, H);
	ctx.fillStyle = "rgba(20,17,14,0.08)";
	ctx.fillRect(0, 0, W, H);
	ctx.fillStyle = "#14110e";
	ctx.font = "500 36px \"Songti SC\", \"STSong\", \"WenQuanYi Zen Hei\", serif";
	ctx.textAlign = "center";
	ctx.fillText("点  茶  ·  茶  百  戏", W / 2, 150);
	const bowl = await loadImg(bowlDataUrl);
	const size = 760;
	const bx = 160;
	const by = 220;
	ctx.save();
	ctx.beginPath();
	ctx.arc(W / 2, 600, size / 2, 0, Math.PI * 2);
	ctx.clip();
	ctx.drawImage(bowl, bx, by, size, size);
	ctx.restore();
	ctx.strokeStyle = "rgba(20,17,14,0.18)";
	ctx.lineWidth = 2;
	ctx.beginPath();
	ctx.arc(W / 2, 600, 386, 0, Math.PI * 2);
	ctx.stroke();
	ctx.fillStyle = "#14110e";
	ctx.font = "600 84px \"Songti SC\", \"STSong\", \"WenQuanYi Zen Hei\", serif";
	ctx.fillText(result.title, W / 2, 1120);
	ctx.globalAlpha = .72;
	ctx.font = "400 36px \"Songti SC\", \"STSong\", \"WenQuanYi Zen Hei\", serif";
	ctx.fillText(result.verses[0], W / 2, 1200);
	ctx.fillText(result.verses[1], W / 2, 1256);
	ctx.globalAlpha = 1;
	drawSeal(ctx, 860, 1320, result.quality);
	ctx.fillStyle = "rgba(20,17,14,0.45)";
	ctx.font = "400 26px \"Songti SC\", \"STSong\", \"WenQuanYi Zen Hei\", serif";
	ctx.fillText(QUALITY[result.quality].label, W / 2, 1500);
	return canvas.toDataURL("image/jpeg", .92);
}
function drawSeal(ctx, x, y, _q) {
	ctx.save();
	ctx.translate(x, y);
	ctx.rotate(-8 * Math.PI / 180);
	ctx.strokeStyle = "#8b3226";
	ctx.fillStyle = "rgba(139,50,38,0.08)";
	ctx.lineWidth = 4;
	ctx.strokeRect(-52, -52, 104, 104);
	ctx.strokeRect(-46, -46, 92, 92);
	ctx.fillStyle = "#8b3226";
	ctx.font = "600 36px \"Songti SC\", \"STSong\", \"WenQuanYi Zen Hei\", serif";
	ctx.textAlign = "center";
	ctx.textBaseline = "middle";
	ctx.fillText("点", 0, -16);
	ctx.fillText("茶", 0, 22);
	ctx.restore();
}
function loadImg(src) {
	return new Promise((resolve, reject) => {
		const img = new Image();
		img.crossOrigin = "anonymous";
		img.onload = () => resolve(img);
		img.onerror = () => reject(/* @__PURE__ */ new Error("img"));
		img.src = src;
	});
}
function downloadDataUrl(dataUrl, name) {
	const a = document.createElement("a");
	a.href = dataUrl;
	a.download = name;
	a.rel = "noopener";
	document.body.appendChild(a);
	a.click();
	a.remove();
}
function GalleryScreen({ items, onBack, onOpen }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex min-h-dvh flex-col px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-[max(2.5rem,env(safe-area-inset-top))]",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
			className: "mb-6 flex items-center justify-between",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "text",
					size: "sm",
					onClick: onBack,
					children: "返回"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-display text-base tracking-[0.4em] text-paper",
					children: "茶谱"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-14" })
			]
		}), items.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-1 flex-col items-center justify-center text-center",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "font-display text-sm tracking-widest text-muted",
				children: "尚未留存一盏"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-3 max-w-[14rem] text-xs leading-6 text-muted/80",
				children: "点成之后，收藏茶图，便会记在这里"
			})]
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "grid grid-cols-2 gap-4 sm:grid-cols-3",
			children: items.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				onClick: () => onOpen(item),
				className: "group flex w-full flex-col items-center gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "aspect-square w-full overflow-hidden rounded-full border border-border bg-ink-soft",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						src: item.thumb,
						alt: item.title,
						className: "size-full object-cover transition-transform duration-300 group-active:scale-[0.98]"
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "font-display text-sm tracking-widest text-paper-dim",
					children: item.title
				})]
			}) }, item.id))
		})]
	});
}
function IntroScreen({ onStart, onGallery, onLore }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "relative flex min-h-dvh flex-col items-center justify-between px-6 pb-[max(2rem,env(safe-area-inset-bottom))] pt-[max(3.5rem,env(safe-area-inset-top))]",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "stagger-in flex flex-1 flex-col items-center justify-center text-center",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mb-5 font-display text-xs tracking-[0.55em] text-paper-dim",
					children: "宋 · 点茶"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-display text-3xl font-medium tracking-[0.42em] text-paper",
					children: "点茶"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-4 font-display text-sm tracking-[0.72em] text-paper-dim",
					children: "茶百戏"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "mt-10 h-px w-10 bg-border-strong" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-10 max-w-[16rem] font-display text-sm leading-loose tracking-widest text-paper-dim",
					children: [
						"宋人点茶，以筅击拂",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
						"沫饽生花，碗中作画"
					]
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "stagger-in flex w-full max-w-xs flex-col items-center gap-4 pb-4",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				size: "lg",
				className: "w-full",
				onClick: onStart,
				children: "入席"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex w-full items-center justify-between px-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "text",
					size: "sm",
					className: "text-paper-dim",
					onClick: onLore,
					children: "茶事"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "text",
					size: "sm",
					className: "text-paper-dim",
					onClick: onGallery,
					children: "茶谱"
				})]
			})]
		})]
	});
}
function LoreScreen({ onBack }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex min-h-dvh flex-col px-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-[max(2.5rem,env(safe-area-inset-top))]",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
			className: "mb-8 flex items-center justify-between",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "text",
					size: "sm",
					onClick: onBack,
					children: "返回"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-display text-base tracking-[0.4em] text-paper",
					children: "茶事"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-14" })
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
			className: "mx-auto max-w-sm flex-1 font-display text-sm leading-8 tracking-wider text-paper-dim",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "点茶兴于晚唐，盛于两宋。" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-5",
					children: "将茶研为细末，注汤击拂。沫饽如雪，乳花如云。善点者可于茶面作画，谓之茶百戏，又称分茶、水丹青。"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-5",
					children: "建盏尚黑，以衬雪乳。兔毫、油滴，皆为点茶而生。"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-5",
					children: "以指作筅。顺时针击拂，待沫饽生起，松手观花。手法不同，碗中之画亦不同。"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-10 text-center text-xs tracking-[0.35em] text-muted",
					children: "此器可作静态页挂载分享"
				})
			]
		})]
	});
}
function RevealOverlay({ result, saving, saved, onAgain, onSave, onGallery }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "pointer-events-none absolute inset-x-0 bottom-0 z-10 flex flex-col items-center bg-linear-to-t from-ink via-ink/80 to-transparent px-6 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-16",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "stagger-in pointer-events-auto flex w-full max-w-sm flex-col items-center text-center",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "font-display text-[0.65rem] tracking-[0.42em] text-paper-dim",
					children: QUALITY[result.quality].label
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "mt-1 font-display text-xl font-medium tracking-[0.28em] text-paper",
					children: result.title
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-2 font-display text-xs leading-7 tracking-widest text-paper-dim",
					children: [
						result.verses[0],
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
						result.verses[1]
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "seal-mark mt-3 grid size-10 place-items-center border border-cinnabar text-cinnabar",
					"aria-hidden": true,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "font-display text-[0.6rem] leading-3 tracking-widest",
						children: [
							"点",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
							"茶"
						]
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-4 flex w-full gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "ghost",
						className: "flex-1",
						onClick: onAgain,
						children: "再点一盏"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						className: "flex-1",
						onClick: onSave,
						disabled: saving,
						children: saved ? "已收藏" : saving ? "生成中" : "收藏茶图"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "text",
					size: "sm",
					className: "mt-1",
					onClick: onGallery,
					children: "茶谱"
				})
			]
		})
	});
}
function asset(path) {
	return `/${path.replace(/^\//, "")}`;
}
function TeaBowl({ sim, phase, onWhisk, onDown, onUp, whisking, compact }) {
	const wrapRef = (0, import_react.useRef)(null);
	const canvasRef = (0, import_react.useRef)(null);
	const bowlRef = (0, import_react.useRef)(null);
	const pointer = (0, import_react.useRef)(null);
	const last = (0, import_react.useRef)(0);
	const raf = (0, import_react.useRef)(0);
	const callbacks = (0, import_react.useRef)({
		onWhisk,
		onDown,
		onUp,
		phase,
		whisking
	});
	callbacks.current = {
		onWhisk,
		onDown,
		onUp,
		phase,
		whisking
	};
	(0, import_react.useEffect)(() => {
		const img = new Image();
		img.crossOrigin = "anonymous";
		img.src = asset("tea/bowl.png");
		img.onload = () => {
			bowlRef.current = img;
		};
	}, []);
	(0, import_react.useEffect)(() => {
		const canvas = canvasRef.current;
		const wrap = wrapRef.current;
		if (!canvas || !wrap) return;
		const ctx = canvas.getContext("2d");
		if (!ctx) return;
		const loop = (now) => {
			const prev = last.current || now;
			const dt = Math.min(.05, (now - prev) / 1e3);
			last.current = now;
			const dpr = Math.min(2, window.devicePixelRatio || 1);
			const rect = wrap.getBoundingClientRect();
			const w = Math.max(1, Math.floor(rect.width * dpr));
			const h = Math.max(1, Math.floor(rect.height * dpr));
			if (canvas.width !== w || canvas.height !== h) {
				canvas.width = w;
				canvas.height = h;
			}
			const pouring = callbacks.current.phase === "pour";
			sim.step(dt, callbacks.current.whisking, pouring);
			drawFrame(ctx, w, h, sim, bowlRef.current, pointer.current, callbacks.current.phase);
			raf.current = requestAnimationFrame(loop);
		};
		raf.current = requestAnimationFrame(loop);
		return () => cancelAnimationFrame(raf.current);
	}, [sim]);
	const toNorm = (clientX, clientY) => {
		const wrap = wrapRef.current;
		if (!wrap) return {
			x: 0,
			y: 0
		};
		const r = wrap.getBoundingClientRect();
		const cx = r.left + r.width / 2;
		const cy = r.top + r.height / 2 + r.height * .013;
		const rad = Math.min(r.width, r.height) * .4;
		return {
			x: (clientX - cx) / rad,
			y: (clientY - cy) / rad
		};
	};
	const down = (e) => {
		if (callbacks.current.phase !== "whisk" && callbacks.current.phase !== "settle") return;
		e.target.setPointerCapture(e.pointerId);
		const n = toNorm(e.clientX, e.clientY);
		pointer.current = {
			id: e.pointerId,
			x: n.x,
			y: n.y,
			px: n.x,
			py: n.y,
			t: performance.now() / 1e3
		};
		callbacks.current.onDown();
	};
	const move = (e) => {
		const p = pointer.current;
		if (!p || p.id !== e.pointerId) return;
		const n = toNorm(e.clientX, e.clientY);
		const t = performance.now() / 1e3;
		const dt = Math.max(.008, t - p.t);
		callbacks.current.onWhisk(n.x, n.y, p.x, p.y, dt);
		pointer.current = {
			id: p.id,
			x: n.x,
			y: n.y,
			px: p.x,
			py: p.y,
			t
		};
	};
	const up = (e) => {
		if (!pointer.current || pointer.current.id !== e.pointerId) return;
		pointer.current = null;
		callbacks.current.onUp();
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		ref: wrapRef,
		className: compact ? "relative mx-auto aspect-square w-[min(64vw,340px)] touch-none select-none" : "relative mx-auto aspect-square w-[min(86vw,520px)] touch-none select-none",
		onPointerDown: down,
		onPointerMove: move,
		onPointerUp: up,
		onPointerCancel: up,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("canvas", {
			ref: canvasRef,
			className: "absolute inset-0 size-full"
		})
	});
}
function drawFrame(ctx, w, h, sim, bowl, pointer, phase) {
	ctx.clearRect(0, 0, w, h);
	const cx = w / 2;
	const cy = h / 2;
	const outer = Math.min(w, h) * .48;
	const inner = outer * .84;
	const teaCy = cy + outer * .028;
	if (bowl) {
		const bw = outer * 2.08;
		ctx.drawImage(bowl, cx - bw / 2, cy - bw / 2, bw, bw);
	} else {
		ctx.fillStyle = "#1a1410";
		ctx.beginPath();
		ctx.arc(cx, cy, outer, 0, Math.PI * 2);
		ctx.fill();
	}
	const tea = sim.renderTea();
	ctx.save();
	ctx.beginPath();
	ctx.arc(cx, teaCy, inner, 0, Math.PI * 2);
	ctx.clip();
	ctx.drawImage(tea, cx - inner, teaCy - inner, inner * 2, inner * 2);
	if (phase === "pour") drawPour(ctx, cx, teaCy, inner, sim.pourT);
	for (const s of sim.steam) {
		ctx.fillStyle = `rgba(236,228,214,${.14 * (1 - s.life / s.max)})`;
		ctx.beginPath();
		ctx.ellipse(cx + s.x * inner, teaCy - inner * .15 + s.y * inner, inner * .08 * (1 + s.life), inner * .04, 0, 0, Math.PI * 2);
		ctx.fill();
	}
	ctx.restore();
	const shade = ctx.createRadialGradient(cx, teaCy, inner * .86, cx, teaCy, inner * 1.02);
	shade.addColorStop(0, "rgba(0,0,0,0)");
	shade.addColorStop(1, "rgba(8,6,4,0.45)");
	ctx.fillStyle = shade;
	ctx.beginPath();
	ctx.arc(cx, teaCy, inner + 2, 0, Math.PI * 2);
	ctx.fill();
	ctx.strokeStyle = "rgba(10,8,6,0.4)";
	ctx.lineWidth = Math.max(2, outer * .01);
	ctx.beginPath();
	ctx.arc(cx, teaCy, inner + 1, 0, Math.PI * 2);
	ctx.stroke();
	if (pointer && (phase === "whisk" || phase === "settle")) drawWhisk(ctx, cx + pointer.x * inner, teaCy + pointer.y * inner, inner * .11);
}
function drawPour(ctx, cx, cy, inner, t) {
	if (t > 1.7) return;
	const x = cx + inner * .08;
	ctx.strokeStyle = "rgba(186,198,204,0.55)";
	ctx.lineWidth = inner * .045;
	ctx.lineCap = "round";
	ctx.beginPath();
	ctx.moveTo(x, cy - inner * 1.15);
	ctx.lineTo(x, cy - inner * (.15 - Math.min(.2, t * .1)));
	ctx.stroke();
	ctx.fillStyle = "rgba(210,220,224,0.25)";
	ctx.beginPath();
	ctx.ellipse(x, cy - inner * .05, inner * .12, inner * .04, 0, 0, Math.PI * 2);
	ctx.fill();
}
function drawWhisk(ctx, x, y, r) {
	ctx.save();
	ctx.translate(x, y);
	ctx.strokeStyle = "rgba(196,168,112,0.7)";
	ctx.lineWidth = 1.2;
	for (let i = 0; i < 12; i++) {
		const a = i / 12 * Math.PI * 2;
		ctx.beginPath();
		ctx.moveTo(Math.cos(a) * r * .15, Math.sin(a) * r * .15);
		ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
		ctx.stroke();
	}
	ctx.fillStyle = "rgba(160,130,78,0.85)";
	ctx.beginPath();
	ctx.arc(0, 0, r * .16, 0, Math.PI * 2);
	ctx.fill();
	ctx.restore();
}
function TeaApp() {
	const sim = (0, import_react.useMemo)(() => {
		if (typeof document === "undefined") return null;
		return new FoamSim();
	}, []);
	const [phase, setPhase] = (0, import_react.useState)("intro");
	const [whisking, setWhisking] = (0, import_react.useState)(false);
	const [foamUi, setFoamUi] = (0, import_react.useState)(0);
	const [hint, setHint] = (0, import_react.useState)("以指为筅，顺时针击拂");
	const [result, setResult] = (0, import_react.useState)(null);
	const [gallery, setGallery] = (0, import_react.useState)([]);
	const [saving, setSaving] = (0, import_react.useState)(false);
	const [saved, setSaved] = (0, import_react.useState)(false);
	const [muted, setMuted] = (0, import_react.useState)(false);
	const [ready, setReady] = (0, import_react.useState)(false);
	const samples = (0, import_react.useRef)([]);
	const settleTimer = (0, import_react.useRef)(null);
	const pourTimer = (0, import_react.useRef)(null);
	const foamPoll = (0, import_react.useRef)(null);
	const returnTo = (0, import_react.useRef)("intro");
	const snapshotRef = (0, import_react.useRef)("");
	(0, import_react.useEffect)(() => {
		setReady(true);
		setGallery(loadGallery());
		const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
		sim.reduced = reduce.matches;
	}, [sim]);
	const clearSettle = () => {
		if (settleTimer.current) {
			window.clearTimeout(settleTimer.current);
			settleTimer.current = null;
		}
	};
	const beginPour = (0, import_react.useCallback)(() => {
		teaAudio.unlock();
		teaAudio.pour();
		sim.reset();
		samples.current = [];
		setResult(null);
		setSaved(false);
		setFoamUi(0);
		setHint("以指为筅，顺时针击拂");
		setPhase("pour");
		if (pourTimer.current) window.clearTimeout(pourTimer.current);
		pourTimer.current = window.setTimeout(() => {
			setPhase("whisk");
		}, 2e3);
	}, [sim]);
	const revealNow = (0, import_react.useCallback)(() => {
		clearSettle();
		const foam = Math.max(sim.foamAmount, sim.foamPeak);
		if (foam < .14 && samples.current.length < 8) {
			setHint("再击拂片刻，待沫饽生起");
			return;
		}
		const patternId = classifyPattern(analyzeWhisk(samples.current, foam));
		sim.setPattern(patternId);
		const quality = qualityFromFoam(foam);
		const def = PATTERNS[patternId];
		const next = {
			id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
			patternId,
			title: def.title,
			verses: def.verses,
			quality,
			qualityLabel: QUALITY[quality].label,
			createdAt: Date.now(),
			thumb: ""
		};
		setResult(next);
		setPhase("reveal");
		teaAudio.setWhisk(0);
		teaAudio.chime();
		try {
			navigator.vibrate?.(18);
		} catch {}
		window.setTimeout(() => {
			const tea = sim.renderTea();
			next.thumb = tea.toDataURL("image/jpeg", .7);
			snapshotRef.current = tea.toDataURL("image/png");
			setResult({ ...next });
		}, sim.reduced ? 80 : 1600);
	}, [sim]);
	const onDown = (0, import_react.useCallback)(() => {
		if (phase !== "whisk" && phase !== "settle") return;
		clearSettle();
		setWhisking(true);
		setPhase("whisk");
	}, [phase]);
	const onWhisk = (0, import_react.useCallback)((x, y, px, py, dt) => {
		if (Math.hypot(x, y) > 1.15) return;
		sim.whisk(x, y, px, py, dt);
		const t = performance.now() / 1e3;
		samples.current.push({
			x,
			y,
			t
		});
		if (samples.current.length > 800) samples.current.splice(0, 200);
		const speed = Math.hypot(x - px, y - py) / Math.max(dt, .008);
		teaAudio.setWhisk(speed);
		if (speed > 2.2 && Math.random() < .08) teaAudio.pop();
	}, [sim]);
	const onUp = (0, import_react.useCallback)(() => {
		setWhisking(false);
		teaAudio.setWhisk(0);
		if (sim.foamAmount >= .2 || samples.current.length > 30) {
			setPhase("settle");
			setHint("松手，观花");
			clearSettle();
			settleTimer.current = window.setTimeout(() => {
				revealNow();
			}, 1100);
		} else setHint("再击拂片刻，待沫饽生起");
	}, [revealNow, sim]);
	(0, import_react.useEffect)(() => {
		if (phase !== "whisk" && phase !== "settle" && phase !== "pour") {
			if (foamPoll.current) window.clearInterval(foamPoll.current);
			return;
		}
		foamPoll.current = window.setInterval(() => {
			const a = sim.foamAmount;
			setFoamUi(a);
			if (phase === "whisk") {
				if (a > .45) setHint("乳花将成，可松手观花");
				else if (a > .22) setHint("沫饽已起，再凝神片刻");
			}
		}, 180);
		return () => {
			if (foamPoll.current) window.clearInterval(foamPoll.current);
		};
	}, [phase, sim]);
	(0, import_react.useEffect)(() => {
		if (phase !== "reveal") return;
		const start = performance.now();
		let raf = 0;
		const tick = () => {
			const t = Math.min(1, (performance.now() - start) / (sim.reduced ? 200 : 2e3));
			sim.reveal = t;
			if (t < 1) raf = requestAnimationFrame(tick);
		};
		raf = requestAnimationFrame(tick);
		return () => cancelAnimationFrame(raf);
	}, [phase, sim]);
	const onSave = async () => {
		if (!result || saving) return;
		setSaving(true);
		try {
			const card = await composeShareCard(snapshotRef.current || result.thumb, result, asset("tea/paper.jpg"));
			saveTea({
				...result,
				thumb: snapshotRef.current || result.thumb
			});
			setGallery(loadGallery());
			setSaved(true);
			downloadDataUrl(card, `${result.title}.jpg`);
			if (navigator.share) {
				const blob = await (await fetch(card)).blob();
				const file = new File([blob], `${result.title}.jpg`, { type: "image/jpeg" });
				if (navigator.canShare?.({ files: [file] })) await navigator.share({
					files: [file],
					title: result.title,
					text: result.verses.join("\n")
				});
			}
		} catch {
			setSaved(true);
		} finally {
			setSaving(false);
		}
	};
	const toggleMute = () => {
		teaAudio.unlock();
		const next = !muted;
		setMuted(next);
		teaAudio.setMuted(next);
	};
	if (!ready) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "min-h-dvh bg-ink" });
	const showBowl = phase === "pour" || phase === "whisk" || phase === "settle" || phase === "reveal";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "relative min-h-dvh overflow-hidden bg-ink text-paper",
		children: [
			phase !== "gallery" && phase !== "lore" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "pointer-events-none absolute inset-0",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						src: asset("tea/room.jpg"),
						alt: "",
						className: "size-full object-cover object-[center_20%]"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute inset-0 bg-ink/45" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute inset-x-0 bottom-0 h-2/5 bg-linear-to-t from-ink to-transparent" })
				]
			}),
			phase === "intro" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(IntroScreen, {
				onStart: beginPour,
				onGallery: () => {
					returnTo.current = "intro";
					setPhase("gallery");
				},
				onLore: () => {
					returnTo.current = "intro";
					setPhase("lore");
				}
			}),
			phase === "gallery" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GalleryScreen, {
				items: gallery,
				onBack: () => setPhase(returnTo.current),
				onOpen: (item) => {
					setResult(item);
					snapshotRef.current = item.thumb;
					setSaved(true);
					sim.reset();
					sim.setPattern(item.patternId);
					sim.reveal = 1;
					sim.fill = 1;
					sim.pourT = 2;
					sim.step(.016, false, false);
					setPhase("reveal");
				}
			}),
			phase === "lore" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoreScreen, { onBack: () => setPhase(returnTo.current) }),
			showBowl && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "relative flex min-h-dvh flex-col items-center",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
						className: "z-10 flex w-full items-center justify-between px-4 pt-[max(1rem,env(safe-area-inset-top))]",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								variant: "text",
								size: "icon",
								className: "text-paper",
								"aria-label": muted ? "打开声音" : "关闭声音",
								onClick: toggleMute,
								children: muted ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(VolumeX, { className: "size-5" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Volume2, { className: "size-5" })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-display text-xs tracking-[0.5em] text-paper-dim",
								children: "点茶"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								variant: "text",
								size: "sm",
								className: "text-paper-dim",
								onClick: () => {
									returnTo.current = phase;
									setPhase("gallery");
								},
								children: "茶谱"
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: phase === "reveal" ? "flex flex-1 flex-col items-center justify-start pt-2" : "flex flex-1 flex-col items-center justify-center pb-28 pt-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TeaBowl, {
								sim,
								phase,
								whisking,
								compact: phase === "reveal",
								onWhisk,
								onDown,
								onUp
							}),
							phase !== "reveal" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-6 min-h-6 font-display text-xs tracking-[0.32em] text-paper-dim",
								children: phase === "pour" ? "候汤 · 注水" : hint
							}),
							(phase === "whisk" || phase === "settle") && foamUi > .18 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								variant: "ghost",
								size: "sm",
								className: "mt-4",
								onClick: revealNow,
								children: "观花"
							})
						]
					}),
					phase === "reveal" && result && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RevealOverlay, {
						result,
						saving,
						saved,
						onAgain: beginPour,
						onSave,
						onGallery: () => {
							returnTo.current = "reveal";
							setPhase("gallery");
						}
					})
				]
			})
		]
	});
}
function Home() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TeaApp, {});
}
//#endregion
export { Home as component };
