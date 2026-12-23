import { hasWebgl } from '../lib/webgl';
import { useReducedMotion } from './useMediaQuery';

/** Whether to load 3D scenes at all on this device, for this person. */
export const useCan3d = () => !useReducedMotion() && hasWebgl();
