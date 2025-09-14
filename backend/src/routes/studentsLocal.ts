import { Router } from 'express';
import { v4 as uuidv4 } from 'uuid';

const router = Router();

// In-memory storage for students (for demo purposes)
let students: any[] = [];

// GET all students
router.get('/', async (req, res) => {
  try {
    res.json(students);
  } catch (error) {
    console.error('Error fetching students:', error);
    res.status(500).json({ error: 'Failed to fetch students' });
  }
});

// GET single student by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const student = students.find(s => s.id === id);

    if (!student) {
      return res.status(404).json({ error: 'Student not found' });
    }

    res.json(student);
  } catch (error) {
    console.error('Error fetching student:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// CREATE new student
router.post('/', async (req, res) => {
  try {
    const studentData = req.body;

    // Create the student object
    const newStudent = {
      id: uuidv4(),
      email: studentData.email || '',
      firstName: studentData.firstName || '',
      lastName: studentData.lastName || '',
      schoolName: studentData.schoolName || '',
      organizationId: studentData.organizationId || 'default-org',
      dateOfBirth: studentData.dateOfBirth || '',
      emergencyContactName: studentData.emergencyContactName || '',
      emergencyContactPhone: studentData.emergencyContactPhone || '',
      medicalConditions: studentData.medicalConditions || '',
      beltRank: studentData.beltRank || 'White Belt',
      status: studentData.status || 'active',
      photoUrl: studentData.photoUrl || null,
      photoThumbnailUrl: studentData.photoThumbnailUrl || null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    // Store the student
    students.push(newStudent);

    // Store guardians if provided
    if (studentData.guardians && Array.isArray(studentData.guardians)) {
      // In a real app, we'd store these in a separate table
      newStudent.guardians = studentData.guardians;
    }

    console.log('Student created successfully:', newStudent.id);
    res.status(201).json(newStudent);
  } catch (error) {
    console.error('Error creating student:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// UPDATE student
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    const studentIndex = students.findIndex(s => s.id === id);

    if (studentIndex === -1) {
      return res.status(404).json({ error: 'Student not found' });
    }

    // Update the student
    students[studentIndex] = {
      ...students[studentIndex],
      ...updates,
      id: students[studentIndex].id, // Preserve ID
      createdAt: students[studentIndex].createdAt, // Preserve creation date
      updatedAt: new Date().toISOString()
    };

    res.json(students[studentIndex]);
  } catch (error) {
    console.error('Error updating student:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// DELETE student
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const studentIndex = students.findIndex(s => s.id === id);

    if (studentIndex === -1) {
      return res.status(404).json({ error: 'Student not found' });
    }

    // Remove the student
    students.splice(studentIndex, 1);

    res.status(204).send();
  } catch (error) {
    console.error('Error deleting student:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;