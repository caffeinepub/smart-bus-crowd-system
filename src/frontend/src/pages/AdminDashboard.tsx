import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { Principal } from "@icp-sdk/core/principal";
import {
  Bus as BusIcon,
  Edit,
  LayoutDashboard,
  Loader2,
  LogIn,
  MapPin,
  Plus,
  ShieldOff,
  Trash2,
  TrendingUp,
  Users,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { type Bus, BusStatus, CrowdLevel } from "../backend";
import { CrowdBadge } from "../components/CrowdBadge";
import { MOCK_BUSES, MOCK_ROUTES } from "../data/mockData";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  useAddBus,
  useAllBuses,
  useFleetStats,
  useIsAdmin,
  useRemoveBus,
} from "../hooks/useQueries";

export function AdminDashboard() {
  const { identity, login, isLoggingIn } = useInternetIdentity();
  const { data: isAdmin, isLoading: adminLoading } = useIsAdmin();
  const { data: buses, isLoading: busesLoading } = useAllBuses();
  const { data: stats } = useFleetStats();
  const removeBus = useRemoveBus();
  const addBus = useAddBus();

  const [addBusOpen, setAddBusOpen] = useState(false);
  const [deleteBusId, setDeleteBusId] = useState<bigint | null>(null);
  const [newBus, setNewBus] = useState({
    number: "",
    routeId: "1",
    capacity: "45",
  });

  const allBuses = buses ?? MOCK_BUSES;
  const totalBuses = Number(stats?.totalBuses ?? allBuses.length);
  const activeCount = Number(
    stats?.activeBuses ??
      allBuses.filter((b) => b.status === BusStatus.active).length,
  );
  const maintenanceCount = allBuses.filter(
    (b) => b.status === BusStatus.maintenance,
  ).length;
  const lowCount = allBuses.filter(
    (b) => b.currentCrowdLevel === CrowdLevel.low,
  ).length;
  const medCount = allBuses.filter(
    (b) => b.currentCrowdLevel === CrowdLevel.medium,
  ).length;
  const highCount = allBuses.filter(
    (b) => b.currentCrowdLevel === CrowdLevel.high,
  ).length;

  const handleDeleteBus = async () => {
    if (deleteBusId === null) return;
    try {
      await removeBus.mutateAsync(deleteBusId);
      toast.success("Bus removed");
    } catch {
      toast.error("Failed to remove bus");
    } finally {
      setDeleteBusId(null);
    }
  };

  const handleAddBus = async () => {
    try {
      await addBus.mutateAsync({
        number: newBus.number,
        routeId: BigInt(newBus.routeId),
        capacity: BigInt(newBus.capacity),
        status: BusStatus.active,
        driverId: identity!.getPrincipal() as Principal,
      });
      toast.success("Bus added");
      setAddBusOpen(false);
      setNewBus({ number: "", routeId: "1", capacity: "45" });
    } catch {
      toast.error("Failed to add bus");
    }
  };

  if (!identity) {
    return (
      <div
        className="flex flex-col items-center justify-center min-h-[60vh]"
        data-ocid="admin.section"
      >
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center max-w-md"
        >
          <div className="w-20 h-20 rounded-full bg-accent flex items-center justify-center mx-auto mb-6">
            <LayoutDashboard className="w-10 h-10 text-primary" />
          </div>
          <h1 className="text-2xl font-bold mb-3">Admin Dashboard</h1>
          <p className="text-muted-foreground mb-6">
            Login with an admin account to manage the fleet, routes, and
            analytics.
          </p>
          <Button
            size="lg"
            onClick={login}
            disabled={isLoggingIn}
            data-ocid="admin.primary_button"
          >
            {isLoggingIn ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Connecting…
              </>
            ) : (
              <>
                <LogIn className="w-4 h-4 mr-2" />
                Login
              </>
            )}
          </Button>
        </motion.div>
      </div>
    );
  }

  if (adminLoading) {
    return (
      <div className="space-y-5" data-ocid="admin.loading_state">
        <Skeleton className="h-10 w-56" />
        <div className="grid grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-28" />
          ))}
        </div>
        <Skeleton className="h-64" />
      </div>
    );
  }

  if (isAdmin === false) {
    return (
      <div
        className="flex flex-col items-center justify-center min-h-[60vh]"
        data-ocid="admin.error_state"
      >
        <ShieldOff className="w-16 h-16 text-destructive mb-4" />
        <h2 className="text-xl font-bold mb-2">Access Denied</h2>
        <p className="text-muted-foreground">
          You need admin privileges to access this dashboard.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6" data-ocid="admin.section">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Admin Dashboard</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Fleet management and analytics
          </p>
        </div>
        <Badge className="text-sm px-3 py-1 bg-primary">Admin</Badge>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          {
            label: "Total Buses",
            value: totalBuses,
            icon: <BusIcon className="w-5 h-5" />,
            color: "text-primary",
          },
          {
            label: "Active",
            value: activeCount,
            icon: <TrendingUp className="w-5 h-5" />,
            color: "text-green-600",
          },
          {
            label: "Maintenance",
            value: maintenanceCount,
            icon: <BusIcon className="w-5 h-5" />,
            color: "text-amber-600",
          },
          {
            label: "High Crowd",
            value: highCount,
            icon: <Users className="w-5 h-5" />,
            color: "text-red-600",
          },
        ].map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.07 }}
          >
            <Card data-ocid={`admin.card.${i + 1}`}>
              <CardContent className="p-5">
                <div className={`${stat.color} mb-2`}>{stat.icon}</div>
                <div className="text-2xl font-bold">{stat.value}</div>
                <div className="text-xs text-muted-foreground mt-0.5">
                  {stat.label}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Crowd distribution chart (CSS bars) */}
      <Card data-ocid="crowd.chart">
        <CardHeader>
          <CardTitle className="text-base">Crowd Distribution</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[
              {
                label: "Low Crowd",
                count: lowCount,
                total: allBuses.length,
                color: "bg-green-500",
              },
              {
                label: "Medium Crowd",
                count: medCount,
                total: allBuses.length,
                color: "bg-amber-500",
              },
              {
                label: "High Crowd",
                count: highCount,
                total: allBuses.length,
                color: "bg-red-500",
              },
            ].map((bar) => (
              <div key={bar.label} className="space-y-1">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">{bar.label}</span>
                  <span className="font-semibold">
                    {bar.count} / {bar.total}
                  </span>
                </div>
                <div className="h-2.5 bg-muted rounded-full overflow-hidden">
                  <motion.div
                    className={`h-full rounded-full ${bar.color}`}
                    initial={{ width: 0 }}
                    animate={{
                      width:
                        bar.total > 0
                          ? `${(bar.count / bar.total) * 100}%`
                          : "0%",
                    }}
                    transition={{ duration: 0.8, ease: "easeOut" }}
                  />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Management Tabs */}
      <Tabs defaultValue="buses" data-ocid="admin.tab">
        <TabsList>
          <TabsTrigger value="buses" data-ocid="admin.tab">
            <BusIcon className="w-4 h-4 mr-1.5" />
            Buses
          </TabsTrigger>
          <TabsTrigger value="routes" data-ocid="admin.tab">
            <MapPin className="w-4 h-4 mr-1.5" />
            Routes
          </TabsTrigger>
          <TabsTrigger value="stops" data-ocid="admin.tab">
            <MapPin className="w-4 h-4 mr-1.5" />
            Stops
          </TabsTrigger>
          <TabsTrigger value="roles" data-ocid="admin.tab">
            <Users className="w-4 h-4 mr-1.5" />
            Roles
          </TabsTrigger>
        </TabsList>

        {/* Buses tab */}
        <TabsContent value="buses" className="mt-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-3">
              <CardTitle className="text-base">Bus Fleet</CardTitle>
              <Button
                size="sm"
                onClick={() => setAddBusOpen(true)}
                data-ocid="buses.open_modal_button"
              >
                <Plus className="w-4 h-4 mr-1" /> Add Bus
              </Button>
            </CardHeader>
            <CardContent>
              {busesLoading ? (
                <div className="space-y-2" data-ocid="buses.loading_state">
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-12" />
                  ))}
                </div>
              ) : (
                <Table data-ocid="buses.table">
                  <TableHeader>
                    <TableRow>
                      <TableHead>Bus #</TableHead>
                      <TableHead>Route</TableHead>
                      <TableHead>Capacity</TableHead>
                      <TableHead>Crowd</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {allBuses.map((bus: Bus, i: number) => {
                      const route = MOCK_ROUTES.find(
                        (r) => r.id === bus.routeId,
                      );
                      return (
                        <TableRow
                          key={bus.id.toString()}
                          data-ocid={`buses.row.${i + 1}`}
                        >
                          <TableCell className="font-semibold">
                            {bus.number}
                          </TableCell>
                          <TableCell>
                            <span className="flex items-center gap-1.5">
                              <span
                                className="w-2.5 h-2.5 rounded-full"
                                style={{
                                  backgroundColor: route?.color ?? "#ccc",
                                }}
                              />
                              {route?.name ?? `Route ${bus.routeId}`}
                            </span>
                          </TableCell>
                          <TableCell>{bus.capacity.toString()}</TableCell>
                          <TableCell>
                            <CrowdBadge
                              level={bus.currentCrowdLevel}
                              size="sm"
                            />
                          </TableCell>
                          <TableCell>
                            <Badge
                              variant={
                                bus.status === BusStatus.active
                                  ? "default"
                                  : "secondary"
                              }
                              className="text-xs"
                            >
                              {bus.status}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-2">
                              <Button
                                variant="ghost"
                                size="sm"
                                data-ocid={`buses.edit_button.${i + 1}`}
                              >
                                <Edit className="w-3.5 h-3.5" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="text-destructive hover:text-destructive"
                                onClick={() => setDeleteBusId(bus.id)}
                                data-ocid={`buses.delete_button.${i + 1}`}
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Routes tab */}
        <TabsContent value="routes" className="mt-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-3">
              <CardTitle className="text-base">Routes</CardTitle>
              <Button size="sm" data-ocid="routes.open_modal_button">
                <Plus className="w-4 h-4 mr-1" /> Add Route
              </Button>
            </CardHeader>
            <CardContent>
              <Table data-ocid="routes.table">
                <TableHeader>
                  <TableRow>
                    <TableHead>Route</TableHead>
                    <TableHead>Color</TableHead>
                    <TableHead>Stops</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {MOCK_ROUTES.map((route, i) => (
                    <TableRow
                      key={route.id.toString()}
                      data-ocid={`routes.row.${i + 1}`}
                    >
                      <TableCell className="font-semibold">
                        {route.name}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <div
                            className="w-5 h-5 rounded"
                            style={{ backgroundColor: route.color }}
                          />
                          <span className="text-xs font-mono text-muted-foreground">
                            {route.color}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>{route.stops.length} stops</TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            data-ocid={`routes.edit_button.${i + 1}`}
                          >
                            <Edit className="w-3.5 h-3.5" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-destructive hover:text-destructive"
                            data-ocid={`routes.delete_button.${i + 1}`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Stops tab */}
        <TabsContent value="stops" className="mt-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-3">
              <CardTitle className="text-base">Bus Stops</CardTitle>
              <Button size="sm" data-ocid="stops.open_modal_button">
                <Plus className="w-4 h-4 mr-1" /> Add Stop
              </Button>
            </CardHeader>
            <CardContent>
              <Table data-ocid="stops.table">
                <TableHeader>
                  <TableRow>
                    <TableHead>Stop Name</TableHead>
                    <TableHead>Route</TableHead>
                    <TableHead>Order</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {MOCK_ROUTES.flatMap((route) =>
                    route.stops.map((stop, i) => (
                      <TableRow
                        key={stop.id.toString()}
                        data-ocid={`stops.row.${i + 1}`}
                      >
                        <TableCell className="font-semibold">
                          {stop.name}
                        </TableCell>
                        <TableCell>
                          <span className="flex items-center gap-1.5">
                            <span
                              className="w-2.5 h-2.5 rounded-full"
                              style={{ backgroundColor: route.color }}
                            />
                            {route.name}
                          </span>
                        </TableCell>
                        <TableCell>{stop.order.toString()}</TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              data-ocid={`stops.edit_button.${i + 1}`}
                            >
                              <Edit className="w-3.5 h-3.5" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-destructive hover:text-destructive"
                              data-ocid={`stops.delete_button.${i + 1}`}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    )),
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Roles tab */}
        <TabsContent value="roles" className="mt-4">
          <Card data-ocid="roles.card">
            <CardHeader>
              <CardTitle className="text-base">User Role Assignment</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4 max-w-md">
                <p className="text-sm text-muted-foreground">
                  Assign admin or driver roles to users by their Principal ID.
                </p>
                <div className="space-y-3">
                  <div>
                    <Label htmlFor="principal-input" className="text-xs">
                      Principal ID
                    </Label>
                    <Input
                      id="principal-input"
                      placeholder="aaaaa-bbbbb-ccccc-..."
                      className="mt-1 font-mono text-xs"
                      data-ocid="roles.input"
                    />
                  </div>
                  <div>
                    <Label className="text-xs">Role</Label>
                    <Select defaultValue="user">
                      <SelectTrigger className="mt-1" data-ocid="roles.select">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="admin">Admin</SelectItem>
                        <SelectItem value="user">User</SelectItem>
                        <SelectItem value="guest">Guest</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <Button className="w-full" data-ocid="roles.submit_button">
                    Assign Role
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Add Bus Dialog */}
      <Dialog open={addBusOpen} onOpenChange={setAddBusOpen}>
        <DialogContent data-ocid="addbus.dialog">
          <DialogHeader>
            <DialogTitle>Add New Bus</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div>
              <Label htmlFor="bus-number">Bus Number</Label>
              <Input
                id="bus-number"
                placeholder="e.g. B-401"
                value={newBus.number}
                onChange={(e) =>
                  setNewBus((p) => ({ ...p, number: e.target.value }))
                }
                className="mt-1"
                data-ocid="addbus.input"
              />
            </div>
            <div>
              <Label>Route</Label>
              <Select
                value={newBus.routeId}
                onValueChange={(v) => setNewBus((p) => ({ ...p, routeId: v }))}
              >
                <SelectTrigger className="mt-1" data-ocid="addbus.select">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {MOCK_ROUTES.map((r) => (
                    <SelectItem key={r.id.toString()} value={r.id.toString()}>
                      {r.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="bus-capacity">Capacity</Label>
              <Input
                id="bus-capacity"
                type="number"
                placeholder="45"
                value={newBus.capacity}
                onChange={(e) =>
                  setNewBus((p) => ({ ...p, capacity: e.target.value }))
                }
                className="mt-1"
                data-ocid="addbus.input"
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setAddBusOpen(false)}
              data-ocid="addbus.cancel_button"
            >
              Cancel
            </Button>
            <Button
              onClick={handleAddBus}
              disabled={addBus.isPending || !newBus.number}
              data-ocid="addbus.confirm_button"
            >
              {addBus.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Adding…
                </>
              ) : (
                "Add Bus"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete confirm */}
      <Dialog
        open={deleteBusId !== null}
        onOpenChange={(o) => !o && setDeleteBusId(null)}
      >
        <DialogContent data-ocid="deletebus.dialog">
          <DialogHeader>
            <DialogTitle>Confirm Deletion</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground py-2">
            Are you sure you want to remove this bus from the fleet? This action
            cannot be undone.
          </p>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDeleteBusId(null)}
              data-ocid="deletebus.cancel_button"
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDeleteBus}
              disabled={removeBus.isPending}
              data-ocid="deletebus.confirm_button"
            >
              {removeBus.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Removing…
                </>
              ) : (
                "Remove Bus"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
