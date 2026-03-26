import "leaflet/dist/leaflet.css";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Bus, MapPin, Navigation } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import {
  CircleMarker,
  MapContainer,
  Polyline,
  Popup,
  TileLayer,
  Tooltip,
} from "react-leaflet";
import { BusStatus, CrowdLevel } from "../backend";
import { CrowdBadge } from "../components/CrowdBadge";
import { MOCK_ROUTES } from "../data/mockData";
import { useAllBuses, useRouteRecommendation } from "../hooks/useQueries";

type RouteFilter = "all" | "1" | "2" | "3";

function getCrowdColor(level: CrowdLevel): string {
  if (level === CrowdLevel.low) return "#16a34a";
  if (level === CrowdLevel.medium) return "#d97706";
  return "#dc2626";
}

export function LiveMap() {
  const { data: buses, isLoading } = useAllBuses();
  const [routeFilter, setRouteFilter] = useState<RouteFilter>("all");
  const [selectedRouteId, setSelectedRouteId] = useState<string>("1");
  const { data: recommendation, isLoading: recLoading } =
    useRouteRecommendation(selectedRouteId ? BigInt(selectedRouteId) : null);

  const filteredBuses = (buses ?? []).filter((b) => {
    if (routeFilter === "all") return true;
    return b.routeId.toString() === routeFilter;
  });

  const activeBuses = filteredBuses.filter(
    (b) => b.status === BusStatus.active,
  );

  const visibleRoutes = MOCK_ROUTES.filter(
    (r) => routeFilter === "all" || r.id.toString() === routeFilter,
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Live Bus Map</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Real-time bus positions across Tamil Nadu
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {(["all", "1", "2", "3"] as RouteFilter[]).map((f) => (
            <Button
              key={f}
              variant={routeFilter === f ? "default" : "outline"}
              size="sm"
              onClick={() => setRouteFilter(f)}
              data-ocid="livemap.tab"
            >
              {f === "all"
                ? "All Routes"
                : (MOCK_ROUTES.find((r) => r.id.toString() === f)?.name ??
                  `Route ${f}`)}
            </Button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Leaflet Map */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-border shadow-card overflow-hidden">
          <div className="px-5 py-4 border-b border-border flex items-center justify-between">
            <h2 className="font-semibold">Tamil Nadu Route Network</h2>
            <div className="flex gap-3">
              {MOCK_ROUTES.map((r) => (
                <span
                  key={r.id.toString()}
                  className="flex items-center gap-1 text-xs text-muted-foreground"
                >
                  <span
                    className="w-4 h-1 rounded-full inline-block"
                    style={{ backgroundColor: r.color }}
                  />
                  {r.name}
                </span>
              ))}
            </div>
          </div>
          <div className="relative">
            <MapContainer
              center={[10.5, 78.5]}
              zoom={7}
              scrollWheelZoom
              zoomControl
              style={{ height: "380px", width: "100%" }}
            >
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />

              {/* Route polylines */}
              {visibleRoutes.map((route) => (
                <Polyline
                  key={route.id.toString()}
                  positions={route.stops.map((s) => [s.lat, s.lng])}
                  pathOptions={{ color: route.color, weight: 4, opacity: 0.85 }}
                />
              ))}

              {/* Stop markers */}
              {visibleRoutes.map((route) =>
                route.stops.map((stop) => (
                  <CircleMarker
                    key={stop.id.toString()}
                    center={[stop.lat, stop.lng]}
                    radius={6}
                    pathOptions={{
                      color: route.color,
                      fillColor: "white",
                      fillOpacity: 1,
                      weight: 2.5,
                    }}
                  >
                    <Tooltip permanent={false} direction="top">
                      <span className="text-xs font-medium">{stop.name}</span>
                    </Tooltip>
                    <Popup>
                      <div className="text-sm font-semibold">{stop.name}</div>
                      <div className="text-xs text-gray-500">{route.name}</div>
                    </Popup>
                  </CircleMarker>
                )),
              )}

              {/* Bus markers */}
              {(buses ?? [])
                .filter((b) => {
                  if (
                    routeFilter !== "all" &&
                    b.routeId.toString() !== routeFilter
                  )
                    return false;
                  return b.status === BusStatus.active;
                })
                .map((bus) => {
                  const route = MOCK_ROUTES.find((r) => r.id === bus.routeId);
                  if (!route) return null;
                  const stopIdx = Number(bus.id) % (route.stops.length - 1);
                  const s1 = route.stops[stopIdx];
                  const s2 = route.stops[stopIdx + 1];
                  const t = (Number(bus.id) * 0.37) % 1;
                  const lat = s1.lat + (s2.lat - s1.lat) * t;
                  const lng = s1.lng + (s2.lng - s1.lng) * t;
                  const crowdColor = getCrowdColor(bus.currentCrowdLevel);
                  const crowdLabel =
                    bus.currentCrowdLevel === CrowdLevel.low
                      ? "Low"
                      : bus.currentCrowdLevel === CrowdLevel.medium
                        ? "Medium"
                        : "High";
                  return (
                    <CircleMarker
                      key={bus.id.toString()}
                      center={[lat, lng]}
                      radius={12}
                      pathOptions={{
                        color: crowdColor,
                        fillColor: crowdColor,
                        fillOpacity: 0.9,
                        weight: 2,
                      }}
                    >
                      <Tooltip permanent direction="top">
                        <span className="text-xs font-bold">{bus.number}</span>
                        <span className="text-xs ml-1 text-gray-500">
                          ({crowdLabel})
                        </span>
                      </Tooltip>
                      <Popup>
                        <div className="text-sm font-bold">{bus.number}</div>
                        <div className="text-xs">{route.name}</div>
                        <div className="text-xs mt-1">
                          Crowd: <strong>{crowdLabel}</strong>
                        </div>
                        <div className="text-xs">
                          Capacity: {bus.capacity.toString()}
                        </div>
                      </Popup>
                    </CircleMarker>
                  );
                })}
            </MapContainer>
          </div>
        </div>

        {/* Right panel */}
        <div className="space-y-4">
          {/* Route Recommendation */}
          <Card data-ocid="recommendation.card">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <Navigation className="w-4 h-4 text-primary" /> Route
                Recommendation
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Select
                value={selectedRouteId}
                onValueChange={setSelectedRouteId}
              >
                <SelectTrigger data-ocid="recommendation.select">
                  <SelectValue placeholder="Select a route" />
                </SelectTrigger>
                <SelectContent>
                  {MOCK_ROUTES.map((r) => (
                    <SelectItem key={r.id.toString()} value={r.id.toString()}>
                      {r.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {recLoading ? (
                <Skeleton
                  className="h-16"
                  data-ocid="recommendation.loading_state"
                />
              ) : recommendation ? (
                <div
                  className="bg-accent rounded-lg p-3 space-y-2"
                  data-ocid="recommendation.panel"
                >
                  <div className="font-semibold text-sm">
                    Recommended: Bus {recommendation.bus.number}
                  </div>
                  <CrowdBadge level={recommendation.crowdLevel} />
                  <div className="text-xs text-muted-foreground">
                    Route: {recommendation.route.name}
                  </div>
                </div>
              ) : (
                <div
                  className="bg-accent rounded-lg p-3 text-sm text-muted-foreground"
                  data-ocid="recommendation.panel"
                >
                  Select a route to get an AI recommendation for the
                  least-crowded bus.
                </div>
              )}
            </CardContent>
          </Card>

          {/* Bus List */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <Bus className="w-4 h-4 text-primary" /> Active Buses (
                {activeBuses.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 max-h-64 overflow-y-auto">
              {isLoading ? (
                <div className="space-y-2" data-ocid="buslist.loading_state">
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-14" />
                  ))}
                </div>
              ) : activeBuses.length === 0 ? (
                <div
                  className="text-sm text-muted-foreground py-4 text-center"
                  data-ocid="buslist.empty_state"
                >
                  No buses on this route
                </div>
              ) : (
                activeBuses.map((bus, i) => {
                  const route = MOCK_ROUTES.find((r) => r.id === bus.routeId);
                  return (
                    <motion.div
                      key={bus.id.toString()}
                      initial={{ opacity: 0, x: 10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.05 }}
                      className="flex items-center justify-between p-2.5 rounded-lg border border-border hover:bg-muted/40 transition-colors"
                      data-ocid={`buslist.item.${i + 1}`}
                    >
                      <div className="flex items-center gap-2">
                        <div
                          className="w-8 h-8 rounded-md flex items-center justify-center text-white text-xs font-bold"
                          style={{ backgroundColor: route?.color ?? "#1E6FB8" }}
                        >
                          <Bus className="w-4 h-4" />
                        </div>
                        <div>
                          <div className="text-sm font-semibold">
                            {bus.number}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {route?.name}
                          </div>
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-1">
                        <CrowdBadge level={bus.currentCrowdLevel} size="sm" />
                        <span className="text-xs text-muted-foreground">
                          {bus.capacity.toString()} cap
                        </span>
                      </div>
                    </motion.div>
                  );
                })
              )}
            </CardContent>
          </Card>

          {/* Legend */}
          <Card>
            <CardContent className="p-4">
              <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">
                Crowd Level Legend
              </div>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded-full bg-green-500" />
                  <span className="text-sm">
                    Low - Comfortable, plenty of seats
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded-full bg-amber-500" />
                  <span className="text-sm">Medium - Some standing room</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded-full bg-red-500" />
                  <span className="text-sm">
                    High - Very crowded, consider next bus
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Stop badges */}
      <div className="flex items-start gap-3 flex-wrap">
        {visibleRoutes.map((route) => (
          <div
            key={route.id.toString()}
            className="flex items-center gap-1 flex-wrap"
          >
            <span
              className="text-xs font-medium"
              style={{ color: route.color }}
            >
              {route.name}:
            </span>
            {route.stops.map((s) => (
              <Badge
                key={s.id.toString()}
                variant="outline"
                className="text-xs py-0"
              >
                <MapPin
                  className="w-2.5 h-2.5 mr-0.5"
                  style={{ color: route.color }}
                />
                {s.name}
              </Badge>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
