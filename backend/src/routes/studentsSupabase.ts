import { Router } from 'express';
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config();

const router = Router();

// Create Supabase client - using anon key for now
const supabase = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_ANON_KEY!
);

// GET all students
router.get('/', async (req, res) => {
  try {
    const { data: students, error } = await supabase
      .from('students')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching students:', error);
      return res.status(500).json({ error: 'Failed to fetch students' });
    }

    res.json(students || []);
  } catch (error) {
    console.error('Error in GET /students:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET single student by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const { data: student, error } = await supabase
      .from('students')
      .select('*')
      .eq('id', id)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return res.status(404).json({ error: 'Student not found' });
      }
      console.error('Error fetching student:', error);
      return res.status(500).json({ error: 'Failed to fetch student' });
    }

    res.json(student);
  } catch (error) {
    console.error('Error in GET /students/:id:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// CREATE new student
router.post('/', async (req, res) => {
  try {
    const studentData = req.body;

    // Set default values - using minimal required fields
    const newStudent: any = {
      first_name: studentData.firstName,
      last_name: studentData.lastName,
      date_of_birth: studentData.dateOfBirth || '2010-01-01',
      emergency_contact_name: studentData.emergencyContactName || 'Emergency Contact',
      emergency_contact_phone: studentData.emergencyContactPhone || '555-0000',
      email: studentData.email || null,
      medical_conditions: studentData.medicalConditions || null,
      belt_rank: studentData.beltRank || 'White Belt',
      status: studentData.status || 'active',
      photo_url: studentData.photoUrl || null,
      enrollment_date: new Date().toISOString().split('T')[0]
    };

    // Add organization and location if we can find defaults
    const { data: orgs } = await supabase.from('organizations').select('id').limit(1);
    if (orgs && orgs.length > 0) {
      newStudent.organization_id = orgs[0].id;
    } else {
      // Create a minimal organization inline if needed
      newStudent.organization_id = '11111111-1111-1111-1111-111111111111';
    }

    const { data: locs } = await supabase.from('locations').select('id').limit(1);
    if (locs && locs.length > 0) {
      newStudent.location_id = locs[0].id;
    } else {
      // Create a minimal location inline if needed
      newStudent.location_id = '22222222-2222-2222-2222-222222222222';
    }

    // Remove undefined fields
    Object.keys(newStudent).forEach(key => {
      if (newStudent[key] === undefined) {
        delete newStudent[key];
      }
    });

    const { data: student, error } = await supabase
      .from('students')
      .insert([newStudent])
      .select()
      .single();

    if (error) {
      console.error('Error creating student:', error);
      return res.status(500).json({
        error: 'Failed to create student',
        details: error.message
      });
    }

    // Return in the format expected by the frontend
    const responseStudent = {
      id: student.id,
      email: student.email,
      firstName: student.first_name,
      lastName: student.last_name,
      schoolName: studentData.schoolName,
      organizationId: student.organization_id,
      dateOfBirth: student.date_of_birth,
      emergencyContactName: student.emergency_contact_name,
      emergencyContactPhone: student.emergency_contact_phone,
      medicalConditions: student.medical_conditions,
      beltRank: student.belt_rank,
      status: student.status,
      photoUrl: student.photo_url,
      createdAt: student.created_at,
      updatedAt: student.updated_at
    };

    res.status(201).json(responseStudent);
  } catch (error) {
    console.error('Error in POST /students:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// UPDATE student
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    // Transform field names if needed
    const updateData: any = {};
    if (updates.firstName !== undefined) updateData.first_name = updates.firstName;
    if (updates.lastName !== undefined) updateData.last_name = updates.lastName;
    if (updates.email !== undefined) updateData.email = updates.email;
    if (updates.dateOfBirth !== undefined) updateData.date_of_birth = updates.dateOfBirth;
    if (updates.emergencyContactName !== undefined) updateData.emergency_contact_name = updates.emergencyContactName;
    if (updates.emergencyContactPhone !== undefined) updateData.emergency_contact_phone = updates.emergencyContactPhone;
    if (updates.medicalConditions !== undefined) updateData.medical_conditions = updates.medicalConditions;
    if (updates.beltRank !== undefined) updateData.belt_rank = updates.beltRank;
    if (updates.status !== undefined) updateData.status = updates.status;
    if (updates.photoUrl !== undefined) updateData.photo_url = updates.photoUrl;

    updateData.updated_at = new Date().toISOString();

    const { data: student, error } = await supabase
      .from('students')
      .update(updateData)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return res.status(404).json({ error: 'Student not found' });
      }
      console.error('Error updating student:', error);
      return res.status(500).json({ error: 'Failed to update student' });
    }

    // Return in the format expected by the frontend
    const responseStudent = {
      id: student.id,
      email: student.email,
      firstName: student.first_name,
      lastName: student.last_name,
      organizationId: student.organization_id,
      dateOfBirth: student.date_of_birth,
      emergencyContactName: student.emergency_contact_name,
      emergencyContactPhone: student.emergency_contact_phone,
      medicalConditions: student.medical_conditions,
      beltRank: student.belt_rank,
      status: student.status,
      photoUrl: student.photo_url,
      createdAt: student.created_at,
      updatedAt: student.updated_at
    };

    res.json(responseStudent);
  } catch (error) {
    console.error('Error in PUT /students/:id:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// DELETE student
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const { error } = await supabase
      .from('students')
      .delete()
      .eq('id', id);

    if (error) {
      if (error.code === 'PGRST116') {
        return res.status(404).json({ error: 'Student not found' });
      }
      console.error('Error deleting student:', error);
      return res.status(500).json({ error: 'Failed to delete student' });
    }

    res.status(204).send();
  } catch (error) {
    console.error('Error in DELETE /students/:id:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;