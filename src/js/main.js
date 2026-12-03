import '@fortawesome/fontawesome-free/css/all.min.css';
import '../styles/tokens.css';
import '../styles/base.css';
import '../styles/layout.css';
import '../styles/components.css';

import { initConfigurator } from './configurator.js';
import { initMotion } from './motion.js';
import { initNavigation } from './navigation.js';
import { initPortfolio } from './portfolio.js';
import { initProcessCinematic } from './processCinematic.js';
import { initSectionSnap } from './sectionSnap.js';
import { initStoryMorph } from './storyMorph.js';

initNavigation();
const { applyPreset } = initConfigurator();
initPortfolio({ onSelectPreset: applyPreset });
initMotion();
initStoryMorph();
initProcessCinematic();
initSectionSnap();
