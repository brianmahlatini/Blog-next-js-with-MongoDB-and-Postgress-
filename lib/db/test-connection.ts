import { postgresDB } from './postgres';

export async function testDatabaseConnection() {
  try {
    console.log('🧪 Testing database connection...');

    // Test basic connectivity
    const users = await postgresDB.getAllUsers();
    console.log('✅ Database connection successful');
    console.log('✅ Found', users.length, 'users in database');

    // Test session functionality
    const testUser = users.find(u => u.role === 'admin');
    if (testUser) {
      console.log('✅ Found admin user:', testUser.email);
      const session = await postgresDB.createSession(testUser.id);
      console.log('✅ Session created successfully');

      const foundSession = await postgresDB.findSessionByToken(session.token);
      if (foundSession) {
        console.log('✅ Session retrieval successful');
        console.log('✅ Session belongs to user:', foundSession.user.email);
      } else {
        console.log('❌ Session retrieval failed');
      }
    } else {
      console.log('⚠️ No admin user found for testing');
    }

    return true;
  } catch (error) {
    console.error('❌ Database connection test failed:', error);
    return false;
  }
}