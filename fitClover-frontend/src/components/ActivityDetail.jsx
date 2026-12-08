import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { getActivityById, getActivityDetail } from '../services/api';

export const ActivityDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [activity, setActivity] = useState(null);
  const [recommendation, setRecommendation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [recLoading, setRecLoading] = useState(false);
  const [error, setError] = useState(null);
  const [recError, setRecError] = useState(null);

  const fetchRecommendation = useCallback(async () => {
    setRecLoading(true);
    setRecError(null);
    try {
      const response = await getActivityDetail(id);
      if (response.status === 404) {
        setRecommendation(null);
        setRecError('AI recommendation is still being generated. Click Refresh in a moment.');
      } else {
        setRecommendation(response.data);
      }
    } catch (err) {
      console.error('Failed to fetch recommendation:', err);
      setRecError('Could not load AI recommendation. Please try again.');
    } finally {
      setRecLoading(false);
    }
  }, [id]);

  useEffect(() => {
    let ignore = false;

    const loadDetails = async () => {
      setLoading(true);
      setError(null);
      try {
        const [activityRes, recRes] = await Promise.allSettled([
          getActivityById(id),
          getActivityDetail(id),
        ]);

        if (ignore) return;

        if (activityRes.status === 'fulfilled') {
          setActivity(activityRes.value.data);
        } else {
          setError('Could not load activity details.');
        }

        if (recRes.status === 'fulfilled') {
          if (recRes.value.status === 404) {
            setRecommendation(null);
            setRecError('AI recommendation is still being generated. Click Refresh in a moment.');
          } else {
            setRecommendation(recRes.value.data);
            setRecError(null);
          }
        } else {
          setRecError('Could not load AI recommendation. Please try again.');
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    loadDetails();
    return () => {
      ignore = true;
    };
  }, [id]);

  if (loading) {
    return <div className="card">Loading activity details...</div>;
  }

  if (error && !activity) {
    return (
      <div className="page-stack">
        <button className="btn btn-secondary" onClick={() => navigate('/activities')}>
          ← Back to Activities
        </button>
        <div className="card error-banner">{error}</div>
      </div>
    );
  }

  return (
    <div className="page-stack">
      <div>
        <button className="btn btn-secondary" onClick={() => navigate('/activities')}>
          ← Back to Activities
        </button>
      </div>

      {activity && (
        <div className="card">
          <div className="activity-card-header">
            <span className="badge">{activity.type?.replaceAll('_', ' ')}</span>
            {activity.createdAt && (
              <span className="muted">
                {new Date(activity.createdAt).toLocaleString()}
              </span>
            )}
          </div>
          <div className="activity-stats detail-stats">
            <div>
              <span className="stat-label">Duration</span>
              <strong>{activity.duration} minutes</strong>
            </div>
            <div>
              <span className="stat-label">Calories Burned</span>
              <strong>{activity.caloriesBurned} kcal</strong>
            </div>
          </div>
        </div>
      )}

      <div className="card">
        <div className="activity-card-header">
          <h2>AI Recommendation</h2>
          <button
            className="btn btn-secondary"
            onClick={fetchRecommendation}
            disabled={recLoading}
          >
            {recLoading ? 'Refreshing...' : 'Refresh'}
          </button>
        </div>

        {recError && !recommendation && <p className="muted">{recError}</p>}

        {recommendation && (
          <div className="recommendation-sections">
            {recommendation.recommendation && (
              <div>
                <h3>Analysis</h3>
                <p>{recommendation.recommendation}</p>
              </div>
            )}

            {recommendation.improvements?.length > 0 && (
              <div>
                <h3>Improvements</h3>
                <ul>
                  {recommendation.improvements.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </div>
            )}

            {recommendation.suggestions?.length > 0 && (
              <div>
                <h3>Suggestions</h3>
                <ul>
                  {recommendation.suggestions.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </div>
            )}

            {recommendation.safety?.length > 0 && (
              <div>
                <h3>Safety</h3>
                <ul>
                  {recommendation.safety.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
