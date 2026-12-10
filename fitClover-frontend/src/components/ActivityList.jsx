import { useEffect, useState } from 'react';
import { AlertCircle, ArrowRight, Clock, Dumbbell, Flame } from 'lucide-react';
import { useNavigate } from 'react-router';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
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
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3].map((item) => (
          <Card key={item}>
            <CardHeader className="space-y-2">
              <Skeleton className="h-5 w-24" />
              <Skeleton className="h-4 w-32" />
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-4">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertCircle className="size-4 shrink-0" />
        <AlertDescription>{error}</AlertDescription>
      </Alert>
    );
  }

  if (activities.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center gap-2 py-12 text-center">
          <Dumbbell className="size-8 text-muted-foreground/60" />
          <p className="text-sm font-medium">No activities logged yet</p>
          <p className="text-sm text-muted-foreground">
            Add your first workout above to get personalized AI coaching!
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {activities.map((activity) => (
        <Card
          key={activity.id}
          onClick={() => navigate(`/activities/${activity.id}`)}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              navigate(`/activities/${activity.id}`);
            }
          }}
          className="group cursor-pointer transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <CardHeader className="flex-row items-center justify-between space-y-0 pb-3">
            <Badge variant="emerald">{activity.type?.replaceAll('_', ' ')}</Badge>
            {activity.createdAt && (
              <span className="text-xs text-muted-foreground">
                {new Date(activity.createdAt).toLocaleDateString()}
              </span>
            )}
          </CardHeader>

          <CardContent className="grid grid-cols-2 gap-3">
            <div className="rounded-lg bg-muted/60 p-3">
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <Clock className="size-3.5" />
                <span>Duration</span>
              </div>
              <p className="mt-1 text-base font-semibold">{activity.duration} min</p>
            </div>

            <div className="rounded-lg bg-muted/60 p-3">
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <Flame className="size-3.5 text-amber-500" />
                <span>Calories</span>
              </div>
              <p className="mt-1 text-base font-semibold">{activity.caloriesBurned} kcal</p>
            </div>
          </CardContent>

          <CardFooter className="justify-between border-t pt-3 text-xs font-medium text-primary">
            <span>View AI Insights</span>
            <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
          </CardFooter>
        </Card>
      ))}
    </div>
  );
};
