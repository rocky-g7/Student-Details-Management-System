const { MongoClient } = require('mongodb');
require('dotenv').config();

const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017';
const dbName = process.env.DB_NAME || 'student_management_system';

let dbClient;
let database;

const connectDB = async () => {
  try {
    dbClient = new MongoClient(uri);
    
    await dbClient.connect();
    database = dbClient.db(dbName);
    console.log('Connected to MongoDB database:', dbName);
    
    // Create collections if they don't exist
    await createCollections();
    
    return database;
  } catch (error) {
    console.error('Error connecting to MongoDB:', error);
    process.exit(1);
  }
};

const createCollections = async () => {
  try {
    // Create users collection
    const usersCollection = database.collection('users');
    
    // Create students collection
    const studentsCollection = database.collection('students');
    
    // Create password reset tokens collection
    const tokensCollection = database.collection('password_reset_tokens');
    
    // Create permission requests collection
    const requestsCollection = database.collection('permission_requests');
    
    // Create indexes for better performance
    await requestsCollection.createIndex({ usn: 1 });
    await requestsCollection.createIndex({ status: 1 });
    await requestsCollection.createIndex({ createdAt: -1 });
    
    console.log('Database collections initialized');
  } catch (error) {
    console.error('Error creating collections:', error);
  }
};

const getDB = () => {
  if (!database) {
    throw new Error('Database not initialized. Call connectDB() first.');
  }
  return database;
};

const closeDB = async () => {
  if (dbClient) {
    await dbClient.close();
    console.log('MongoDB connection closed');
  }
};

module.exports = {
  connectDB,
  getDB,
  closeDB
};