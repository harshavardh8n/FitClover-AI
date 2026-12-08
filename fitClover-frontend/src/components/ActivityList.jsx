import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { getActivities } from '../services/api';

export const ActivityList = ({ refreshKey }) => {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    let ignore = false;

    const fetchActivities = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await getActivities();
        if (!ignore) {
          setActivities(response.data || []);
        }
      } catch (err) {
        console.error('Failed to fetch activities:', err);
        if (!ignore) {
          setError('Could not load activities.');
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    fetchActivities();
    return () => {
      ignore = true;
    };
  }, [refreshKey]);

  if (loading) {
    return <div className="card">Loading activities...</div>;
  }

  if (error) {
    return <div className="card error-banner">{error}</div>;
  }

  if (activities.length === 0) {
    return (
      <div className="card empty-state">
        No activities logged yet. Add your first workout above!
      </div>
    );
  }

  return (
    <div className="activity-list">
      {activities.map((activity) => (
        <div
          key={activity.id}
          className="card activity-card"
          onClick={() => navigate(`/activities/${activity.id}`)}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              navigate(`/activities/${activity.id}`);
            }
          }}
        >
          <div className="activity-card-header">
            <span className="badge">{activity.type?.replaceAll('_', ' ')}</span>
            {activity.createdAt && (
              <span className="muted">
                {new Date(activity.createdAt).toLocaleDateString()}
              </span>
            )}
          </div>
          <div className="activity-stats">
            <div>
              <span className="stat-label">Duration</span>
              <strong>{activity.duration} min</strong>
            </div>
            <div>
              <span className="stat-label">Calories</span>
              <strong>{activity.caloriesBurned} kcal</strong>
            </div>
          </div>
          <div className="activity-card-foot">
            <span>View AI Insights</span>
            <span aria-hidden="true">→</span>
          </div>
        </div>
      ))}
    </div>
  );
};
