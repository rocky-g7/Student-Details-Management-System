const { getDB } = require('../config/db');

class User {
  static async create(userData) {
    try {
      const db = getDB();
      console.log('Attempting to create user with data:', userData);
      
      // Check if user already exists (case insensitive)
      const existingUser = await db.collection('users').findOne({ 
        $or: [
          { username: { $regex: new RegExp(`^${userData.username}$`, 'i') } },
          { email: { $regex: new RegExp(`^${userData.email}$`, 'i') } }
        ]
      });
      if (existingUser) {
        console.log('User already exists with username or email:', userData.username, userData.email);
        return { success: false, error: 'An account with this username or email already exists. Please try logging in instead.' };
      }
      
      const result = await db.collection('users').insertOne(userData);
      console.log('User created successfully with ID:', result.insertedId);
      return { success: true, data: { _id: result.insertedId, ...userData } };
    } catch (error) {
      console.error('Error creating user:', error);
      return { success: false, error: 'An error occurred while creating your account. Please try again.' };
    }
  }

  static async findByUsername(username) {
    try {
      const db = getDB();
      console.log('Searching for user with username:', username);
      
      // Find user (case insensitive)
      const user = await db.collection('users').findOne({ 
        username: { $regex: new RegExp(`^${username}$`, 'i') } 
      });
      console.log('User search result by username:', user);
      return user;
    } catch (error) {
      console.error('Error finding user by username:', error);
      return null;
    }
  }

  static async findByEmail(email) {
    try {
      const db = getDB();
      console.log('Searching for user with email:', email);
      
      // Find user (case insensitive)
      const user = await db.collection('users').findOne({ 
        email: { $regex: new RegExp(`^${email}$`, 'i') } 
      });
      console.log('User search result by email:', user);
      return user;
    } catch (error) {
      console.error('Error finding user by email:', error);
      return null;
    }
  }

  static async updatePassword(username, newPassword) {
    try {
      const db = getDB();
      // Trim password to remove any accidental whitespace
      const trimmedPassword = newPassword.trim();
      
      const result = await db.collection('users').updateOne(
        { username: { $regex: new RegExp(`^${username}$`, 'i') } },
        { $set: { password: trimmedPassword } }
      );
      return result.modifiedCount > 0;
    } catch (error) {
      console.error('Error updating user password:', error);
      return false;
    }
  }
  
  // Store OTP in database with expiration
  static async storeOTP(email, otp) {
    try {
      const db = getDB();
      console.log('User Model: Storing OTP for email:', email, 'with OTP:', otp);
      const expiry = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes from now
    
      // Remove any existing OTP for this email (case insensitive)
      const emailRegex = { $regex: new RegExp(`^${email}$`, 'i') };
      await db.collection('otps').deleteMany({ email: emailRegex });
    
      // Store new OTP
      const result = await db.collection('otps').insertOne({
        email,
        otp,
        expiry,
        createdAt: new Date()
      });
    
      console.log('User Model: OTP stored successfully for email:', email);
      return result.insertedId;
    } catch (error) {
      console.error('User Model: Error storing OTP:', error);
      return null;
    }
  }

  // Verify OTP from database
  static async verifyOTP(email, otp) {
    try {
      const db = getDB();
    
      console.log('User Model: Verifying OTP for email:', email);
      console.log('User Model: OTP to verify:', otp);
    
      // Find OTP record for this email (case insensitive)
      const emailRegex = { $regex: new RegExp(`^${email}$`, 'i') };
      const otpRecord = await db.collection('otps').findOne({ email: emailRegex });
    
      console.log('User Model: OTP record found:', otpRecord);
    
      if (!otpRecord) {
        console.log('User Model: No OTP found for email:', email);
        // Let's also check if there are any OTP records at all
        const allOtps = await db.collection('otps').find({}).toArray();
        console.log('User Model: All OTP records in database:', allOtps);
        return { valid: false, error: 'No OTP found for this email' };
      }
    
      // Check if OTP has expired
      if (new Date() > otpRecord.expiry) {
        console.log('User Model: OTP expired for email:', email);
        // Remove expired OTP
        await db.collection('otps').deleteOne({ email: emailRegex });
        return { valid: false, error: 'OTP has expired' };
      }
    
      // Check if OTP matches
      if (otpRecord.otp !== otp) {
        console.log('User Model: OTP mismatch for email:', email);
        console.log('User Model: Expected OTP:', otpRecord.otp);
        console.log('User Model: Received OTP:', otp);
        return { valid: false, error: 'Invalid OTP' };
      }
    
      // OTP is valid, remove it from database
      await db.collection('otps').deleteOne({ email: emailRegex });
      console.log('User Model: OTP verified and removed for email:', email);
    
      return { valid: true };
    } catch (error) {
      console.error('User Model: Error verifying OTP:', error);
      return { valid: false, error: 'Error verifying OTP' };
    }
  }
}

module.exports = User;