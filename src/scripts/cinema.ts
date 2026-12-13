// Entry for the page's behaviour. The words and links work without it; this adds the 3D take,
// the film player and small helpers.
import { initPlayer } from './player';
import { initSmall } from './small';
import { startTake } from './take/main';

initPlayer();
initSmall();
void startTake();
