import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config();

const supabase = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_ANON_KEY!
);

async function setupDefaultData() {
  try {
    // Create default organization
    const { data: org, error: orgError } = await supabase
      .from('organizations')
      .insert([{
        id: '11111111-1111-1111-1111-111111111111',
        name: 'Default Dojo',
        slug: 'default-dojo',
        email: 'info@defaultdojo.com',
        is_active: true
      }])
      .select()
      .single();

    if (orgError && !orgError.message.includes('duplicate')) {
      console.error('Error creating organization:', orgError);
    } else {
      console.log('✅ Default organization created or already exists');
    }

    // Create default location
    const { data: location, error: locError } = await supabase
      .from('locations')
      .insert([{
        id: '22222222-2222-2222-2222-222222222222',
        organization_id: '11111111-1111-1111-1111-111111111111',
        name: 'Main Dojo',
        slug: 'main-dojo',
        address_line1: '123 Main St',
        city: 'Springfield',
        state_province: 'IL',
        postal_code: '62701',
        is_active: true
      }])
      .select()
      .single();

    if (locError && !locError.message.includes('duplicate')) {
      console.error('Error creating location:', locError);
    } else {
      console.log('✅ Default location created or already exists');
    }

    console.log('✅ Default data setup complete');
  } catch (error) {
    console.error('Error setting up default data:', error);
  }
}

setupDefaultData();