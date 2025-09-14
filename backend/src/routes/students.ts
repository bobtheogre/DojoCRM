import express, { Request, Response } from 'express';
import { db } from '../db/connection';
import { students, users } from '../db/schema';
import { eq, count } from 'drizzle-orm';

const router = express.Router();

// Create a new student
router.post('/', async (req: Request, res: Response) => {
  try {
    const {
      // User info
      email,
      firstName,
      lastName,
      schoolName,
      organizationId,
      
      // Student specific info
      dateOfBirth,
      emergencyContactName,
      emergencyContactPhone,
      medicalConditions,
      beltRank = 'White Belt',
      status = 'active'
    } = req.body;

    // Validation
    if (!email || !firstName || !lastName || !organizationId) {
      return res.status(400).json({
        error: 'Missing required fields',
        message: 'Email, firstName, lastName, and organizationId are required'
      });
    }

    // Check if user already exists
    const existingUser = await db.select().from(users).where(eq(users.email, email)).limit(1);
    
    let userId: string;
    
    if (existingUser.length === 0) {
      // Create new user
      const newUser = await db.insert(users).values({
        email,
        firstName,
        lastName,
        schoolName,
        organizationId,
        password: 'temp_password', // This should be handled by Stack Auth
        role: 'student'
      }).returning();
      
      userId = newUser[0].id;
    } else {
      userId = existingUser[0].id;
    }

    // Generate student number (simple implementation)
    const studentCount = await db.select({ count: count() }).from(students);
    const studentNumber = `STU${String(studentCount[0].count + 1).padStart(4, '0')}`;

    // Create student record
    const newStudent = await db.insert(students).values({
      userId,
      organizationId,
      studentNumber,
      dateOfBirth,
      emergencyContactName,
      emergencyContactPhone,
      medicalConditions,
      beltRank,
      joinDate: new Date().toISOString().split('T')[0], // Today's date
      status
    }).returning();

    // Get the complete student with user info
    const studentWithUser = await db
      .select({
        id: students.id,
        userId: students.userId,
        organizationId: students.organizationId,
        studentNumber: students.studentNumber,
        dateOfBirth: students.dateOfBirth,
        emergencyContactName: students.emergencyContactName,
        emergencyContactPhone: students.emergencyContactPhone,
        medicalConditions: students.medicalConditions,
        beltRank: students.beltRank,
        joinDate: students.joinDate,
        status: students.status,
        createdAt: students.createdAt,
        updatedAt: students.updatedAt,
        // User fields
        email: users.email,
        firstName: users.firstName,
        lastName: users.lastName,
        schoolName: users.schoolName
      })
      .from(students)
      .innerJoin(users, eq(students.userId, users.id))
      .where(eq(students.id, newStudent[0].id))
      .limit(1);

    res.status(201).json({
      success: true,
      message: 'Student created successfully',
      student: studentWithUser[0]
    });

  } catch (error) {
    console.error('Error creating student:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: 'Failed to create student'
    });
  }
});

// Get all students
router.get('/', async (req: Request, res: Response) => {
  try {
    const studentsWithUsers = await db
      .select({
        id: students.id,
        userId: students.userId,
        organizationId: students.organizationId,
        studentNumber: students.studentNumber,
        dateOfBirth: students.dateOfBirth,
        emergencyContactName: students.emergencyContactName,
        emergencyContactPhone: students.emergencyContactPhone,
        medicalConditions: students.medicalConditions,
        beltRank: students.beltRank,
        joinDate: students.joinDate,
        status: students.status,
        createdAt: students.createdAt,
        updatedAt: students.updatedAt,
        // User fields
        email: users.email,
        firstName: users.firstName,
        lastName: users.lastName,
        schoolName: users.schoolName
      })
      .from(students)
      .innerJoin(users, eq(students.userId, users.id))
      .orderBy(students.createdAt);

    res.json({
      success: true,
      students: studentsWithUsers
    });

  } catch (error) {
    console.error('Error fetching students:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: 'Failed to fetch students'
    });
  }
});

