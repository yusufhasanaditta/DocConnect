import FloatTabs from '../shared/FloatTabs';
import type { NavGroup } from '../shared/Sidebar';
import RolePick from './RolePick';

/** Four places under the thumb; everything, those included, is under More. */
const DeskTabBar = ({ groups, onSearch }: { groups: NavGroup[]; onSearch: () => void }) => (
  <FloatTabs groups={groups} onSearch={onSearch} tabs={groups.flatMap((g) => g.items).slice(0, 4)} extra={<RolePick />} />
);

export default DeskTabBar;
