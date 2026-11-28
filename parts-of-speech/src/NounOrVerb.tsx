import React from 'react';
import {AbsoluteFill, Sequence, Series, interpolate, useCurrentFrame} from 'remotion';
import {Music, Sfx, Background, Badge, FONT, Hook, Outro, POS, PosKey, ProgressBar} from './theme';

const QS: {tokens: string[]; target: number; pos: PosKey}[] = [
	{tokens: ['Drink', 'more', 'water.'], target: 2, pos: 'noun'},
	{tokens: ['Please', 'email', 'me.'], target: 1, pos: 'verb'},
	{tokens: ['Meet', 'at', 'the', 'park.'], target: 3, pos: 'noun'},
	{tokens: ['I', 'water', 'the', 'plants.'], target: 1, pos: 'verb'},
	{tokens: ['She', 'is', 'a', 'cook.'], target: 3, pos: 'noun'},
	{tokens: ['I', 'park', 'here', 'daily.'], target: 1, pos: 'verb'},
	{tokens: ['Check', 'your', 'email.'], target: 2, pos: 'noun'},
	{tokens: ['Let’s', 'cook', 'dinner.'], target: 1, pos: 'verb'},
];
const Q = 80;
const HOOK = 60;
const OUTRO = 100;
export const NOUN_VERB_DURATION = HOOK + QS.length * Q + OUTRO;
const REVEAL = 55;

const Question: React.FC<{q: (typeof QS)[number]; n: number}> = ({q, n}) => {
	const f = useCurrentFrame();
	const revealed = f >= REVEAL;
	const left = interpolate(f, [0, REVEAL], [1, 0], {extrapolateRight: 'clamp'});
	const color = POS[q.pos].color;
	return (
		<AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', padding: 70, gap: 70}}>
			<Sfx name="whoosh" />
			{[0, 18, 36].map((t) => <Sfx key={t} name="tick" at={t} volume={0.5} />)}
			<div style={{fontFamily: FONT, fontWeight: 900, fontSize: 64, color: '#ffffff88', letterSpacing: 8}}>
				QUESTION {n}/{QS.length}
			</div>
			<div style={{display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '0 28px', maxWidth: 940}}>
				{q.tokens.map((t, i) => {
					const isT = i === q.target;
					return (
						<span
							key={i}
							style={{
								fontFamily: FONT,
								fontWeight: 900,
								fontSize: 130,
								lineHeight: 1.25,
								color: isT ? (revealed ? color : '#FFE066') : 'white',
								textDecoration: isT ? 'underline' : 'none',
								textDecorationThickness: 10,
								textUnderlineOffset: 14,
							}}
						>
							{t}
						</span>
					);
				})}
			</div>
			<div style={{height: 130, width: 800}}>
				{!revealed ? (
					<div style={{height: 28, borderRadius: 14, background: '#ffffff22', marginTop: 50, overflow: 'hidden'}}>
						<div style={{height: '100%', width: `${left * 100}%`, background: '#FFE066'}} />
					</div>
				) : (
					<div style={{display: 'flex', justifyContent: 'center'}}>
						<Sequence from={REVEAL} layout="none">
							<Badge pos={q.pos} />
						</Sequence>
					</div>
				)}
			</div>
			<div style={{fontFamily: FONT, fontWeight: 800, fontSize: 56, color: '#ffffffaa'}}>
				{!revealed ? 'Noun or verb? 🤔' : q.pos === 'noun' ? '✅ A thing' : '✅ An action'}
			</div>
		</AbsoluteFill>
	);
};

export const NounOrVerb: React.FC = () => (
	<AbsoluteFill>
		<Background />
		<Music />
		<Series>
			<Series.Sequence durationInFrames={HOOK}>
				<Hook lines={['Noun or verb?', '3-sec', 'challenge']} accent="#FF4D6D" />
			</Series.Sequence>
			{QS.map((q, i) => (
				<Series.Sequence key={i} durationInFrames={Q}>
					<Question q={q} n={i + 1} />
				</Series.Sequence>
			))}
			<Series.Sequence durationInFrames={OUTRO}>
				<Outro title="Your score: __ / 8" sub="Comment it below 👇" />
			</Series.Sequence>
		</Series>
		<ProgressBar />
	</AbsoluteFill>
);
