const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema(
  {
    courseCode: { type: String, required: true, unique: true, uppercase: true, trim: true },
    courseName: { type: String, required: true, trim: true },
    department: { type: String, required: true, trim: true },
    credits: { type: Number, default: 3 },
    semester: { type: Number, min: 1, max: 8 },
    instructor: { type: String, default: '', trim: true },
    description: { type: String, default: '' }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Course', courseSchema);
