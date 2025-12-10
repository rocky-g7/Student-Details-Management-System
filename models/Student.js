const { getDB } = require('../config/db');

class Student {
  static validate(studentData) {
    const errors = [];
    
    // Validate required fields
    if (!studentData.usn || studentData.usn.trim() === '') {
      errors.push('University Seat Number (USN) is required');
    } else {
      // Convert USN to uppercase
      studentData.usn = studentData.usn.toUpperCase().trim();
      // Validate USN format (alphanumeric only)
      if (!/^[A-Z0-9]+$/.test(studentData.usn)) {
        errors.push('University Seat Number (USN) must contain only uppercase letters and numbers');
      }
    }
    
    if (!studentData.name || studentData.name.trim() === '') {
      errors.push('Full Name is required');
    }
    
    if (!studentData.cetNo || studentData.cetNo.trim() === '') {
      errors.push('CET Number is required');
    } else {
      // Convert CET Number to uppercase
      studentData.cetNo = studentData.cetNo.toUpperCase().trim();
      // Validate CET Number format (alphanumeric only)
      if (!/^[A-Z0-9]+$/.test(studentData.cetNo)) {
        errors.push('CET Number must contain only uppercase letters and numbers');
      }
    }
    
    if (!studentData.dob || studentData.dob.trim() === '') {
      errors.push('Date of Birth is required');
    }
    
    if (!studentData.gender || studentData.gender.trim() === '') {
      errors.push('Gender is required');
    }
    
    if (!studentData.nationality || studentData.nationality.trim() === '') {
      errors.push('Nationality is required');
    }
    
    if (!studentData.category || studentData.category.trim() === '') {
      errors.push('Category is required');
    }
    
    // Aadhar Number is now required
    if (!studentData.aadharNo || studentData.aadharNo.trim() === '') {
      errors.push('Aadhar Number is required');
    } else {
      const aadhar = studentData.aadharNo.replace(/\D/g, '');
      if (aadhar.length !== 12) {
        errors.push('Aadhar Number must be exactly 12 digits');
      } else {
        // Format the Aadhar number properly
        studentData.aadharNo = aadhar;
      }
    }
    
    // Photo is now required
    if (!studentData.photo || studentData.photo.trim() === '') {
      errors.push('Student Photo is required');
    }
    
    if (!studentData.email || studentData.email.trim() === '') {
      errors.push('Email Address is required');
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(studentData.email)) {
      errors.push('Email Address is invalid');
    }
    
    if (!studentData.phone || studentData.phone.trim() === '') {
      errors.push('Phone Number is required');
    } else if (!/^\d{10}$/.test(studentData.phone)) {
      errors.push('Phone Number must be exactly 10 digits');
    }
    
    if (!studentData.currentAddress || studentData.currentAddress.trim() === '') {
      errors.push('Current Address is required');
    }
    
    if (!studentData.permanentAddress || studentData.permanentAddress.trim() === '') {
      errors.push('Permanent Address is required');
    }
    
    if (!studentData.course || studentData.course.trim() === '') {
      errors.push('Course is required');
    }
    
    if (!studentData.year || studentData.year.trim() === '') {
      errors.push('Current Year is required');
    }
    
    if (!studentData.admissionYear || studentData.admissionYear.trim() === '') {
      errors.push('Admission Year is required');
    }
    
    if (!studentData.admissionType || studentData.admissionType.trim() === '') {
      errors.push('Admission Type is required');
    }
    
    if (!studentData.fatherName || studentData.fatherName.trim() === '') {
      errors.push("Father's Full Name is required");
    }
    
    if (!studentData.motherName || studentData.motherName.trim() === '') {
      errors.push("Mother's Full Name is required");
    }
    
    if (!studentData.emergencyName || studentData.emergencyName.trim() === '') {
      errors.push('Emergency Contact Person Name is required');
    }
    
    if (!studentData.emergencyRelation || studentData.emergencyRelation.trim() === '') {
      errors.push('Emergency Contact Relationship is required');
    }
    
    if (!studentData.emergencyPhone || studentData.emergencyPhone.trim() === '') {
      errors.push('Emergency Contact Phone Number is required');
    } else if (!/^\d{10}$/.test(studentData.emergencyPhone)) {
      errors.push('Emergency Contact Phone Number must be exactly 10 digits');
    }
    
    // Validate optional fields if provided
    if (studentData.fatherPhone && studentData.fatherPhone.trim() !== '') {
      if (!/^\d{10}$/.test(studentData.fatherPhone)) {
        errors.push("Father's Phone Number must be exactly 10 digits");
      }
    }
    
    if (studentData.motherPhone && studentData.motherPhone.trim() !== '') {
      if (!/^\d{10}$/.test(studentData.motherPhone)) {
        errors.push("Mother's Phone Number must be exactly 10 digits");
      }
    }
    
    if (studentData.fatherEmail && studentData.fatherEmail.trim() !== '') {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(studentData.fatherEmail)) {
        errors.push("Father's Email Address is invalid");
      }
    }
    
