import { useState } from 'react';
import { Activityform } from './Activityform';
import { ActivityList } from './ActivityList';

export const ActivityPage = () => {
  const [refreshKey, setRefreshKey] = useState(0);

  return (
    <div className="space-y-8">
      <Activityform onActivityAdded={() => setRefreshKey((k) => k + 1)} />

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold tracking-tight">Your Activities</h2>
            <p className="text-sm text-muted-foreground">
              Click any workout to view AI coaching insights.
            </p>
          </div>
        </div>
        <ActivityList refreshKey={refreshKey} />
      </section>
    </div>
  );
};
