import { useState } from 'react';
import { AlertCircle, Plus } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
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
    <Card>
      <CardHeader>
        <CardTitle className="text-xl">Log Activity</CardTitle>
        <CardDescription>
          Record a workout to trigger asynchronous Gemini AI coaching analysis.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-5">
          {error && (
            <Alert variant="destructive">
              <AlertCircle className="size-4 shrink-0" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-2">
              <Label htmlFor="activity-type">Activity Type</Label>
              <Select
                value={activity.type}
                onValueChange={(value) => setActivity({ ...activity, type: value })}
              >
                <SelectTrigger id="activity-type">
                  <SelectValue placeholder="Select workout" />
                </SelectTrigger>
                <SelectContent>
                  {ACTIVITY_TYPES.map((type) => (
                    <SelectItem key={type} value={type}>
                      {type.replaceAll('_', ' ')}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="activity-duration">Duration (minutes)</Label>
              <Input
                id="activity-duration"
                type="number"
                min="1"
                required
                placeholder="e.g. 30"
                value={activity.duration}
                onChange={(e) => setActivity({ ...activity, duration: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="activity-calories">Calories Burned</Label>
              <Input
                id="activity-calories"
                type="number"
                min="0"
                required
                placeholder="e.g. 250"
                value={activity.caloriesBurned}
                onChange={(e) => setActivity({ ...activity, caloriesBurned: e.target.value })}
              />
            </div>
          </div>

          <Button type="submit" disabled={submitting}>
            <Plus className="size-4" />
            <span>{submitting ? 'Adding...' : 'Add Activity'}</span>
          </Button>
        </form>
      </CardContent>
    </Card>
  );
};
