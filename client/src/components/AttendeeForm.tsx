import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertAttendeeSchema, type InsertAttendee } from "@shared/schema";
import { useCreateAttendee } from "@/hooks/use-attendees";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";

interface AttendeeFormProps {
  eventId: number;
  onSuccess?: () => void;
}

export function AttendeeForm({ eventId, onSuccess }: AttendeeFormProps) {
  const createMutation = useCreateAttendee();
  
  // Omit eventId from the form schema as it's passed implicitly
  const formSchema = insertAttendeeSchema.omit({ eventId: true });
  type FormData = { name: string; email: string };

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      email: "",
    },
  });

  async function onSubmit(data: FormData) {
    await createMutation.mutateAsync({ ...data, eventId });
    form.reset();
    onSuccess?.();
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Full Name</FormLabel>
              <FormControl>
                <Input placeholder="Jane Doe" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Email Address</FormLabel>
              <FormControl>
                <Input type="email" placeholder="jane@example.com" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <Button type="submit" disabled={createMutation.isPending} className="w-full">
          {createMutation.isPending ? "Registering..." : "Register Attendee"}
        </Button>
      </form>
    </Form>
  );
}
