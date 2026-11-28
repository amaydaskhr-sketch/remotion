import React from 'react';
import {AbsoluteFill, Series, useCurrentFrame} from 'remotion';
import {Music, Sfx, Background, Badge, FONT, Hook, Outro, POS, PosKey, ProgressBar} from './theme';

const SENTENCE: {w: string; pos: PosKey | null}[] = [
	{w: 'Wow!', pos: 'interjection'},
	{w: 'She', pos: 'pronoun'},
	{w: 'quickly', pos: 'adverb'},
	{w: 'ran', pos: 'verb'},
	{w: 'and', pos: 'conjunction'},
	{w: 'jumped', pos: 'verb'},
	{w: 'over', pos: 'preposition'},
	{w: 'the', pos: null},
	{w: 'big', pos: 'adjective'},
	{w: 'fence.', pos: 'noun'},
];
const ORDER: PosKey[] = ['interjection', 'pronoun', 'adverb', 'verb', 'conjunction', 'preposition', 'adjective', 'noun'];
const STEP = 60;
const HOOK = 60;
const OUTRO = 100;
export const EIGHT_DURATION = HOOK + ORDER.length * STEP + OUTRO;

const Step: React.FC<{active: PosKey; done: PosKey[]}> = ({active, done}) => {
	const f = useCurrentFrame();
	return (
		<AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', padding: 70, gap: 90}}>
			<Sfx name="whoosh" />
			<Badge pos={active} />
			<div style={{display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '0 30px', maxWidth: 940}}>
				{SENTENCE.map((t, i) => {
					const on = t.pos === active;
					const colored = t.pos && (on || done.includes(t.pos));
					return (
						<span
							key={i}
							style={{
								fontFamily: FONT,
								fontWeight: 900,
								fontSize: 104,
								lineHeight: 1.3,
								color: colored ? POS[t.pos!].color : '#ffffff55',
								display: 'inline-block',
								transform: on ? `scale(${1 + 0.05 * Math.min(1, f / 8)})` : 'scale(1)',
								textShadow: on ? `0 0 40px ${POS[t.pos!].color}` : 'none',
							}}
						>
							{t.w}
						</span>
					);
				})}
			</div>
			<div style={{fontFamily: FONT, fontWeight: 800, fontSize: 52, color: '#ffffffaa'}}>
				{done.length + 1} / 8
			</div>
		</AbsoluteFill>
	);
};

export const EightParts: React.FC = () => (
	<AbsoluteFill>
		<Background />
		<Music />
		<Series>
			<Series.Sequence durationInFrames={HOOK}>
				<Hook lines={['8 parts', 'of speech.', '30 seconds.']} accent="#2EE6A6" />
			</Series.Sequence>
			{ORDER.map((p, i) => (
				<Series.Sequence key={p} durationInFrames={STEP}>
					<Step active={p} done={ORDER.slice(0, i)} />
				</Series.Sequence>
			))}
			<Series.Sequence durationInFrames={OUTRO}>
				<Outro title="Save this cheat sheet 📌" sub="Which one did you miss?" />
			</Series.Sequence>
		</Series>
		<ProgressBar />
	</AbsoluteFill>
);
