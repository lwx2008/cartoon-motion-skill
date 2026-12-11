import React from 'react';
import {Composition,registerRoot} from 'remotion';
import {CartoonFilm} from './CartoonFilm';
const Root=()=> <Composition id="Cartoon" component={CartoonFilm} width={1620} height={1080} fps={30} durationInFrames={30} calculateMetadata={({props})=>({durationInFrames:props.frames})}/>;
registerRoot(Root);
