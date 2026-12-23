import { lazy, useEffect, useState } from 'react';
import { ExternalLink, QrCode, RotateCcw } from 'lucide-react';
import { Link } from 'react-router-dom';
import { appUrl } from '../../lib/share';
import { drawBadge, type BadgeFace } from './badgeArt';
import SceneFrame from './SceneFrame';

const BadgeScene = lazy(() => import('./BadgeScene'));

/** The doctor's BMDC card. Leans under the pointer, and turns over to a QR code
 *  that anyone, patient or hospital, can scan to reach the public profile. */
const VerifiedIdBadge3D = ({ name, specialty, bmdc }: { name: string; specialty: string; bmdc: string }) => {
  const [flipped, setFlipped] = useState(false);
  const [art, setArt] = useState<{ front: BadgeFace; back: BadgeFace } | null>(null);
  const path = `/verify/${encodeURIComponent(bmdc)}`;

  useEffect(() => {
    let current = true;
    void drawBadge({ name, specialty, bmdc, url: appUrl(path) }).then((drawn) => {
      if (current) setArt(drawn);
    });
    return () => { current = false; };
  }, [name, specialty, bmdc, path]);

  return (
    <div className="id-badge">
      <button
        type="button"
        className="id-badge-card"
        aria-pressed={flipped}
        aria-label={`Verified doctor card: ${name}, ${specialty}, BMDC ${bmdc}. Show QR code`}
        onClick={() => setFlipped((f) => !f)}
      >
        {art ? (
          <SceneFrame
            className="id-badge-scene"
            fallback={<img className="scene-static id-badge-flat" src={(flipped ? art.back : art.front).src} alt="" />}
          >
            {(active) => <BadgeScene active={active} flipped={flipped} {...art} />}
          </SceneFrame>
        ) : null}
      </button>
      <p className="id-badge-foot">
        <span>
          {flipped ? <RotateCcw size={14} aria-hidden="true" /> : <QrCode size={14} aria-hidden="true" />}
          {flipped ? 'Tap to turn back' : 'Tap for the QR code'}
        </span>
        <Link to={path}>Public page <ExternalLink size={14} aria-hidden="true" /></Link>
      </p>
    </div>
  );
};

export default VerifiedIdBadge3D;
