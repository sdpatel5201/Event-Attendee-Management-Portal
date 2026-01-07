import { Layout } from "@/components/Layout";
import { StatsCard } from "@/components/StatsCard";
import { useEvents } from "@/hooks/use-events";
import { Calendar, Users, MapPin, ArrowRight } from "lucide-react";
import { format } from "date-fns";
import { Link } from "wouter";
import { Skeleton } from "@/components/ui/skeleton";

export default function Dashboard() {
  const { data: events, isLoading } = useEvents();

  if (isLoading) {
    return (
      <Layout>
        <div className="space-y-8">
          <Skeleton className="h-10 w-48" />
          <div className="grid gap-6 md:grid-cols-3">
            {[1, 2, 3].map((i) => <Skeleton key={i} className="h-32 rounded-xl" />)}
          </div>
          <Skeleton className="h-64 rounded-xl" />
        </div>
      </Layout>
    );
  }

  const upcomingEvents = events?.filter(e => new Date(e.date) > new Date()) || [];
  const totalCapacity = events?.reduce((acc, curr) => acc + curr.capacity, 0) || 0;

  return (
    <Layout>
      <div className="mb-8">
        <h1 className="text-3xl font-bold font-display text-slate-900">Dashboard Overview</h1>
        <p className="text-slate-500 mt-2">Welcome back! Here's what's happening with your events.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-3 mb-10">
        <StatsCard
          title="Total Events"
          value={events?.length || 0}
          description="All time events created"
          icon={Calendar}
          trend="+12%"
        />
        <StatsCard
          title="Upcoming Events"
          value={upcomingEvents.length}
          description="Scheduled for the future"
          icon={MapPin}
        />
        <StatsCard
          title="Total Capacity"
          value={totalCapacity}
          description="Across all active events"
          icon={Users}
        />
      </div>

      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold font-display text-slate-900">Upcoming Events</h2>
          <Link href="/events" className="text-primary text-sm font-medium hover:underline flex items-center gap-1">
            View all <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {upcomingEvents.slice(0, 3).map((event) => (
            <Link key={event.id} href={`/events/${event.id}`}>
              <div className="bg-white border border-slate-200 rounded-xl p-6 hover:shadow-lg hover:border-primary/50 transition-all duration-300 cursor-pointer group">
                <div className="flex items-start justify-between mb-4">
                  <div className="p-3 bg-indigo-50 text-primary rounded-lg group-hover:bg-primary group-hover:text-white transition-colors duration-300">
                    <Calendar className="w-6 h-6" />
                  </div>
                  <span className="px-3 py-1 text-xs font-semibold bg-slate-100 text-slate-600 rounded-full">
                    {format(new Date(event.date), "MMM d")}
                  </span>
                </div>
                
                <h3 className="text-lg font-bold font-display text-slate-900 mb-2 group-hover:text-primary transition-colors">
                  {event.title}
                </h3>
                <p className="text-sm text-slate-500 line-clamp-2 mb-4">
                  {event.description}
                </p>
                
                <div className="flex items-center text-sm text-slate-400 gap-4">
                  <div className="flex items-center gap-1">
                    <MapPin className="w-4 h-4" />
                    <span>{event.location}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Users className="w-4 h-4" />
                    <span>{event.capacity} seats</span>
                  </div>
                </div>
              </div>
            </Link>
          ))}
          
          {upcomingEvents.length === 0 && (
            <div className="col-span-full py-12 text-center border-2 border-dashed border-slate-200 rounded-xl">
              <div className="bg-slate-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Calendar className="w-8 h-8 text-slate-400" />
              </div>
              <h3 className="text-lg font-medium text-slate-900">No upcoming events</h3>
              <p className="text-slate-500 mt-1 mb-4">Get started by creating your first event.</p>
              <Link href="/events">
                <span className="text-primary font-medium hover:underline cursor-pointer">Go to Events</span>
              </Link>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
