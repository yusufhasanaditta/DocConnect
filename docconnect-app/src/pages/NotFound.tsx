import { ArrowLeft, Compass, House } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';

const NotFound = ({ home = '/' }: { home?: string }) => {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  return (
    <main className="not-found page-transition">
      <span className="not-found-icon"><Compass size={34} aria-hidden="true" /></span>
      <h1>This page does not exist</h1>
      <p>Nothing is published at <code>{pathname}</code>. The link may be old or mistyped.</p>
      <div className="not-found-actions">
        <button type="button" className="btn-primary" onClick={() => navigate(home, { replace: true })}>
          <House size={17} aria-hidden="true" /> Back to Home
        </button>
        <button type="button" className="btn-outline-gray" onClick={() => navigate(-1)}>
          <ArrowLeft size={17} aria-hidden="true" /> Go back
        </button>
      </div>
    </main>
  );
};

export default NotFound;
