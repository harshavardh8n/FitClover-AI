import { useState } from 'react';
import { Activityform } from './Activityform';
import { ActivityList } from './ActivityList';

export const ActivityPage = () => {
  const [refreshKey, setRefreshKey] = useState(0);

  return (
    <div className="page-stack">
      <Activityform onActivityAdded={() => setRefreshKey((k) => k + 1)} />
      <section>
        <h2 className="section-title">Your Activities</h2>
        <ActivityList refreshKey={refreshKey} />
      </section>
    </div>
  );
};
