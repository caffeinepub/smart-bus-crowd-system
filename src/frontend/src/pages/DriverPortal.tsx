import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Bus, CheckCircle, Loader2, LogIn, MapPin, Users } from "lucide-react";
import { motion } from "motion/react";
import { toast } from "sonner";
import { BusStatus, CrowdLevel } from "../backend";
import { CrowdBadge } from "../components/CrowdBadge";
import { MOCK_BUSES, MOCK_ROUTES } from "../data/mockData";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  useDriverBus,
  useNextStops,
  useReportCrowdLevel,
} from "../hooks/useQueries";

export function DriverPortal() {
  const { identity, login, isLoggingIn } = useInternetIdentity();
  const { data: driverBus, isLoading } = useDriverBus();
  const bus = driverBus ?? (identity ? MOCK_BUSES[0] : null);
  const { data: nextStops, isLoading: stopsLoading } = useNextStops(
    bus?.id ?? null,
  );
  const reportMutation = useReportCrowdLevel();

  const route = bus ? MOCK_ROUTES.find((r) => r.id === bus.routeId) : null;

  const handleReport = async (level: CrowdLevel) => {
    if (!bus) return;
    try {
      await reportMutation.mutateAsync({ busId: bus.id, level });
      toast.success(`Crowd level reported: ${level}`);
    } catch {
      toast.error("Failed to report crowd level");
    }
  };

  if (!identity) {
    return (
      <div
        className="flex flex-col items-center justify-center min-h-[60vh] space-y-6"
        data-ocid="driver.section"
      >
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center max-w-md"
        >
          <div className="w-20 h-20 rounded-full bg-accent flex items-center justify-center mx-auto mb-6">
            <Bus className="w-10 h-10 text-primary" />
          </div>
          <h1 className="text-2xl font-bold mb-3">Driver Portal</h1>
          <p className="text-muted-foreground mb-6">
            Login with your credentials to access your assigned bus, report
            crowd levels, and view your route.
          </p>
          <Button
            size="lg"
            onClick={login}
            disabled={isLoggingIn}
            data-ocid="driver.primary_button"
          >
            {isLoggingIn ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Connecting…
              </>
            ) : (
              <>
                <LogIn className="w-4 h-4 mr-2" /> Login to Continue
              </>
            )}
          </Button>
        </motion.div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="space-y-5" data-ocid="driver.loading_state">
        <Skeleton className="h-10 w-48" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <Skeleton className="h-48" />
          <Skeleton className="h-48" />
        </div>
      </div>
    );
  }

  if (!bus) {
    return (
      <div className="text-center py-20" data-ocid="driver.empty_state">
        <Bus className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
        <h2 className="text-xl font-semibold mb-2">No Bus Assigned</h2>
        <p className="text-muted-foreground">
          You don't have an assigned bus yet. Contact your fleet administrator.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6" data-ocid="driver.section">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Driver Portal</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Logged in as {identity.getPrincipal().toString().slice(0, 16)}…
          </p>
        </div>
        <Badge
          variant={bus.status === BusStatus.active ? "default" : "secondary"}
          className="text-sm px-3 py-1"
        >
          {bus.status}
        </Badge>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Bus info */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bus className="w-5 h-5 text-primary" /> Bus Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-muted rounded-lg p-3">
                <div className="text-xs text-muted-foreground mb-1">
                  Bus Number
                </div>
                <div className="text-xl font-bold text-primary">
                  {bus.number}
                </div>
              </div>
              <div className="bg-muted rounded-lg p-3">
                <div className="text-xs text-muted-foreground mb-1">
                  Capacity
                </div>
                <div className="text-xl font-bold">
                  {bus.capacity.toString()} seats
                </div>
              </div>
              <div className="bg-muted rounded-lg p-3">
                <div className="text-xs text-muted-foreground mb-1">Route</div>
                <div className="font-semibold text-sm">
                  {route?.name ?? `Route ${bus.routeId}`}
                </div>
              </div>
              <div className="bg-muted rounded-lg p-3">
                <div className="text-xs text-muted-foreground mb-1">
                  Current Crowd
                </div>
                <CrowdBadge level={bus.currentCrowdLevel} />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Crowd reporting */}
        <Card data-ocid="crowd.card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="w-5 h-5 text-primary" /> Report Crowd Level
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">
              Tap the appropriate button to update the real-time crowd status
              for your bus.
            </p>
            <div className="grid grid-cols-1 gap-3">
              {(
                [
                  {
                    level: CrowdLevel.low,
                    label: "🟢 Low — Comfortable",
                    bg: "bg-green-50 hover:bg-green-100 border-green-200 text-green-800",
                  },
                  {
                    level: CrowdLevel.medium,
                    label: "🟡 Medium — Some Standing",
                    bg: "bg-amber-50 hover:bg-amber-100 border-amber-200 text-amber-800",
                  },
                  {
                    level: CrowdLevel.high,
                    label: "🔴 High — Very Crowded",
                    bg: "bg-red-50 hover:bg-red-100 border-red-200 text-red-800",
                  },
                ] as const
              ).map((item) => (
                <button
                  type="button"
                  key={item.level}
                  onClick={() => handleReport(item.level)}
                  disabled={reportMutation.isPending}
                  className={`w-full p-4 rounded-lg border-2 font-semibold text-base transition-all flex items-center justify-between ${item.bg} disabled:opacity-50`}
                  data-ocid="crowd.button"
                >
                  <span>{item.label}</span>
                  {reportMutation.isPending ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : bus.currentCrowdLevel === item.level ? (
                    <CheckCircle className="w-4 h-4" />
                  ) : null}
                </button>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Next stops */}
      <Card data-ocid="stops.card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MapPin className="w-5 h-5 text-primary" /> Upcoming Stops
          </CardTitle>
        </CardHeader>
        <CardContent>
          {stopsLoading ? (
            <div className="space-y-2" data-ocid="stops.loading_state">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-10" />
              ))}
            </div>
          ) : (
            <div className="space-y-2">
              {(nextStops && nextStops.length > 0
                ? nextStops
                : (route?.stops ?? [])
              ).map((stop, i) => (
                <motion.div
                  key={stop.id.toString()}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.06 }}
                  className={`flex items-center gap-3 p-3 rounded-lg ${
                    i === 0 ? "bg-accent border border-primary/20" : "bg-muted"
                  }`}
                  data-ocid={`stops.item.${i + 1}`}
                >
                  <div
                    className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${
                      i === 0
                        ? "bg-primary text-white"
                        : "bg-white text-muted-foreground border border-border"
                    }`}
                  >
                    {i + 1}
                  </div>
                  <div>
                    <div
                      className={`text-sm font-medium ${i === 0 ? "text-primary" : ""}`}
                    >
                      {stop.name}
                    </div>
                    {i === 0 && (
                      <div className="text-xs text-primary/70">Next stop</div>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
