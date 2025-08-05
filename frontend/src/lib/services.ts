import { db } from './database';
import { users, students, leads, classes, classEnrollments, classAttendance, dojos } from './schema';
import type { User, Lead, Student, Class, ClassEnrollment, ClassAttendance, Dojo } from './schema';
import { eq, desc, count } from 'drizzle-orm';

// Users service
export class UsersService {
  static async getAll(): Promise<User[]> {
    return await db.select().from(users).orderBy(desc(users.createdAt));
  }

  static async getById(id: string): Promise<User | null> {
    const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
    return result[0] || null;
  }

  static async getByEmail(email: string): Promise<User | null> {
    const result = await db.select().from(users).where(eq(users.email, email)).limit(1);
    return result[0] || null;
  }
}

// Dojos service
export class DojosService {
  static async getAll(): Promise<Dojo[]> {
    return await db.select().from(dojos).orderBy(dojos.name);
  }

  static async getById(id: string): Promise<Dojo | null> {
    const result = await db.select().from(dojos).where(eq(dojos.id, id)).limit(1);
    return result[0] || null;
  }

  static async getActiveDojos(): Promise<Dojo[]> {
    return await db.select().from(dojos).where(eq(dojos.isActive, true)).orderBy(dojos.name);
  }

  static async getByCity(city: string): Promise<Dojo[]> {
    return await db.select().from(dojos).where(eq(dojos.city, city)).orderBy(dojos.name);
  }

  static async getByMartialArtsStyle(style: string): Promise<Dojo[]> {
    return await db.select().from(dojos).where(eq(dojos.martialArtsStyle, style)).orderBy(dojos.name);
  }

  static async getTotalCount(): Promise<number> {
    const result = await db.select({ count: count() }).from(dojos);
    return result[0]?.count || 0;
  }

  static async getActiveCount(): Promise<number> {
    const result = await db.select({ count: count() }).from(dojos).where(eq(dojos.isActive, true));
    return result[0]?.count || 0;
  }

  // Get dojo with statistics (students, classes, leads count)
  static async getDojoWithStats(id: string) {
    const dojo = await this.getById(id);
    if (!dojo) return null;

    const [studentCount, classCount, leadCount] = await Promise.all([
      db.select({ count: count() }).from(students).where(eq(students.dojoId, id)),
      db.select({ count: count() }).from(classes).where(eq(classes.dojoId, id)),
      db.select({ count: count() }).from(leads).where(eq(leads.dojoId, id)),
    ]);

    return {
      ...dojo,
      stats: {
        students: studentCount[0]?.count || 0,
        classes: classCount[0]?.count || 0,
        leads: leadCount[0]?.count || 0,
      },
    };
  }
}

// Leads service
export class LeadsService {
  static async getAll(): Promise<Lead[]> {
    return await db.select().from(leads).orderBy(desc(leads.createdAt));
  }

  static async getById(id: string): Promise<Lead | null> {
    const result = await db.select().from(leads).where(eq(leads.id, id)).limit(1);
    return result[0] || null;
  }

  static async getByStatus(status: string): Promise<Lead[]> {
    return await db.select().from(leads).where(eq(leads.status, status)).orderBy(desc(leads.createdAt));
  }

  static async getRecentLeads(limit: number = 10): Promise<Lead[]> {
    return await db.select().from(leads).orderBy(desc(leads.createdAt)).limit(limit);
  }

  static async getLeadStats() {
    const totalLeads = await db.select({ count: count() }).from(leads);
    const newLeads = await db.select({ count: count() }).from(leads).where(eq(leads.status, 'new'));
    const contactedLeads = await db.select({ count: count() }).from(leads).where(eq(leads.status, 'contacted'));
    const trialScheduled = await db.select({ count: count() }).from(leads).where(eq(leads.status, 'trial_scheduled'));
    const enrolled = await db.select({ count: count() }).from(leads).where(eq(leads.status, 'enrolled'));

    return {
      total: totalLeads[0]?.count || 0,
      new: newLeads[0]?.count || 0,
      contacted: contactedLeads[0]?.count || 0,
      trialScheduled: trialScheduled[0]?.count || 0,
      enrolled: enrolled[0]?.count || 0,
    };
  }
}

// Students service
export class StudentsService {
  static async getAll(): Promise<Student[]> {
    return await db.select().from(students).orderBy(desc(students.createdAt));
  }

  static async getById(id: string): Promise<Student | null> {
    const result = await db.select().from(students).where(eq(students.id, id)).limit(1);
    return result[0] || null;
  }

  static async getByStatus(status: string): Promise<Student[]> {
    return await db.select().from(students).where(eq(students.status, status)).orderBy(desc(students.createdAt));
  }

