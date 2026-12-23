import { TopBar } from '../../components/doctor/Primitives';
import QuickTiles from '../../components/doctor/QuickTiles';

const QuickActions = () => (
  <div className="screen screen--wide">
    <TopBar title="Quick Actions" />
    <div className="screen-pad screen-top"><QuickTiles grid /></div>
  </div>
);

export default QuickActions;
