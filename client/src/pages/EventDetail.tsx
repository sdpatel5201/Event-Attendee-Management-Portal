import { Layout } from "@/components/Layout";
import { useEvent } from "@/hooks/use-events";
import { useAttendees, useDeleteAttendee } from "@/hooks/use-attendees";
import { useRoute } from "wouter";
import { Skeleton } from "@/components/ui/skeleton";
import { Calendar, MapPin, Users, Mail, User, Trash2, ArrowLeft } from "lucide-react";
import { format } from "date-fns";
import { Link } from "wouter";
import { AttendeeForm } from "@/components/AttendeeForm";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useState } from "react";

export default function EventDetail() {
  const [, params] = useRoute("/events/:id");
  const id = params ? parseInt(params.id) : 0;
  
  const { data: event, isLoading: eventLoading } = useEvent(id);
  const { data: attendees, isLoading: attendeesLoading } = useAttendees(id);
  const deleteAttendeeMutation = useDeleteAttendee();
  const [openRegister, setOpenRegister] = useState(false);

  if (eventLoading || attendeesLoading) {
    return (
      <Layout>
        <div className="space-y-8">
          <Skeleton className="h-8 w-32" />
          <Skeleton className="h-64 rounded-xl" />
          <Skeleton className="h-96 rounded-xl" />
        </div>
      </Layout>
    );
  }

  if (!event) {
    return (
      <Layout>
        <div className="flex flex-col items-center justify-center py-24">
          <h2 className="text-2xl font-bold text-slate-900">Event Not Found</h2>
          <Link href="/events" className="text-primary mt-4 hover:underline">Return to Events</Link>
        </div>
      </Layout>
    );
  }

  const isFull = (attendees?.length || 0) >= event.capacity;

  return (
    <Layout>
      <div className="mb-6">
        <Link href="/events" className="inline-flex items-center text-slate-500 hover:text-slate-900 transition-colors mb-4 text-sm font-medium">
          <ArrowLeft className="w-4 h-4 mr-1" /> Back to Events
        </Link>
        <h1 className="text-3xl font-bold font-display text-slate-900">{event.title}</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content - Attendees List */}
        <div className="lg:col-span-2 space-y-8">
          <Card className="border-slate-200 shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <div>
                <CardTitle>Registered Attendees</CardTitle>
                <CardDescription>
                  Manage the guest list for this event
                </CardDescription>
              </div>
              <Dialog open={openRegister} onOpenChange={setOpenRegister}>
                <DialogTrigger asChild>
                  <Button disabled={isFull}>
                    {isFull ? "Event Full" : "Register Attendee"}
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Register New Attendee</DialogTitle>
                  </DialogHeader>
                  <AttendeeForm eventId={id} onSuccess={() => setOpenRegister(false)} />
                </DialogContent>
              </Dialog>
            </CardHeader>
            <CardContent>
              {attendees && attendees.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead className="text-right">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {attendees.map((attendee) => (
                      <TableRow key={attendee.id}>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500">
                              <User className="w-4 h-4" />
                            </div>
                            <span className="font-medium text-slate-900">{attendee.name}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center text-slate-500">
                            <Mail className="w-3 h-3 mr-2" />
                            {attendee.email}
                          </div>
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="text-slate-400 hover:text-red-600 hover:bg-red-50"
                            onClick={() => deleteAttendeeMutation.mutate({ id: attendee.id, eventId: id })}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <div className="text-center py-12 border-2 border-dashed border-slate-100 rounded-lg">
                  <div className="bg-slate-50 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3">
                    <Users className="w-6 h-6 text-slate-400" />
                  </div>
                  <h3 className="text-sm font-medium text-slate-900">No attendees yet</h3>
                  <p className="text-sm text-slate-500 mt-1">Register the first attendee to get started.</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Sidebar Info Card */}
        <div className="space-y-6">
          <Card className="border-slate-200 shadow-sm bg-slate-900 text-white">
            <CardContent className="p-6 space-y-6">
              <div>
                <h3 className="text-sm font-medium text-slate-400 uppercase tracking-wider mb-4">Event Details</h3>
                <div className="space-y-4">
                  <div className="flex items-start gap-3">
                    <Calendar className="w-5 h-5 text-indigo-400 shrink-0" />
                    <div>
                      <p className="font-medium text-white">{format(new Date(event.date), "EEEE, MMMM do, yyyy")}</p>
                      <p className="text-sm text-slate-400">{format(new Date(event.date), "h:mm a")}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <MapPin className="w-5 h-5 text-indigo-400 shrink-0" />
                    <p className="font-medium text-white">{event.location}</p>
                  </div>
                  <div className="flex items-start gap-3">
                    <Users className="w-5 h-5 text-indigo-400 shrink-0" />
                    <div>
                      <div className="flex items-baseline gap-2">
                        <span className="text-2xl font-bold font-display">{attendees?.length || 0}</span>
                        <span className="text-slate-400">/ {event.capacity}</span>
                      </div>
                      <div className="w-full bg-slate-800 rounded-full h-1.5 mt-2">
                        <div 
                          className="bg-indigo-500 h-1.5 rounded-full transition-all duration-500"
                          style={{ width: `${Math.min(100, ((attendees?.length || 0) / event.capacity) * 100)}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-6 border-t border-slate-800">
                <h3 className="text-sm font-medium text-slate-400 uppercase tracking-wider mb-2">About</h3>
                <p className="text-slate-300 leading-relaxed text-sm">
                  {event.description}
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
}