  static async getActiveStudents(): Promise<Student[]> {
    return await db.select().from(students).where(eq(students.status, 'active')).orderBy(desc(students.createdAt));
  }

  static async getTotalCount(): Promise<number> {
    const result = await db.select({ count: count() }).from(students);
    return result[0]?.count || 0;
  }

  static async getActiveCount(): Promise<number> {
    const result = await db.select({ count: count() }).from(students).where(eq(students.status, 'active'));
    return result[0]?.count || 0;
  }

  // API methods for backend integration
  static async createStudent(studentData: Partial<Student>): Promise<Student> {
    const response = await fetch('/api/students', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(studentData),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to create student');
    }

    const result = await response.json();
    return result.student;
  }

  static async fetchStudentsFromAPI(): Promise<Student[]> {
    const response = await fetch('/api/students');
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to fetch students');
    }

    const result = await response.json();
    return result.students;
  }

  static async updateStudent(id: string, studentData: Partial<Student>): Promise<Student> {
    const response = await fetch(`/api/students/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(studentData),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to update student');
    }

    const result = await response.json();
    return result.student;
  }
}

// Classes service
export class ClassesService {
  static async getAll(): Promise<Class[]> {
    return await db.select().from(classes).orderBy(classes.dayOfWeek, classes.startTime);
  }

  static async getById(id: string): Promise<Class | null> {
    const result = await db.select().from(classes).where(eq(classes.id, id)).limit(1);
    return result[0] || null;
  }

  static async getActiveClasses(): Promise<Class[]> {
    return await db.select().from(classes).where(eq(classes.isActive, true)).orderBy(classes.dayOfWeek, classes.startTime);
  }

  static async getTotalCount(): Promise<number> {
    const result = await db.select({ count: count() }).from(classes);
    return result[0]?.count || 0;
  }

  static async getActiveCount(): Promise<number> {
    const result = await db.select({ count: count() }).from(classes).where(eq(classes.isActive, true));
    return result[0]?.count || 0;
  }
}

// Class Enrollments service
export class ClassEnrollmentsService {
  static async getAll(): Promise<ClassEnrollment[]> {
    return await db.select().from(classEnrollments).orderBy(desc(classEnrollments.createdAt));
  }

  static async getByStudentId(studentId: string): Promise<ClassEnrollment[]> {
    return await db.select().from(classEnrollments).where(eq(classEnrollments.studentId, studentId));
  }

  static async getByClassId(classId: string): Promise<ClassEnrollment[]> {
    return await db.select().from(classEnrollments).where(eq(classEnrollments.classId, classId));
  }

  static async getActiveEnrollments(): Promise<ClassEnrollment[]> {
    return await db.select().from(classEnrollments).where(eq(classEnrollments.status, 'active'));
  }
}

// Class Attendance service
export class ClassAttendanceService {
  static async getAll(): Promise<ClassAttendance[]> {
    return await db.select().from(classAttendance).orderBy(desc(classAttendance.attendanceDate));
  }

  static async getByStudentId(studentId: string): Promise<ClassAttendance[]> {
    return await db.select().from(classAttendance).where(eq(classAttendance.studentId, studentId));
  }

  static async getByClassId(classId: string): Promise<ClassAttendance[]> {
    return await db.select().from(classAttendance).where(eq(classAttendance.classId, classId));
  }

  static async getByDate(date: string): Promise<ClassAttendance[]> {
    return await db.select().from(classAttendance).where(eq(classAttendance.attendanceDate, date));
  }

  static async getTodaysAttendance(): Promise<ClassAttendance[]> {
    const today = new Date().toISOString().split('T')[0];
    return await db.select().from(classAttendance).where(eq(classAttendance.attendanceDate, today));
  }
}

// Dashboard service for summary statistics
export class DashboardService {
  static async getStats() {
    const [totalStudents, activeStudents, totalClasses, activeClasses, leadStats] = await Promise.all([
      StudentsService.getTotalCount(),
      StudentsService.getActiveCount(),
      ClassesService.getTotalCount(),
      ClassesService.getActiveCount(),
      LeadsService.getLeadStats(),
    ]);

    return {
      students: {
        total: totalStudents,
        active: activeStudents,
      },
      classes: {
        total: totalClasses,
        active: activeClasses,
      },
      leads: leadStats,
    };
  }

  static async getRecentActivity() {
    const [recentLeads, recentStudents, todaysAttendance] = await Promise.all([
      LeadsService.getRecentLeads(5),
      db.select().from(students).orderBy(desc(students.createdAt)).limit(5),
      ClassAttendanceService.getTodaysAttendance(),
    ]);

    return {
      recentLeads,
      recentStudents,
      todaysAttendance: todaysAttendance.length,
    };
  }
}
