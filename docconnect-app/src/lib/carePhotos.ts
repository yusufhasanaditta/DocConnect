import { IMG } from '../data/spotlightData';

const PHOTOS: Record<string, string> = {
  exterior: IMG.hospitalExterior, lobby: IMG.hospitalLobby, surgery: IMG.surgery, clinician: IMG.clinician, ambulance: IMG.ambulance,
  ward: IMG.ward, lab: IMG.lab, camp: IMG.camp, child: IMG.stethoscope,
};
/** The same photo, cropped to the size it is shown at. */
export const carePhoto = (key: string, w: number, h: number) =>
  PHOTOS[key]?.replace(/w=\d+&h=\d+/, `w=${w}&h=${h}`) ?? '';
