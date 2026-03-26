import Time "mo:core/Time";
import Order "mo:core/Order";
import Array "mo:core/Array";
import Map "mo:core/Map";
import Nat "mo:core/Nat";
import Runtime "mo:core/Runtime";
import Iter "mo:core/Iter";
import Text "mo:core/Text";
import List "mo:core/List";
import Float "mo:core/Float";
import Principal "mo:core/Principal";
import AccessControl "authorization/access-control";
import MixinAuthorization "authorization/MixinAuthorization";

actor {
  // Access control
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // Types
  type Bus = {
    id : Nat;
    number : Text;
    routeId : Nat;
    driverId : Principal;
    currentCrowdLevel : CrowdLevel;
    capacity : Nat;
    status : BusStatus;
  };

  type Route = {
    id : Nat;
    name : Text;
    stops : [Nat];
    color : Text;
  };

  type Stop = {
    id : Nat;
    name : Text;
    lat : Float;
    lng : Float;
    order : Nat;
  };

  type CrowdReport = {
    busId : Nat;
    level : CrowdLevel;
    timestamp : Time.Time;
  };

  type CrowdLevel = {
    #low;
    #medium;
    #high;
  };

  module CrowdLevel {
    public func compare(crowdLevel1 : CrowdLevel, crowdLevel2 : CrowdLevel) : Order.Order {
      switch (crowdLevel1, crowdLevel2) {
        case (#low, #low) { #equal };
        case (#low, _) { #less };
        case (#medium, #low) { #greater };
        case (#medium, #medium) { #equal };
        case (#medium, #high) { #less };
        case (#high, #high) { #equal };
        case (#high, _) { #greater };
      };
    };
  };

  type BusStatus = {
    #active;
    #inactive;
    #maintenance;
  };

  type RouteRecommendation = {
    bus : Bus;
    route : Route;
    crowdLevel : CrowdLevel;
  };

  type FleetOverviewStats = {
    totalBuses : Nat;
    activeBuses : Nat;
    averageCrowdLevelPerRoute : [(Nat, Float)];
  };

  type BusInput = {
    number : Text;
    routeId : Nat;
    driverId : Principal;
    capacity : Nat;
    status : BusStatus;
  };

  type RouteInput = {
    name : Text;
    stops : [Nat];
    color : Text;
  };

  type StopInput = {
    name : Text;
    lat : Float;
    lng : Float;
    order : Nat;
  };

  type UserProfile = {
    name : Text;
  };

  // Persistent State
  let buses = Map.empty<Nat, Bus>();
  let routes = Map.empty<Nat, Route>();
  let stops = Map.empty<Nat, Stop>();
  let crowdReports = Map.empty<Nat, CrowdReport>();
  let userProfiles = Map.empty<Principal, UserProfile>();
  var nextBusId = 1;
  var nextRouteId = 1;
  var nextStopId = 1;

  // User Profile Management
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Admin CRUD operations
  public shared ({ caller }) func addBus(busInput : BusInput) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can perform this action");
    };

    let bus : Bus = {
      id = nextBusId;
      number = busInput.number;
      routeId = busInput.routeId;
      driverId = busInput.driverId;
      currentCrowdLevel = #low;
      capacity = busInput.capacity;
      status = busInput.status;
    };

    buses.add(nextBusId, bus);
    nextBusId += 1;
    bus.id;
  };

  public shared ({ caller }) func updateBus(busId : Nat, busInput : BusInput) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can perform this action");
    };

    switch (buses.get(busId)) {
      case (null) { Runtime.trap("Bus not found") };
      case (?existingBus) {
        let updatedBus : Bus = {
          existingBus with
          number = busInput.number;
          routeId = busInput.routeId;
          driverId = busInput.driverId;
          capacity = busInput.capacity;
          status = busInput.status;
        };
        buses.add(busId, updatedBus);
      };
    };
  };

  public shared ({ caller }) func removeBus(busId : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can perform this action");
    };
    if (not buses.containsKey(busId)) {
      Runtime.trap("Bus not found");
    };
    buses.remove(busId);
  };

  public shared ({ caller }) func addRoute(routeInput : RouteInput) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can perform this action");
    };

    let route : Route = {
      id = nextRouteId;
      name = routeInput.name;
      stops = routeInput.stops;
      color = routeInput.color;
    };

    routes.add(nextRouteId, route);
    nextRouteId += 1;
    route.id;
  };

  public shared ({ caller }) func updateRoute(routeId : Nat, routeInput : RouteInput) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can perform this action");
    };

    switch (routes.get(routeId)) {
      case (null) { Runtime.trap("Route not found") };
      case (?existingRoute) {
        let updatedRoute : Route = {
          existingRoute with
          name = routeInput.name;
          stops = routeInput.stops;
          color = routeInput.color;
        };
        routes.add(routeId, updatedRoute);
      };
    };
  };

  public shared ({ caller }) func removeRoute(routeId : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can perform this action");
    };
    if (not routes.containsKey(routeId)) {
      Runtime.trap("Route not found");
    };
    routes.remove(routeId);
  };

  public shared ({ caller }) func addStop(stopInput : StopInput) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can perform this action");
    };

    let stop : Stop = {
      id = nextStopId;
      name = stopInput.name;
      lat = stopInput.lat;
      lng = stopInput.lng;
      order = stopInput.order;
    };

    stops.add(nextStopId, stop);
    nextStopId += 1;
    stop.id;
  };

  public shared ({ caller }) func updateStop(stopId : Nat, stopInput : StopInput) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can perform this action");
    };

    switch (stops.get(stopId)) {
      case (null) { Runtime.trap("Stop not found") };
      case (?existingStop) {
        let updatedStop : Stop = {
          existingStop with
          name = stopInput.name;
          lat = stopInput.lat;
          lng = stopInput.lng;
          order = stopInput.order;
        };
        stops.add(stopId, updatedStop);
      };
    };
  };

  public shared ({ caller }) func removeStop(stopId : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can perform this action");
    };
    if (not stops.containsKey(stopId)) {
      Runtime.trap("Stop not found");
    };
    stops.remove(stopId);
  };

  // Driver operations
  public shared ({ caller }) func reportCrowdLevel(busId : Nat, level : CrowdLevel) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only drivers can perform this action");
    };

    switch (buses.get(busId)) {
      case (null) { Runtime.trap("Bus not found") };
      case (?bus) {
        if (bus.driverId != caller) {
          Runtime.trap("You are not assigned to this bus");
        };

        let report : CrowdReport = {
          busId;
          level;
          timestamp = Time.now();
        };

        crowdReports.add(busId, report);
        let updatedBus : Bus = { bus with currentCrowdLevel = level };
        buses.add(busId, updatedBus);
      };
    };
  };

  public query ({ caller }) func getDriverBus(driverId : Principal) : async ?Bus {
    if (caller != driverId and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own assigned bus");
    };
    buses.values().find(func(b) { b.driverId == driverId });
  };

  public query ({ caller }) func getNextStops(busId : Nat) : async [Stop] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only drivers can view next stops");
    };

    switch (buses.get(busId)) {
      case (null) { Runtime.trap("Bus not found") };
      case (?bus) {
        if (bus.driverId != caller and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("You are not assigned to this bus");
        };

        switch (routes.get(bus.routeId)) {
          case (null) { Runtime.trap("Route not found") };
          case (?route) {
            let nextStops = List.empty<Stop>();
            for (stopId in route.stops.values()) {
              switch (stops.get(stopId)) {
                case (null) {};
                case (?stop) { nextStops.add(stop) };
              };
            };
            nextStops.toArray();
          };
        };
      };
    };
  };

  // Passenger operations (public access - no auth required)
  public query ({ caller }) func getAllBusesWithCrowdStatus() : async [Bus] {
    buses.values().toArray();
  };

  public query ({ caller }) func getRouteRecommendations(routeId : Nat) : async ?RouteRecommendation {
    var leastCrowdedBus : ?Bus = null;

    buses.values().forEach(func(bus) {
      if (bus.routeId == routeId) {
        switch (leastCrowdedBus) {
          case (null) { leastCrowdedBus := ?bus };
          case (?currentLC) {
            if (CrowdLevel.compare(bus.currentCrowdLevel, currentLC.currentCrowdLevel) == #less) {
              leastCrowdedBus := ?bus;
            };
          };
        };
      };
    });

    switch (leastCrowdedBus) {
      case (null) { null };
      case (?bus) {
        switch (routes.get(routeId)) {
          case (null) { null };
          case (?route) {
            ?{
              bus;
              route;
              crowdLevel = bus.currentCrowdLevel;
            };
          };
        };
      };
    };
  };

  // Analytics (public access - no auth required)
  public query ({ caller }) func getFleetOverviewStats() : async FleetOverviewStats {
    let busArray = buses.values().toArray();
    let totalBuses = busArray.size();
    let activeBuses = busArray.filter(func(b) { b.status == #active }).size();

    let routeAvgCrowd = List.empty<(Nat, Float)>();

    for ((routeId, route) in routes.entries()) {
      let routeBuses = buses.values().toArray().filter(func(b) { b.routeId == routeId });
      if (routeBuses.size() > 0) {
        var sum = 0;
        routeBuses.forEach(
          func(bus) {
            sum += switch (bus.currentCrowdLevel) {
              case (#low) { 1 };
              case (#medium) { 2 };
              case (#high) { 3 };
            };
          }
        );
        let avg = if (routeBuses.size() > 0) { sum / routeBuses.size() } else { 0 };
        routeAvgCrowd.add((routeId, avg.toFloat()));
      };
    };

    {
      totalBuses;
      activeBuses;
      averageCrowdLevelPerRoute = routeAvgCrowd.toArray();
    };
  };
};
