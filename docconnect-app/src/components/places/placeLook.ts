import { Baby, Bone, Brain, Building2, Ear, Eye, Heart, HeartPulse, Hospital, Microscope, Pill, type LucideIcon } from 'lucide-react';
import type { Focus, Place } from '../../lib/places';

export const FINDER_TABS = ['hospitals', 'doctors', 'pharmacies'] as const;
export type FinderTab = (typeof FINDER_TABS)[number];

const FOCUS_ICON: Partial<Record<Focus, LucideIcon>> = { eye: Eye, heart: Heart, child: Baby, women: Baby, bone: Bone, mind: Brain, nerve: Brain, ent: Ear };
const KIND_ICON: Partial<Record<Place['kind'], LucideIcon>> = { pharmacy: Pill, diagnostic: Microscope, clinic: Building2, centre: HeartPulse };
export const placeIcon = (x: Place): LucideIcon => FOCUS_ICON[x.focus[0]] ?? KIND_ICON[x.kind] ?? Hospital;
export const placeName = (x: Place, lang: 'en' | 'bn') => (lang === 'bn' && x.nameBn ? x.nameBn : x.name);
