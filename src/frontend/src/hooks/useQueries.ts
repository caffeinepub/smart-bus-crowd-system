import type { Principal } from "@icp-sdk/core/principal";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type {
  BusInput,
  CrowdLevel,
  RouteInput,
  StopInput,
  UserRole,
} from "../backend";
import { MOCK_BUSES } from "../data/mockData";
import { useActor } from "./useActor";
import { useInternetIdentity } from "./useInternetIdentity";

export function useAllBuses() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["buses"],
    queryFn: async () => {
      if (!actor) return MOCK_BUSES;
      try {
        const result = await actor.getAllBusesWithCrowdStatus();
        return result.length > 0 ? result : MOCK_BUSES;
      } catch {
        return MOCK_BUSES;
      }
    },
    enabled: !isFetching,
    staleTime: 30_000,
    refetchInterval: 30_000,
  });
}

export function useFleetStats() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["fleetStats"],
    queryFn: async () => {
      if (!actor) return null;
      try {
        return await actor.getFleetOverviewStats();
      } catch {
        return null;
      }
    },
    enabled: !isFetching,
    staleTime: 30_000,
    refetchInterval: 30_000,
  });
}

export function useDriverBus() {
  const { actor, isFetching } = useActor();
  const { identity } = useInternetIdentity();
  return useQuery({
    queryKey: ["driverBus", identity?.getPrincipal().toString()],
    queryFn: async () => {
      if (!actor || !identity) return null;
      try {
        return await actor.getDriverBus(identity.getPrincipal() as Principal);
      } catch {
        return null;
      }
    },
    enabled: !isFetching && !!identity,
  });
}

export function useNextStops(busId: bigint | null) {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["nextStops", busId?.toString()],
    queryFn: async () => {
      if (!actor || busId === null) return [];
      try {
        return await actor.getNextStops(busId);
      } catch {
        return [];
      }
    },
    enabled: !isFetching && busId !== null,
  });
}

export function useRouteRecommendation(routeId: bigint | null) {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["routeRec", routeId?.toString()],
    queryFn: async () => {
      if (!actor || routeId === null) return null;
      try {
        return await actor.getRouteRecommendations(routeId);
      } catch {
        return null;
      }
    },
    enabled: !isFetching && routeId !== null,
  });
}

export function useIsAdmin() {
  const { actor, isFetching } = useActor();
  const { identity } = useInternetIdentity();
  return useQuery({
    queryKey: ["isAdmin", identity?.getPrincipal().toString()],
    queryFn: async () => {
      if (!actor || !identity) return false;
      try {
        return await actor.isCallerAdmin();
      } catch {
        return false;
      }
    },
    enabled: !isFetching && !!identity,
  });
}

export function useUserRole() {
  const { actor, isFetching } = useActor();
  const { identity } = useInternetIdentity();
  return useQuery({
    queryKey: ["userRole", identity?.getPrincipal().toString()],
    queryFn: async () => {
      if (!actor || !identity) return null;
      try {
        return await actor.getCallerUserRole();
      } catch {
        return null;
      }
    },
    enabled: !isFetching && !!identity,
  });
}

export function useReportCrowdLevel() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      busId,
      level,
    }: { busId: bigint; level: CrowdLevel }) => {
      if (!actor) throw new Error("Not connected");
      await actor.reportCrowdLevel(busId, level);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["buses"] });
      qc.invalidateQueries({ queryKey: ["driverBus"] });
    },
  });
}

export function useAddBus() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: BusInput) => {
      if (!actor) throw new Error("Not connected");
      return actor.addBus(input);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["buses"] }),
  });
}

export function useUpdateBus() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, input }: { id: bigint; input: BusInput }) => {
      if (!actor) throw new Error("Not connected");
      await actor.updateBus(id, input);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["buses"] }),
  });
}

export function useRemoveBus() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error("Not connected");
      await actor.removeBus(id);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["buses"] }),
  });
}

export function useAddRoute() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: RouteInput) => {
      if (!actor) throw new Error("Not connected");
      return actor.addRoute(input);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["buses"] }),
  });
}

export function useRemoveRoute() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error("Not connected");
      await actor.removeRoute(id);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["buses"] }),
  });
}

export function useAddStop() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: StopInput) => {
      if (!actor) throw new Error("Not connected");
      return actor.addStop(input);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["buses"] }),
  });
}

export function useRemoveStop() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error("Not connected");
      await actor.removeStop(id);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["buses"] }),
  });
}

export function useAssignRole() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ user, role }: { user: Principal; role: UserRole }) => {
      if (!actor) throw new Error("Not connected");
      await actor.assignCallerUserRole(user, role);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["isAdmin"] }),
  });
}