    if (studentData.motherEmail && studentData.motherEmail.trim() !== '') {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(studentData.motherEmail)) {
        errors.push("Mother's Email Address is invalid");
      }
    }
    
    // Validate names contain only letters and spaces
    const nameRegex = /^[a-zA-Z\s]+$/;
    if (studentData.name && !nameRegex.test(studentData.name)) {
      errors.push('Full Name should contain only letters and spaces');
    }
    
    if (studentData.fatherName && !nameRegex.test(studentData.fatherName)) {
      errors.push("Father's Full Name should contain only letters and spaces");
    }
    
    if (studentData.motherName && !nameRegex.test(studentData.motherName)) {
      errors.push("Mother's Full Name should contain only letters and spaces");
    }
    
    if (studentData.emergencyName && !nameRegex.test(studentData.emergencyName)) {
      errors.push('Emergency Contact Person Name should contain only letters and spaces');
    }
    
    return {
      isValid: errors.length === 0,
      errors: errors
    };
  }

  static async create(studentData) {
    try {
      const db = getDB();
      
      // Check for duplicates before creating
      const duplicateErrors = [];
      
      // Check for duplicate USN
      if (studentData.usn) {
        const existingUSN = await db.collection('students').findOne({ 
          usn: { $regex: new RegExp(`^${studentData.usn}$`, 'i') } 
        });
        if (existingUSN) {
          duplicateErrors.push('A student with this USN already exists');
        }
      }
      
      // Check for duplicate CET Number
      if (studentData.cetNo) {
        const existingCET = await db.collection('students').findOne({ 
          cetNo: { $regex: new RegExp(`^${studentData.cetNo}$`, 'i') } 
        });
        if (existingCET) {
          duplicateErrors.push('A student with this CET Number already exists');
        }
      }
      
      // Check for duplicate phone number
      if (studentData.phone) {
        const existingPhone = await db.collection('students').findOne({ 
          phone: studentData.phone
        });
        if (existingPhone) {
          duplicateErrors.push('A student with this Phone Number already exists');
        }
      }
      
      // Check for duplicate Aadhar number
      if (studentData.aadharNo) {
        const existingAadhar = await db.collection('students').findOne({ 
          aadharNo: studentData.aadharNo
        });
        if (existingAadhar) {
          duplicateErrors.push('A student with this Aadhar Number already exists');
        }
      }
      
      // If duplicates found, return error
      if (duplicateErrors.length > 0) {
        return { success: false, error: duplicateErrors.join(', ') };
      }
      
      // Validate student data
      const validation = this.validate(studentData);
      if (!validation.isValid) {
        return { success: false, error: validation.errors.join(', ') };
      }
      
      const result = await db.collection('students').insertOne(studentData);
      return { success: true, data: { _id: result.insertedId, ...studentData } };
    } catch (error) {
      console.error('Error creating student:', error);
      return { success: false, error: error.message };
    }
  }

  static async findByUSN(usn) {
    try {
      const db = getDB();
      console.log('Student Model: Finding student by USN:', usn);
      const student = await db.collection('students').findOne({ usn });
      console.log('Student Model: Found student by USN result:', student);
      return student;
    } catch (error) {
      console.error('Student Model: Error finding student by USN:', error);
      return null;
    }
  }

  static async findByCETNumber(cetNo) {
    try {
      const db = getDB();
      const student = await db.collection('students').findOne({ cetNo });
      return student;
    } catch (error) {
      console.error('Error finding student by CET number:', error);
      return null;
    }
  }

  static async findByEmail(email) {
    try {
      const db = getDB();
      console.log('Student Model: Finding student by email:', email);
      // Make email search case-insensitive
      const student = await db.collection('students').findOne({ 
        email: { $regex: new RegExp(`^${email}$`, 'i') } 
      });
      console.log('Student Model: Found student by email result:', student);
      return student;
    } catch (error) {
      console.error('Student Model: Error finding student by email:', error);
      return null;
    }
  }

  static async findAll() {
    try {
      const db = getDB();
      const students = await db.collection('students').find({}).toArray();
      return students;
    } catch (error) {
      console.error('Error finding all students:', error);
      return [];
    }
  }

  static async updateByUSN(usn, studentData) {
    try {
      const db = getDB();
      
      // Check for duplicates before updating (excluding the current student)
      const duplicateErrors = [];
      
      // Check for duplicate USN
      if (studentData.usn) {
        const existingUSN = await db.collection('students').findOne({ 
          usn: { $regex: new RegExp(`^${studentData.usn}$`, 'i'), $ne: usn }
        });
        if (existingUSN) {
          duplicateErrors.push('A student with this USN already exists');
        }
      }
      
      // Check for duplicate CET Number
      if (studentData.cetNo) {
        const existingCET = await db.collection('students').findOne({ 
          cetNo: { $regex: new RegExp(`^${studentData.cetNo}$`, 'i') },
          usn: { $ne: usn }
        });
        if (existingCET) {
          duplicateErrors.push('A student with this CET Number already exists');
        }
      }
      
      // Check for duplicate phone number
      if (studentData.phone) {
        const existingPhone = await db.collection('students').findOne({ 
          phone: studentData.phone,
          usn: { $ne: usn }
        });
        if (existingPhone) {
          duplicateErrors.push('A student with this Phone Number already exists');
        }
      }
      
      // Check for duplicate Aadhar number
      if (studentData.aadharNo) {
        const existingAadhar = await db.collection('students').findOne({ 
          aadharNo: studentData.aadharNo,
          usn: { $ne: usn }
        });
        if (existingAadhar) {
          duplicateErrors.push('A student with this Aadhar Number already exists');
        }
      }
      
      // If duplicates found, return error
      if (duplicateErrors.length > 0) {
        return { success: false, error: duplicateErrors.join(', ') };
      }
      
      // Validate student data
      const validation = this.validate(studentData);
      if (!validation.isValid) {
        return { success: false, error: validation.errors.join(', ') };
      }
      
      const result = await db.collection('students').updateOne(
        { usn: usn },
        { $set: studentData }
      );
      
      if (result.matchedCount === 0) {
        return { success: false, error: 'Student not found' };
      }
      
      return { success: true, data: { usn: usn, ...studentData } };
    } catch (error) {
      console.error('Error updating student:', error);
      return { success: false, error: error.message };
    }
  }

  static async deleteByUSN(usn) {
    try {
      const db = getDB();
      const result = await db.collection('students').deleteOne({ usn });
      return result.deletedCount > 0;
    } catch (error) {
      console.error('Error deleting student:', error);
      return false;
    }
  }

  static async search(query) {
    try {
      const db = getDB();
      const searchRegex = new RegExp(query, 'i');
      const students = await db.collection('students').find({
        $or: [
          { usn: searchRegex },
          { cetNo: searchRegex },
          { name: searchRegex },
          { email: searchRegex }
        ]
      }).toArray();
      return students;
    } catch (error) {
      console.error('Error searching students:', error);
      return [];
    }
  }
}

module.exports = Student;