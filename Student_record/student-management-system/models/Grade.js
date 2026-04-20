const mongoose = require('mongoose');

const gradeSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
  marksObtained: { type: Number, min: 0, max: 100, required: true },
  totalMarks: { type: Number, default: 100 },
  grade: { type: String },
  semester: { type: Number, min: 1, max: 8 },
  remarks: { type: String, default: '' },
  recordedAt: { type: Date, default: Date.now }
});

const calculateGrade = (marksObtained, totalMarks) => {
  const percentage = totalMarks > 0 ? (marksObtained / totalMarks) * 100 : 0;
  if (percentage >= 90) return 'A';
  if (percentage >= 75) return 'B';
  if (percentage >= 60) return 'C';
  if (percentage >= 45) return 'D';
  return 'F';
};

gradeSchema.pre('save', function autoCalculateGrade(next) {
  this.grade = calculateGrade(this.marksObtained, this.totalMarks);
  next();
});

module.exports = mongoose.model('Grade', gradeSchema);
