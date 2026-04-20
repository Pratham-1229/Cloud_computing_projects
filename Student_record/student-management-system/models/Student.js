const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema(
  {
    studentId: { type: String, unique: true },
    firstName: { type: String, required: true, trim: true },
    lastName: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    phone: { type: String, default: '' },
    dateOfBirth: { type: Date },
    gender: { type: String, enum: ['Male', 'Female', 'Other'] },
    address: { type: String, default: '' },
    enrollmentDate: { type: Date, default: Date.now },
    department: { type: String, required: true, trim: true },
    semester: { type: Number, default: 1, min: 1, max: 8 },
    status: {
      type: String,
      enum: ['active', 'inactive', 'graduated', 'suspended'],
      default: 'active'
    },
    profilePicture: { type: String, default: '' }
  },
  { timestamps: true }
);

studentSchema.pre('save', async function generateStudentId(next) {
  if (this.studentId) return next();

  const year = new Date().getFullYear();
  const count = await this.constructor.countDocuments();
  const counter = String(count + 1).padStart(3, '0');
  this.studentId = `STU-${year}-${counter}`;
  next();
});

module.exports = mongoose.model('Student', studentSchema);
