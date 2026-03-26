import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ArrowRight,
  Bus,
  CheckCircle,
  LayoutDashboard,
  MapPin,
  Shield,
  TrendingUp,
  User,
  Zap,
} from "lucide-react";
import { motion } from "motion/react";
import { BusStatus, CrowdLevel } from "../backend";
import { CrowdBadge } from "../components/CrowdBadge";
import type { Page } from "../components/Layout";
import { useAllBuses, useFleetStats } from "../hooks/useQueries";

interface Props {
  onNavigate: (page: Page) => void;
}

export function Home({ onNavigate }: Props) {
  const { data: buses, isLoading: busesLoading } = useAllBuses();
  const { data: stats } = useFleetStats();

  const activeBuses = buses?.filter((b) => b.status === BusStatus.active) ?? [];
  const lowCount =
    buses?.filter((b) => b.currentCrowdLevel === CrowdLevel.low).length ?? 0;
  const medCount =
    buses?.filter((b) => b.currentCrowdLevel === CrowdLevel.medium).length ?? 0;
  const highCount =
    buses?.filter((b) => b.currentCrowdLevel === CrowdLevel.high).length ?? 0;
  const totalBuses = Number(stats?.totalBuses ?? buses?.length ?? 8);
  const activeCount = Number(stats?.activeBuses ?? activeBuses.length);

  return (
    <div className="space-y-10">
      {/* Hero */}
      <section
        className="relative rounded-xl overflow-hidden bg-accent border border-border"
        data-ocid="hero.section"
      >
        <div className="absolute left-0 top-0 bottom-0 w-1 bg-primary rounded-l-xl" />
        <div className="text-center py-16 px-6">
          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-4xl md:text-5xl font-bold text-foreground mb-4 leading-tight"
          >
            Smart City Bus Network
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-muted-foreground text-base md:text-lg max-w-xl mx-auto mb-8"
          >
            Real-time crowd management and AI-powered route recommendations for
            a smarter transit experience.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="flex flex-col sm:flex-row gap-3 justify-center"
          >
            <Button
              size="lg"
              onClick={() => onNavigate("map")}
              data-ocid="hero.primary_button"
            >
              <MapPin className="w-4 h-4 mr-2" /> View Live Map
            </Button>
            <Button
              size="lg"
              variant="outline"
              onClick={() => onNavigate("driver")}
              data-ocid="hero.secondary_button"
            >
              <User className="w-4 h-4 mr-2" /> Driver Portal
            </Button>
          </motion.div>
        </div>
      </section>

      {/* Live Bus Network Status */}
      <section data-ocid="fleet.section">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-2xl font-bold">Live Bus Network Status</h2>
            <p className="text-muted-foreground text-sm mt-1">
              Real-time overview of the city bus fleet and crowd levels.
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onNavigate("map")}
            data-ocid="fleet.secondary_button"
          >
            View Full Map <ArrowRight className="w-3.5 h-3.5 ml-1" />
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Bus grid card */}
          <div className="md:col-span-2 bg-white rounded-xl border border-border shadow-card p-5">
            <h3 className="font-semibold text-sm mb-4 text-muted-foreground uppercase tracking-wide">
              Fleet Status
            </h3>
            {busesLoading ? (
              <div
                className="grid grid-cols-4 gap-2"
                data-ocid="fleet.loading_state"
              >
                {Array.from({ length: 8 }).map((_, i) => (
                  // biome-ignore lint/suspicious/noArrayIndexKey: static skeleton
                  <Skeleton key={i} className="h-16 rounded-lg" />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-4 gap-2">
                {(buses ?? []).slice(0, 8).map((bus, i) => (
                  <motion.div
                    key={bus.id.toString()}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: i * 0.05 }}
                    className={`rounded-lg border p-3 text-center cursor-pointer hover:shadow-md transition-shadow ${
                      bus.currentCrowdLevel === CrowdLevel.low
                        ? "border-green-200 bg-green-50"
                        : bus.currentCrowdLevel === CrowdLevel.medium
                          ? "border-amber-200 bg-amber-50"
                          : "border-red-200 bg-red-50"
                    }`}
                    data-ocid={`fleet.item.${i + 1}`}
                    onClick={() => onNavigate("map")}
                  >
                    <Bus className="w-5 h-5 mx-auto mb-1.5 text-foreground opacity-70" />
                    <div className="text-xs font-bold">{bus.number}</div>
                    <div
                      className={`w-2 h-2 rounded-full mx-auto mt-1 ${
                        bus.currentCrowdLevel === CrowdLevel.low
                          ? "bg-green-500"
                          : bus.currentCrowdLevel === CrowdLevel.medium
                            ? "bg-amber-500"
                            : "bg-red-500"
                      }`}
                    />
                  </motion.div>
                ))}
              </div>
            )}
          </div>

          {/* Stats card */}
          <div className="bg-white rounded-xl border border-border shadow-card p-5">
            <h3 className="font-semibold text-sm mb-4 text-muted-foreground uppercase tracking-wide">
              Current System Overview
            </h3>
            <div className="space-y-4">
              <div className="flex justify-between items-center py-2 border-b border-border">
                <span className="text-sm text-muted-foreground">
                  Total Buses
                </span>
                <span className="text-2xl font-bold text-foreground">
                  {totalBuses}
                </span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-border">
                <span className="text-sm text-muted-foreground">
                  Active Now
                </span>
                <span className="text-2xl font-bold text-primary">
                  {activeCount}
                </span>
              </div>
              <div className="space-y-2 pt-1">
                <div className="flex justify-between text-xs">
                  <CrowdBadge level={CrowdLevel.low} size="sm" />
                  <span className="font-semibold">{lowCount} buses</span>
                </div>
                <div className="flex justify-between text-xs">
                  <CrowdBadge level={CrowdLevel.medium} size="sm" />
                  <span className="font-semibold">{medCount} buses</span>
                </div>
                <div className="flex justify-between text-xs">
                  <CrowdBadge level={CrowdLevel.high} size="sm" />
                  <span className="font-semibold">{highCount} buses</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Feature cards */}
      <section data-ocid="features.section">
        <h2 className="text-2xl font-bold mb-6">Explore the Platform</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            {
              icon: <MapPin className="w-6 h-6" />,
              num: "01",
              title: "Passenger App",
              desc: "View live bus locations, crowd levels, and get AI-powered route recommendations to avoid crowded buses.",
              page: "map" as Page,
              cta: "View Live Map",
            },
            {
              icon: <User className="w-6 h-6" />,
              num: "02",
              title: "Driver Interface",
              desc: "Report real-time crowd levels, view your route's next stops, and keep passengers informed.",
              page: "driver" as Page,
              cta: "Driver Portal",
            },
            {
              icon: <LayoutDashboard className="w-6 h-6" />,
              num: "03",
              title: "Admin Dashboard",
              desc: "Manage the entire fleet, monitor analytics, assign roles, and optimize routes across the network.",
              page: "admin" as Page,
              cta: "Admin Dashboard",
            },
          ].map((item, i) => (
            <motion.div
              key={item.num}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              data-ocid={`features.card.${i + 1}`}
            >
              <Card className="h-full hover:shadow-modal transition-shadow">
                <CardContent className="p-6 flex flex-col h-full">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-lg bg-accent flex items-center justify-center text-primary">
                      {item.icon}
                    </div>
                    <span className="text-3xl font-bold text-border">
                      {item.num}
                    </span>
                  </div>
                  <h3 className="font-bold text-lg mb-2">{item.title}</h3>
                  <p className="text-sm text-muted-foreground flex-1 mb-5">
                    {item.desc}
                  </p>
                  <Button
                    className="w-full"
                    onClick={() => onNavigate(item.page)}
                    data-ocid={`features.primary_button.${i + 1}`}
                  >
                    {item.cta} <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section
        className="bg-white rounded-xl border border-border shadow-card p-8"
        data-ocid="howitworks.section"
      >
        <h2 className="text-2xl font-bold text-center mb-8">How It Works</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            {
              step: "1",
              title: "Check Crowds",
              desc: "Open the live map and see real-time crowd levels for every bus on every route - color coded for instant clarity.",
              icon: <TrendingUp className="w-5 h-5" />,
            },
            {
              step: "2",
              title: "Choose Your Route",
              desc: "Use AI-powered recommendations to find the least crowded bus that fits your schedule and destination.",
              icon: <MapPin className="w-5 h-5" />,
            },
            {
              step: "3",
              title: "Ride Comfortably",
              desc: "Board your recommended bus and enjoy a comfortable, crowd-aware journey across the smart city network.",
              icon: <CheckCircle className="w-5 h-5" />,
            },
          ].map((item, i) => (
            <motion.div
              key={item.step}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="flex flex-col items-center text-center"
              data-ocid={`howitworks.item.${i + 1}`}
            >
              <div className="w-12 h-12 rounded-full bg-primary flex items-center justify-center text-white font-bold text-lg mb-4">
                {item.step}
              </div>
              <h3 className="font-bold text-base mb-2">{item.title}</h3>
              <p className="text-sm text-muted-foreground">{item.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Key Benefits */}
      <section data-ocid="benefits.section">
        <h2 className="text-2xl font-bold mb-6">Key Benefits</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            {
              icon: <Zap className="w-5 h-5" />,
              title: "Real-Time Updates",
              desc: '"Every 30 seconds the system refreshes crowd data so passengers always have the latest information."',
            },
            {
              icon: <Shield className="w-5 h-5" />,
              title: "Decentralized & Secure",
              desc: '"Built on Internet Computer - no central server, tamper-proof data, and 100% uptime guaranteed."',
            },
            {
              icon: <TrendingUp className="w-5 h-5" />,
              title: "AI-Powered Insights",
              desc: '"Crowd prediction algorithms learn from historical patterns to recommend routes before peak hours."',
            },
          ].map((item, i) => (
            <Card
              key={item.title}
              className="hover:shadow-modal transition-shadow"
              data-ocid={`benefits.card.${i + 1}`}
            >
              <CardContent className="p-6">
                <div className="w-10 h-10 rounded-lg bg-accent flex items-center justify-center text-primary mb-4">
                  {item.icon}
                </div>
                <h3 className="font-bold mb-2">{item.title}</h3>
                <p className="text-sm text-muted-foreground italic">
                  {item.desc}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
