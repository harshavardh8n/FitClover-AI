import { useState } from 'react';
import { addActivity } from '../services/api';

const ACTIVITY_TYPES = [
  'RUNNING',
  'WALKING',
  'CYCLING',
  'SWIMMING',
  'WEIGHT_TRAINING',
  'YOGA',
  'HIIT',
  'CARDIO',
  'STRETCHING',
  'OTHER',
];

const INITIAL_ACTIVITY = {
  type: 'RUNNING',
  duration: '',
  caloriesBurned: '',
  additionalMetrics: {},
};

export const Activityform = ({ onActivityAdded }) => {
  const [activity, setActivity] = useState(INITIAL_ACTIVITY);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      await addActivity({
        type: activity.type,
        duration: Number(activity.duration),
        caloriesBurned: Number(activity.caloriesBurned),
        additionalMetrics: activity.additionalMetrics,
      });
      setActivity(INITIAL_ACTIVITY);
      onActivityAdded?.();
    } catch (err) {
      console.error('Failed to add activity:', err);
      setError(err.response?.data?.message || 'Failed to add activity. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="card activity-form" onSubmit={handleSubmit}>
      <h2>Log Activity</h2>

      {error && <p className="error-banner">{error}</p>}

      <div className="form-grid">
        <label className="form-field">
          <span>Activity Type</span>
          <select
            value={activity.type}
            onChange={(e) => setActivity({ ...activity, type: e.target.value })}
          >
            {ACTIVITY_TYPES.map((type) => (
              <option key={type} value={type}>
                {type.replaceAll('_', ' ')}
              </option>
            ))}
          </select>
        </label>

        <label className="form-field">
          <span>Duration (minutes)</span>
          <input
            type="number"
            min="1"
            required
            placeholder="e.g. 30"
            value={activity.duration}
            onChange={(e) => setActivity({ ...activity, duration: e.target.value })}
          />
        </label>

        <label className="form-field">
          <span>Calories Burned</span>
          <input
            type="number"
            min="0"
            required
            placeholder="e.g. 250"
            value={activity.caloriesBurned}
            onChange={(e) => setActivity({ ...activity, caloriesBurned: e.target.value })}
          />
        </label>
      </div>

      <button type="submit" className="btn btn-primary" disabled={submitting}>
        {submitting ? 'Adding...' : 'Add Activity'}
      </button>
    </form>
  );
};
