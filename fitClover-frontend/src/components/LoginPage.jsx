import { ArrowRight, ShieldCheck, Sparkles, Zap } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { CloverLogo } from './CloverLogo';

export const LoginPage = ({ onLogin }) => {
  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-emerald-50/70 via-background to-teal-50/50">
      <div className="pointer-events-none absolute -top-32 -left-32 size-96 rounded-full bg-emerald-400/15 blur-3xl" />
      <div className="pointer-events-none absolute -right-32 -bottom-32 size-96 rounded-full bg-teal-400/15 blur-3xl" />

      <div className="relative mx-auto grid min-h-screen max-w-6xl items-center gap-10 px-6 py-12 lg:grid-cols-[1.2fr_0.9fr]">
        <section className="space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border bg-card/80 px-3.5 py-1.5 text-sm shadow-xs backdrop-blur">
            <CloverLogo className="size-4" />
            <span className="font-semibold">FitClover AI</span>
            <span className="text-muted-foreground">•</span>
            <span className="text-muted-foreground">Microservices Platform</span>
          </div>

          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
            Train Smarter.
            <span className="block bg-gradient-to-r from-emerald-600 to-teal-500 bg-clip-text text-transparent">
              Coached by Gemini AI.
            </span>
          </h1>

          <p className="max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            Log every run, lift, or ride in real time. Behind the scenes, an event-driven
            RabbitMQ &amp; Gemini AI pipeline analyzes your performance and crafts tailored
            recovery, pacing, and safety guidance.
          </p>

          <Card className="max-w-xl border-emerald-500/20 bg-card/90 backdrop-blur">
            <CardHeader className="flex-row items-center justify-between space-y-0 pb-3">
              <Badge variant="emerald">
                <Sparkles className="size-3" />
                AI Insight Ready
              </Badge>
              <span className="text-xs text-muted-foreground">Async · RabbitMQ → Gemini</span>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-3 gap-4 rounded-lg bg-muted/60 p-3">
                <div>
                  <p className="text-xs text-muted-foreground">Session</p>
                  <p className="text-sm font-semibold">5.2 km Run</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Duration</p>
                  <p className="text-sm font-semibold">30 min</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Burn</p>
                  <p className="text-sm font-semibold">320 kcal</p>
                </div>
              </div>
              <p className="text-sm italic text-muted-foreground">
                “Strong aerobic pace — keep cadence steady and add a 10-minute Zone 2 cooldown
                to accelerate recovery.”
              </p>
            </CardContent>
          </Card>

          <div className="flex flex-wrap gap-2">
            <Badge variant="secondary" className="px-3 py-1">
              <Zap className="size-3 text-primary" />
              Non-Blocking Event Pipeline
            </Badge>
            <Badge variant="secondary" className="px-3 py-1">
              <ShieldCheck className="size-3 text-primary" />
              OAuth2 PKCE + JWT
            </Badge>
            <Badge variant="secondary" className="px-3 py-1">
              <Sparkles className="size-3 text-primary" />
              Personalized AI Plans
            </Badge>
          </div>
        </section>

        <section className="flex justify-center lg:justify-end">
          <Card className="w-full max-w-md border-border/80 shadow-lg">
            <CardHeader className="items-center text-center">
              <div className="mb-2 flex size-14 items-center justify-center rounded-2xl bg-primary/10 ring-1 ring-primary/20">
                <CloverLogo className="size-7" />
              </div>
              <CardTitle className="text-2xl">Welcome to FitClover</CardTitle>
              <CardDescription>
                Sign in with your Keycloak account to track workouts and view AI coaching
                insights.
              </CardDescription>
            </CardHeader>

            <CardContent className="space-y-4">
              <Button size="lg" className="w-full" onClick={onLogin}>
                <span>Continue with Keycloak</span>
                <ArrowRight className="size-4" />
              </Button>
              <p className="text-center text-xs text-muted-foreground">
                New here? Click <strong className="text-foreground">Register</strong> on the
                Keycloak screen to create an account in seconds.
              </p>
            </CardContent>

            <Separator />

            <CardFooter className="justify-center pt-4 text-xs text-muted-foreground">
              <span className="mr-2 size-2 rounded-full bg-emerald-500" />
              Protected by OAuth2 PKCE (S256) &amp; TLS
            </CardFooter>
          </Card>
        </section>
      </div>
    </div>
  );
};
