import { db } from "./db";
import {
  events,
  attendees,
  type InsertEvent,
  type InsertAttendee,
  type Event,
  type Attendee
} from "@shared/schema";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  // Events
  getEvents(): Promise<Event[]>;
  getEvent(id: number): Promise<Event | undefined>;
  createEvent(event: InsertEvent): Promise<Event>;
  updateEvent(id: number, event: Partial<InsertEvent>): Promise<Event>;
  deleteEvent(id: number): Promise<void>;

  // Attendees
  getAttendeesByEventId(eventId: number): Promise<Attendee[]>;
  createAttendee(attendee: InsertAttendee): Promise<Attendee>;
  deleteAttendee(id: number): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  // Events
  async getEvents(): Promise<Event[]> {
    return await db.select().from(events).orderBy(desc(events.date));
  }

  async getEvent(id: number): Promise<Event | undefined> {
    const [event] = await db.select().from(events).where(eq(events.id, id));
    return event;
  }

  async createEvent(insertEvent: InsertEvent): Promise<Event> {
    const [event] = await db.insert(events).values(insertEvent).returning();
    return event;
  }

  async updateEvent(id: number, updates: Partial<InsertEvent>): Promise<Event> {
    const [updated] = await db
      .update(events)
      .set(updates)
      .where(eq(events.id, id))
      .returning();
    return updated;
  }

  async deleteEvent(id: number): Promise<void> {
    await db.delete(events).where(eq(events.id, id));
  }

  // Attendees
  async getAttendeesByEventId(eventId: number): Promise<Attendee[]> {
    return await db.select().from(attendees).where(eq(attendees.eventId, eventId));
  }

  async createAttendee(insertAttendee: InsertAttendee): Promise<Attendee> {
    const [attendee] = await db.insert(attendees).values(insertAttendee).returning();
    return attendee;
  }

  async deleteAttendee(id: number): Promise<void> {
    await db.delete(attendees).where(eq(attendees.id, id));
  }
}

export const storage = new DatabaseStorage();
