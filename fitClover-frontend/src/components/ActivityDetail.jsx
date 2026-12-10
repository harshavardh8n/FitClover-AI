import { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Clock,
  Flame,
  Lightbulb,
  RefreshCw,
  ShieldAlert,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { useNavigate, useParams } from 'react-router';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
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
    return (
      <div className="space-y-6">
        <Skeleton className="h-9 w-40" />
        <Card>
          <CardHeader>
            <Skeleton className="h-6 w-32" />
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-4">
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-16 w-full" />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <Skeleton className="h-6 w-48" />
          </CardHeader>
          <CardContent className="space-y-3">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
            <Skeleton className="h-4 w-4/6" />
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error && !activity) {
    return (
      <div className="space-y-4">
        <Button variant="outline" onClick={() => navigate('/activities')}>
          <ArrowLeft className="size-4" />
          <span>Back to Activities</span>
        </Button>
        <Alert variant="destructive">
          <AlertCircle className="size-4 shrink-0" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <Button variant="outline" onClick={() => navigate('/activities')}>
          <ArrowLeft className="size-4" />
          <span>Back to Activities</span>
        </Button>
      </div>

      {activity && (
        <Card>
          <CardHeader className="flex-row items-center justify-between space-y-0">
            <Badge variant="emerald">{activity.type?.replaceAll('_', ' ')}</Badge>
            {activity.createdAt && (
              <span className="text-xs text-muted-foreground">
                {new Date(activity.createdAt).toLocaleString()}
              </span>
            )}
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-lg bg-muted/60 p-4">
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <Clock className="size-3.5" />
                <span>Duration</span>
              </div>
              <p className="mt-1 text-xl font-semibold">{activity.duration} minutes</p>
            </div>
            <div className="rounded-lg bg-muted/60 p-4">
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <Flame className="size-3.5 text-amber-500" />
                <span>Calories Burned</span>
              </div>
              <p className="mt-1 text-xl font-semibold">{activity.caloriesBurned} kcal</p>
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader className="flex-row items-center justify-between space-y-0">
          <CardTitle className="flex items-center gap-2 text-xl">
            <Sparkles className="size-5 text-primary" />
            <span>AI Recommendation</span>
          </CardTitle>
          <Button
            variant="outline"
            size="sm"
            onClick={fetchRecommendation}
            disabled={recLoading}
          >
            <RefreshCw className={`size-3.5 ${recLoading ? 'animate-spin' : ''}`} />
            <span>{recLoading ? 'Refreshing...' : 'Refresh'}</span>
          </Button>
        </CardHeader>

        <CardContent className="space-y-6">
          {recError && !recommendation && (
            <Alert>
              <AlertCircle className="size-4 shrink-0 text-muted-foreground" />
              <AlertDescription className="text-muted-foreground">{recError}</AlertDescription>
            </Alert>
          )}

          {recommendation && (
            <div className="space-y-6">
              {recommendation.recommendation && (
                <div className="space-y-2">
                  <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                    Analysis
                  </h3>
                  <p className="whitespace-pre-line text-sm leading-relaxed">
                    {recommendation.recommendation}
                  </p>
                </div>
              )}

              {recommendation.improvements?.length > 0 && (
                <>
                  <Separator />
                  <div className="space-y-2">
                    <h3 className="flex items-center gap-1.5 text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                      <TrendingUp className="size-4 text-primary" />
                      <span>Improvements</span>
                    </h3>
                    <ul className="list-disc space-y-1.5 pl-5 text-sm leading-relaxed">
                      {recommendation.improvements.map((item, idx) => (
                        <li key={idx}>{item}</li>
                      ))}
                    </ul>
                  </div>
                </>
              )}

              {recommendation.suggestions?.length > 0 && (
                <>
                  <Separator />
                  <div className="space-y-2">
                    <h3 className="flex items-center gap-1.5 text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                      <Lightbulb className="size-4 text-amber-500" />
                      <span>Suggestions</span>
                    </h3>
                    <ul className="list-disc space-y-1.5 pl-5 text-sm leading-relaxed">
                      {recommendation.suggestions.map((item, idx) => (
                        <li key={idx}>{item}</li>
                      ))}
                    </ul>
                  </div>
                </>
              )}

              {recommendation.safety?.length > 0 && (
                <>
                  <Separator />
                  <div className="space-y-2">
                    <h3 className="flex items-center gap-1.5 text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                      <ShieldAlert className="size-4 text-emerald-600" />
                      <span>Safety</span>
                    </h3>
                    <ul className="list-disc space-y-1.5 pl-5 text-sm leading-relaxed">
                      {recommendation.safety.map((item, idx) => (
                        <li key={idx}>{item}</li>
                      ))}
                    </ul>
                  </div>
                </>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
