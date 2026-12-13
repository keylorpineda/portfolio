// Entry for the page's behaviour. The words and links work without it; this adds the 3D scene,
// the film player and small helpers.
import { startLog } from './engine/log';
import { startEngine } from './engine/main';
import { initPlayer } from './player';
import { initSmall } from './small';

initPlayer();
initSmall();
startLog();
void startEngine();
