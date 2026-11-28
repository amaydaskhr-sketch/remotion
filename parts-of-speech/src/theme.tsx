import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';

export const POS = {
	noun: {label: 'NOUN', color: '#4F8CFF'},
	verb: {label: 'VERB', color: '#FF4D6D'},
	adjective: {label: 'ADJECTIVE', color: '#FFB020'},
	adverb: {label: 'ADVERB', color: '#A06BFF'},
	pronoun: {label: 'PRONOUN', color: '#2EE6A6'},
	preposition: {label: 'PREPOSITION', color: '#FF7A3D'},
	conjunction: {label: 'CONJUNCTION', color: '#19D3F3'},
	interjection: {label: 'INTERJECTION', color: '#FF5CC8'},
} as const;
export type PosKey = keyof typeof POS;

export const Sfx: React.FC<{name: string; at?: number; volume?: number}> = ({name, at = 0, volume = 0.8}) => (
	<Sequence from={at} layout="none">
		<Audio src={staticFile(`${name}.wav`)} volume={volume} />
	</Sequence>
);
export const Music: React.FC = () => <Audio src={staticFile('bg.wav')} volume={0.2} loop />;

export const FONT = 'Inter, "Helvetica Neue", Arial, sans-serif';

export const Background: React.FC = () => {
	const f = useCurrentFrame();
	const a = interpolate(f, [0, 900], [0, 360]);
	return (
		<AbsoluteFill
			style={{
				background: `linear-gradient(${160 + a / 6}deg, #0B0B1E 0%, #1A1040 55%, #0B0B1E 100%)`,
			}}
		/>
	);
};

// Pop-in wrapper using a spring
export const Pop: React.FC<{children: React.ReactNode; delay?: number; style?: React.CSSProperties}> = ({
	children,
	delay = 0,
	style,
}) => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const s = spring({frame: f - delay, fps, config: {damping: 11, stiffness: 160}});
	return (
		<div style={{transform: `scale(${s})`, opacity: Math.min(1, s * 2), ...style}}>{children}</div>
	);
};

export const Badge: React.FC<{pos: PosKey; delay?: number; size?: number}> = ({pos, delay = 0, size = 64}) => (
	<Pop delay={delay}>
		<Sfx name="ding" at={delay} />
		<div
			style={{
				fontFamily: FONT,
				fontWeight: 900,
				fontSize: size,
				letterSpacing: 4,
				color: '#0B0B1E',
				background: POS[pos].color,
				padding: '16px 44px',
				borderRadius: 999,
				boxShadow: `0 0 60px ${POS[pos].color}88`,
			}}
		>
			{POS[pos].label}
		</div>
	</Pop>
);

// Title shown in the hook (first ~2s) and a safe-zone footer
export const Hook: React.FC<{lines: string[]; accent: string}> = ({lines, accent}) => (
	<AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', padding: 80}}>
		{lines.map((_, i) => <Sfx key={`s${i}`} name="pop" at={i * 6} />)}
		{lines.map((l, i) => (
			<Pop key={i} delay={i * 6}>
				<div
					style={{
						fontFamily: FONT,
						fontWeight: 900,
						fontSize: 120,
						lineHeight: 1.1,
						textAlign: 'center',
						color: i === lines.length - 1 ? accent : 'white',
						textTransform: 'uppercase',
					}}
				>
					{l}
				</div>
			</Pop>
		))}
	</AbsoluteFill>
);

export const Outro: React.FC<{title: string; sub: string}> = ({title, sub}) => (
	<AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', gap: 30, padding: 80}}>
		<Sfx name="whoosh" />
		<Pop>
			<div style={{fontFamily: FONT, fontWeight: 900, fontSize: 110, color: 'white', textAlign: 'center'}}>{title}</div>
		</Pop>
		<Pop delay={10}>
			<div style={{fontFamily: FONT, fontWeight: 700, fontSize: 56, color: '#FFB020', textAlign: 'center'}}>{sub}</div>
		</Pop>
	</AbsoluteFill>
);

export const ProgressBar: React.FC = () => {
	const f = useCurrentFrame();
	const {durationInFrames} = useVideoConfig();
	return (
		<div style={{position: 'absolute', left: 0, bottom: 0, height: 14, width: `${(f / durationInFrames) * 100}%`, background: '#fff'}} />
	);
};
