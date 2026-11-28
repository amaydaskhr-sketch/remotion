import React from 'react';
import {Composition} from 'remotion';
import {OneWordThreeJobs, ONE_WORD_DURATION} from './OneWordThreeJobs';
import {NounOrVerb, NOUN_VERB_DURATION} from './NounOrVerb';
import {EightParts, EIGHT_DURATION} from './EightParts';

const common = {fps: 30, width: 1080, height: 1920} as const;

export const Root: React.FC = () => (
	<>
		<Composition id="OneWordThreeJobs" component={OneWordThreeJobs} durationInFrames={ONE_WORD_DURATION} {...common} />
		<Composition id="NounOrVerb" component={NounOrVerb} durationInFrames={NOUN_VERB_DURATION} {...common} />
		<Composition id="EightParts" component={EightParts} durationInFrames={EIGHT_DURATION} {...common} />
	</>
);
