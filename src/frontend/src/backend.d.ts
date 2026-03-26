import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface StopInput {
    lat: number;
    lng: number;
    order: bigint;
    name: string;
}
export interface RouteRecommendation {
    bus: Bus;
    crowdLevel: CrowdLevel;
    route: Route;
}
export interface Stop {
    id: bigint;
    lat: number;
    lng: number;
    order: bigint;
    name: string;
}
export interface FleetOverviewStats {
    activeBuses: bigint;
    totalBuses: bigint;
    averageCrowdLevelPerRoute: Array<[bigint, number]>;
}
export interface BusInput {
    status: BusStatus;
    driverId: Principal;
    routeId: bigint;
    number: string;
    capacity: bigint;
}
export interface Bus {
    id: bigint;
    status: BusStatus;
    driverId: Principal;
    currentCrowdLevel: CrowdLevel;
    routeId: bigint;
    number: string;
    capacity: bigint;
}
export interface RouteInput {
    name: string;
    color: string;
    stops: Array<bigint>;
}
export interface UserProfile {
    name: string;
}
export interface Route {
    id: bigint;
    name: string;
    color: string;
    stops: Array<bigint>;
}
export enum BusStatus {
    active = "active",
    inactive = "inactive",
    maintenance = "maintenance"
}
export enum CrowdLevel {
    low = "low",
    high = "high",
    medium = "medium"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addBus(busInput: BusInput): Promise<bigint>;
    addRoute(routeInput: RouteInput): Promise<bigint>;
    addStop(stopInput: StopInput): Promise<bigint>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    getAllBusesWithCrowdStatus(): Promise<Array<Bus>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getDriverBus(driverId: Principal): Promise<Bus | null>;
    getFleetOverviewStats(): Promise<FleetOverviewStats>;
    getNextStops(busId: bigint): Promise<Array<Stop>>;
    getRouteRecommendations(routeId: bigint): Promise<RouteRecommendation | null>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    removeBus(busId: bigint): Promise<void>;
    removeRoute(routeId: bigint): Promise<void>;
    removeStop(stopId: bigint): Promise<void>;
    reportCrowdLevel(busId: bigint, level: CrowdLevel): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    updateBus(busId: bigint, busInput: BusInput): Promise<void>;
    updateRoute(routeId: bigint, routeInput: RouteInput): Promise<void>;
    updateStop(stopId: bigint, stopInput: StopInput): Promise<void>;
}