// Get student by ID
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    
    const studentWithUser = await db
      .select({
        id: students.id,
        userId: students.userId,
        organizationId: students.organizationId,
        studentNumber: students.studentNumber,
        dateOfBirth: students.dateOfBirth,
        emergencyContactName: students.emergencyContactName,
        emergencyContactPhone: students.emergencyContactPhone,
        medicalConditions: students.medicalConditions,
        beltRank: students.beltRank,
        joinDate: students.joinDate,
        status: students.status,
        createdAt: students.createdAt,
        updatedAt: students.updatedAt,
        // User fields
        email: users.email,
        firstName: users.firstName,
        lastName: users.lastName,
        schoolName: users.schoolName
      })
      .from(students)
      .innerJoin(users, eq(students.userId, users.id))
      .where(eq(students.id, id))
      .limit(1);

    if (studentWithUser.length === 0) {
      return res.status(404).json({
        error: 'Not found',
        message: 'Student not found'
      });
    }

    res.json({
      success: true,
      student: studentWithUser[0]
    });

  } catch (error) {
    console.error('Error fetching student:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: 'Failed to fetch student'
    });
  }
});

// Update student
router.put('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const {
      // User info updates
      email,
      firstName,
      lastName,
      schoolName,
      
      // Student specific updates
      dateOfBirth,
      emergencyContactName,
      emergencyContactPhone,
      medicalConditions,
      beltRank,
      status
    } = req.body;

    // First, get the current student to get userId
    const currentStudent = await db.select().from(students).where(eq(students.id, id)).limit(1);
    
    if (currentStudent.length === 0) {
      return res.status(404).json({
        error: 'Not found',
        message: 'Student not found'
      });
    }

    // Update user info if provided
    if (email || firstName || lastName || schoolName) {
      const userId = currentStudent[0].userId;
      if (userId) {
        await db.update(users)
          .set({
            ...(email && { email }),
            ...(firstName && { firstName }),
            ...(lastName && { lastName }),
            ...(schoolName && { schoolName }),
            updatedAt: new Date()
          })
          .where(eq(users.id, userId));
      }
    }

    // Update student info
    await db.update(students)
      .set({
        ...(dateOfBirth && { dateOfBirth }),
        ...(emergencyContactName && { emergencyContactName }),
        ...(emergencyContactPhone && { emergencyContactPhone }),
        ...(medicalConditions !== undefined && { medicalConditions }),
        ...(beltRank && { beltRank }),
        ...(status && { status }),
        updatedAt: new Date()
      })
      .where(eq(students.id, id));

    // Get updated student with user info
    const updatedStudentWithUser = await db
      .select({
        id: students.id,
        userId: students.userId,
        organizationId: students.organizationId,
        studentNumber: students.studentNumber,
        dateOfBirth: students.dateOfBirth,
        emergencyContactName: students.emergencyContactName,
        emergencyContactPhone: students.emergencyContactPhone,
        medicalConditions: students.medicalConditions,
        beltRank: students.beltRank,
        joinDate: students.joinDate,
        status: students.status,
        createdAt: students.createdAt,
        updatedAt: students.updatedAt,
        // User fields
        email: users.email,
        firstName: users.firstName,
        lastName: users.lastName,
        schoolName: users.schoolName
      })
      .from(students)
      .innerJoin(users, eq(students.userId, users.id))
      .where(eq(students.id, id))
      .limit(1);

    res.json({
      success: true,
      message: 'Student updated successfully',
      student: updatedStudentWithUser[0]
    });

  } catch (error) {
    console.error('Error updating student:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: 'Failed to update student'
    });
  }
});

// Delete a student
router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    // First, find the student to get the associated userId
    const student = await db.select().from(students).where(eq(students.id, id)).limit(1);
    if (student.length === 0) {
      return res.status(404).json({
        error: 'Not found',
        message: 'Student not found'
      });
    }
    const userId = student[0].userId;

    // If there is no associated user, we can just delete the student record
    if (!userId) {
      await db.delete(students).where(eq(students.id, id));
      return res.status(200).json({
        success: true,
        message: 'Student deleted successfully'
      });
    }

    // Optional: Check for dependencies that would block deletion.
    // For now, we rely on the cascade and set null behavior.
    // A more robust implementation might check for instructor roles, etc.

    // Delete the user. The `onDelete: 'cascade'` on the students table
    // will automatically delete the student record.
    await db.delete(users).where(eq(users.id, userId));

    res.status(200).json({
      success: true,
      message: 'Student and associated user deleted successfully'
    });

  } catch (error) {
    console.error('Error deleting student:', error);
    // Check for foreign key constraint errors
    if (error.code === '23503') { // PostgreSQL foreign key violation error code
      return res.status(409).json({
        error: 'Conflict',
        message: 'Cannot delete student because they are referenced in other parts of the system (e.g., campaigns, classes). Please reassign or remove those references first.'
      });
    }
    res.status(500).json({
      error: 'Internal server error',
      message: 'Failed to delete student'
    });
  }
});


export default router;
