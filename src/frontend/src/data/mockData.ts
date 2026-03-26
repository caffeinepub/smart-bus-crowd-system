import { type Bus, BusStatus, CrowdLevel } from "../backend";

export interface MockRoute {
  id: bigint;
  name: string;
  color: string;
  stops: MockStop[];
}

export interface MockStop {
  id: bigint;
  name: string;
  x: number;
  y: number;
  lat: number;
  lng: number;
  order: bigint;
}

export const MOCK_ROUTES: MockRoute[] = [
  {
    id: 1n,
    name: "Chennai Express",
    color: "#1E6FB8",
    stops: [
      {
        id: 1n,
        name: "Chennai Central",
        x: 0,
        y: 0,
        lat: 13.0827,
        lng: 80.2707,
        order: 1n,
      },
      {
        id: 2n,
        name: "Tambaram",
        x: 0,
        y: 0,
        lat: 12.9249,
        lng: 80.1,
        order: 2n,
      },
      {
        id: 3n,
        name: "Chengalpattu",
        x: 0,
        y: 0,
        lat: 12.6924,
        lng: 79.9762,
        order: 3n,
      },
      {
        id: 4n,
        name: "Villupuram",
        x: 0,
        y: 0,
        lat: 11.9401,
        lng: 79.4861,
        order: 4n,
      },
      {
        id: 5n,
        name: "Cuddalore",
        x: 0,
        y: 0,
        lat: 11.7447,
        lng: 79.7689,
        order: 5n,
      },
    ],
  },
  {
    id: 2n,
    name: "Coimbatore Link",
    color: "#dc2626",
    stops: [
      {
        id: 6n,
        name: "Coimbatore",
        x: 0,
        y: 0,
        lat: 11.0168,
        lng: 76.9558,
        order: 1n,
      },
      {
        id: 7n,
        name: "Tiruppur",
        x: 0,
        y: 0,
        lat: 11.1075,
        lng: 77.3411,
        order: 2n,
      },
      {
        id: 8n,
        name: "Erode",
        x: 0,
        y: 0,
        lat: 11.341,
        lng: 77.7172,
        order: 3n,
      },
      {
        id: 9n,
        name: "Salem",
        x: 0,
        y: 0,
        lat: 11.6643,
        lng: 78.146,
        order: 4n,
      },
      {
        id: 10n,
        name: "Dharmapuri",
        x: 0,
        y: 0,
        lat: 12.1357,
        lng: 78.1602,
        order: 5n,
      },
    ],
  },
  {
    id: 3n,
    name: "South TN Loop",
    color: "#16a34a",
    stops: [
      {
        id: 11n,
        name: "Madurai",
        x: 0,
        y: 0,
        lat: 9.9252,
        lng: 78.1198,
        order: 1n,
      },
      {
        id: 12n,
        name: "Dindigul",
        x: 0,
        y: 0,
        lat: 10.3624,
        lng: 77.9695,
        order: 2n,
      },
      {
        id: 13n,
        name: "Trichy",
        x: 0,
        y: 0,
        lat: 10.7905,
        lng: 78.7047,
        order: 3n,
      },
      {
        id: 14n,
        name: "Thanjavur",
        x: 0,
        y: 0,
        lat: 10.7867,
        lng: 79.1378,
        order: 4n,
      },
      {
        id: 15n,
        name: "Kumbakonam",
        x: 0,
        y: 0,
        lat: 10.9602,
        lng: 79.3845,
        order: 5n,
      },
    ],
  },
];

export const MOCK_BUSES: Bus[] = [
  {
    id: 1n,
    number: "B-101",
    routeId: 1n,
    driverId: { toString: () => "aaaaa-bbbbb-ccccc-ddddd-eee" } as any,
    currentCrowdLevel: CrowdLevel.low,
    capacity: 45n,
    status: BusStatus.active,
  },
  {
    id: 2n,
    number: "B-102",
    routeId: 1n,
    driverId: { toString: () => "bbbbb-ccccc-ddddd-eeeee-fff" } as any,
    currentCrowdLevel: CrowdLevel.medium,
    capacity: 45n,
    status: BusStatus.active,
  },
  {
    id: 3n,
    number: "B-103",
    routeId: 1n,
    driverId: { toString: () => "ccccc-ddddd-eeeee-fffff-ggg" } as any,
    currentCrowdLevel: CrowdLevel.high,
    capacity: 45n,
    status: BusStatus.active,
  },
  {
    id: 4n,
    number: "B-201",
    routeId: 2n,
    driverId: { toString: () => "ddddd-eeeee-fffff-ggggg-hhh" } as any,
    currentCrowdLevel: CrowdLevel.low,
    capacity: 55n,
    status: BusStatus.active,
  },
  {
    id: 5n,
    number: "B-202",
    routeId: 2n,
    driverId: { toString: () => "eeeee-fffff-ggggg-hhhhh-iii" } as any,
    currentCrowdLevel: CrowdLevel.high,
    capacity: 55n,
    status: BusStatus.active,
  },
  {
    id: 6n,
    number: "B-301",
    routeId: 3n,
    driverId: { toString: () => "fffff-ggggg-hhhhh-iiiii-jjj" } as any,
    currentCrowdLevel: CrowdLevel.medium,
    capacity: 40n,
    status: BusStatus.active,
  },
  {
    id: 7n,
    number: "B-302",
    routeId: 3n,
    driverId: { toString: () => "ggggg-hhhhh-iiiii-jjjjj-kkk" } as any,
    currentCrowdLevel: CrowdLevel.low,
    capacity: 40n,
    status: BusStatus.active,
  },
  {
    id: 8n,
    number: "B-203",
    routeId: 2n,
    driverId: { toString: () => "hhhhh-iiiii-jjjjj-kkkkk-lll" } as any,
    currentCrowdLevel: CrowdLevel.medium,
    capacity: 55n,
    status: BusStatus.maintenance,
  },
];

export const CROWD_HISTORY = [
  { hour: "06:00", level: CrowdLevel.low },
  { hour: "08:00", level: CrowdLevel.high },
  { hour: "10:00", level: CrowdLevel.medium },
  { hour: "12:00", level: CrowdLevel.medium },
  { hour: "14:00", level: CrowdLevel.low },
  { hour: "16:00", level: CrowdLevel.high },
];
