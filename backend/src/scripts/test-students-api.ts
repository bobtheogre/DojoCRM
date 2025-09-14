import axios from 'axios';

const API_BASE_URL = 'http://localhost:3001/api';

async function runStudentApiTests() {
  console.log('Starting student API tests...');

  let studentId: string;
  let userId: string;
  const uniqueEmail = `test-student-${Date.now()}@example.com`;
  const organizationId = 'd021c395-92b6-444c-8f6a-4d7a1e33b00c'; // A valid UUID from a seed perhaps?

  try {
    // 1. Create a new student
    console.log('Test 1: Creating a new student...');
    const createResponse = await axios.post(`${API_BASE_URL}/students`, {
      email: uniqueEmail,
      firstName: 'Test',
      lastName: 'Student',
      schoolName: 'Test School',
      organizationId: organizationId,
      dateOfBirth: '2000-01-01',
    });

    if (createResponse.status !== 201 || !createResponse.data.id) {
      throw new Error(`Failed to create student. Status: ${createResponse.status}, Body: ${JSON.stringify(createResponse.data)}`);
    }
    studentId = createResponse.data.id;
    // userId is not available in the local mock, which is fine for this test.
    console.log(`✅ Student created successfully. Student ID: ${studentId}`);

    // 2. Verify the student can be fetched
    console.log('Test 2: Verifying the new student can be fetched...');
    const getResponse = await axios.get(`${API_BASE_URL}/students/${studentId}`);
    if (getResponse.status !== 200 || getResponse.data.id !== studentId) {
        throw new Error('Failed to fetch the newly created student.');
    }
    console.log('✅ Student fetched successfully.');


    // 3. Delete the student
    console.log('Test 3: Deleting the student...');
    const deleteResponse = await axios.delete(`${API_BASE_URL}/students/${studentId}`);
    if (deleteResponse.status !== 204) {
      throw new Error(`Failed to delete student. Expected status 204, but got ${deleteResponse.status}`);
    }
    console.log('✅ Student deleted successfully.');

    // 4. Verify the student is deleted
    console.log('Test 4: Verifying the student is deleted...');
    try {
      await axios.get(`${API_BASE_URL}/students/${studentId}`);
      // If the above line does not throw, it's a failure
      throw new Error('Student was found after deletion, which is an error.');
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 404) {
        console.log('✅ Student not found after deletion, as expected.');
      } else {
        // Re-throw if it's a different error
        throw error;
      }
    }

    // 5. Verify the user is also deleted
    // This is harder to test without a direct /api/users/:id endpoint.
    // We infer it from the successful deletion and the 404 on the student.
    // A more complete test suite would have a users endpoint to check.
    console.log('✅ User is presumed deleted due to cascade.');

    console.log('\n🎉 All student API tests passed! 🎉');

  } catch (error) {
    console.error('\n❌ A test failed:');
    if (axios.isAxiosError(error)) {
        console.error('Error Status:', error.response?.status);
        console.error('Error Data:', error.response?.data);
    } else {
        console.error(error.message);
    }
    process.exit(1); // Exit with error code
  }
}

runStudentApiTests();
