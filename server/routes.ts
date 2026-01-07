import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { insertEventSchema, insertAttendeeSchema } from "@shared/schema";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  // Events
  app.get(api.events.list.path, async (req, res) => {
    const events = await storage.getEvents();
    res.json(events);
  });

  app.get(api.events.get.path, async (req, res) => {
    const id = Number(req.params.id);
    const event = await storage.getEvent(id);
    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }
    res.json(event);
  });

  app.post(api.events.create.path, async (req, res) => {
    try {
      // Coerce date string to Date object
      const input = insertEventSchema.parse({
        ...req.body,
        date: new Date(req.body.date),
      });
      const event = await storage.createEvent(input);
      res.status(201).json(event);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  app.put(api.events.update.path, async (req, res) => {
    try {
      const id = Number(req.params.id);
      const existing = await storage.getEvent(id);
      if (!existing) {
        return res.status(404).json({ message: "Event not found" });
      }

      const input = insertEventSchema.partial().parse({
        ...req.body,
        date: req.body.date ? new Date(req.body.date) : undefined,
      });
      
      const updated = await storage.updateEvent(id, input);
      res.json(updated);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  app.delete(api.events.delete.path, async (req, res) => {
    const id = Number(req.params.id);
    const existing = await storage.getEvent(id);
    if (!existing) {
      return res.status(404).json({ message: "Event not found" });
    }
    await storage.deleteEvent(id);
    res.status(204).send();
  });

  // Attendees
  app.get(api.attendees.listByEvent.path, async (req, res) => {
    const id = Number(req.params.id);
    const existing = await storage.getEvent(id);
    if (!existing) {
      return res.status(404).json({ message: "Event not found" });
    }
    const attendees = await storage.getAttendeesByEventId(id);
    res.json(attendees);
  });

  app.post(api.attendees.create.path, async (req, res) => {
    try {
      const eventId = Number(req.params.id);
      const existing = await storage.getEvent(eventId);
      if (!existing) {
        return res.status(404).json({ message: "Event not found" });
      }

      const input = insertAttendeeSchema.omit({ eventId: true }).parse(req.body);
      const attendee = await storage.createAttendee({ ...input, eventId });
      res.status(201).json(attendee);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  app.delete(api.attendees.delete.path, async (req, res) => {
    const id = Number(req.params.id);
    await storage.deleteAttendee(id);
    res.status(204).send();
  });

  await seedDatabase();

  return httpServer;
}

async function seedDatabase() {
  const events = await storage.getEvents();
  if (events.length === 0) {
    const today = new Date();
    const nextWeek = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000);
    const nextMonth = new Date(today.getTime() + 30 * 24 * 60 * 60 * 1000);

    const event1 = await storage.createEvent({
      title: "Tech Conference 2024",
      description: "Annual tech gathering for developers and designers.",
      date: nextWeek,
      location: "Convention Center, SF",
      capacity: 500,
    });

    const event2 = await storage.createEvent({
      title: "Product Launch Workshop",
      description: "Learn how to launch your product successfully.",
      date: nextMonth,
      location: "Innovation Hub, NY",
      capacity: 50,
    });

    await storage.createAttendee({
      eventId: event1.id,
      name: "Alice Johnson",
      email: "alice@example.com",
    });

    await storage.createAttendee({
      eventId: event1.id,
      name: "Bob Smith",
      email: "bob@example.com",
    });
    
    await storage.createAttendee({
      eventId: event2.id,
      name: "Charlie Brown",
      email: "charlie@example.com",
    });
  }
}
