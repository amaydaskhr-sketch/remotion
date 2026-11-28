import React from 'react';
import {AbsoluteFill, Sequence, Series, interpolate, useCurrentFrame} from 'remotion';
import {Music, Sfx, Background, Badge, FONT, Hook, Outro, POS, Pop, PosKey, ProgressBar} from './theme';

type Job = {tokens: string[]; target: number; pos: PosKey};
const WORDS: {word: string; jobs: Job[]}[] = [
	{
		word: 'light',
		jobs: [
			{tokens: ['Turn', 'on', 'the', 'light.'], target: 3, pos: 'noun'},
			{tokens: ['A', 'light', 'jacket.'], target: 1, pos: 'adjective'},
			{tokens: ['Light', 'the', 'candle.'], target: 0, pos: 'verb'},
		],
	},
	{
		word: 'set',
		jobs: [
			{tokens: ['A', 'set', 'of', 'keys.'], target: 1, pos: 'noun'},
			{tokens: ['Set', 'the', 'table.'], target: 0, pos: 'verb'},
			{tokens: ['I', 'am', 'set', 'in', 'my', 'ways.'], target: 2, pos: 'adjective'},
		],
	},
	{
		word: 'round',
		jobs: [
			{tokens: ['Win', 'the', 'round.'], target: 2, pos: 'noun'},
			{tokens: ['A', 'round', 'table.'], target: 1, pos: 'adjective'},
			{tokens: ['Round', 'the', 'corner.'], target: 0, pos: 'verb'},
		],
	},
];
const JOB = 70;
const HOOK = 60;
const OUTRO = 90;
export const ONE_WORD_DURATION = HOOK + WORDS.length * 3 * JOB + OUTRO;

const JobView: React.FC<{word: string; job: Job; index: number}> = ({word, job, index}) => {
	const f = useCurrentFrame();
	const color = POS[job.pos].color;
	const reveal = f > 28;
	const glow = interpolate(f, [28, 40], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	return (
		<AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', padding: 70, gap: 80}}>
			<Sfx name="whoosh" />
			<div style={{fontFamily: FONT, fontWeight: 900, fontSize: 70, color: '#ffffff88', letterSpacing: 10}}>
				“{word.toUpperCase()}” · JOB {index + 1}/3
			</div>
			<div style={{display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '0 28px', maxWidth: 940}}>
				{job.tokens.map((t, i) => {
					const isT = i === job.target;
					return (
						<span
							key={i}
							style={{
								fontFamily: FONT,
								fontWeight: 900,
								fontSize: 130,
								lineHeight: 1.25,
								color: isT && reveal ? color : 'white',
								textShadow: isT && reveal ? `0 0 ${50 * glow}px ${color}` : 'none',
								textDecoration: isT && reveal ? 'underline' : 'none',
								textDecorationThickness: 10,
								textUnderlineOffset: 14,
							}}
						>
							{t}
						</span>
					);
				})}
			</div>
			<div style={{height: 130}}>{reveal && (
				<Sequence from={28} layout="none">
					<Badge pos={job.pos} />
				</Sequence>
			)}</div>
		</AbsoluteFill>
	);
};

export const OneWordThreeJobs: React.FC = () => (
	<AbsoluteFill>
		<Background />
		<Music />
		<Series>
			<Series.Sequence durationInFrames={HOOK}>
				<Hook lines={['One word.', '3 jobs.', 'Spot them.']} accent="#FFB020" />
			</Series.Sequence>
			{WORDS.flatMap((w, wi) =>
				w.jobs.map((job, ji) => (
					<Series.Sequence key={`${wi}-${ji}`} durationInFrames={JOB}>
						<JobView word={w.word} job={job} index={ji} />
					</Series.Sequence>
				)),
			)}
			<Series.Sequence durationInFrames={OUTRO}>
				<Outro title="Context decides." sub="Which word should I do next? 👇" />
			</Series.Sequence>
		</Series>
		<ProgressBar />
	</AbsoluteFill>
);
