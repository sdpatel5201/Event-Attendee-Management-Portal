import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { type InsertAttendee } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

export function useAttendees(eventId: number) {
  return useQuery({
    queryKey: [api.attendees.listByEvent.path, eventId],
    queryFn: async () => {
      const url = buildUrl(api.attendees.listByEvent.path, { id: eventId });
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch attendees");
      return api.attendees.listByEvent.responses[200].parse(await res.json());
    },
    enabled: !!eventId,
  });
}

export function useCreateAttendee() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ eventId, ...data }: InsertAttendee) => {
      const url = buildUrl(api.attendees.create.path, { id: eventId });
      // The schema omits eventId in the API input, but we need it for the URL
      const res = await fetch(url, {
        method: api.attendees.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      
      if (!res.ok) {
        if (res.status === 400) {
          const error = api.attendees.create.responses[400].parse(await res.json());
          throw new Error(error.message);
        }
        throw new Error("Failed to register attendee");
      }
      return api.attendees.create.responses[201].parse(await res.json());
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ 
        queryKey: [api.attendees.listByEvent.path, variables.eventId] 
      });
      toast({
        title: "Success",
        description: "Attendee registered successfully",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });
}

export function useDeleteAttendee() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ id, eventId }: { id: number; eventId: number }) => {
      const url = buildUrl(api.attendees.delete.path, { id });
      const res = await fetch(url, { 
        method: api.attendees.delete.method, 
        credentials: "include" 
      });
      
      if (!res.ok && res.status !== 404) {
        throw new Error("Failed to delete attendee");
      }
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ 
        queryKey: [api.attendees.listByEvent.path, variables.eventId] 
      });
      toast({
        title: "Success",
        description: "Attendee removed successfully",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });
}
