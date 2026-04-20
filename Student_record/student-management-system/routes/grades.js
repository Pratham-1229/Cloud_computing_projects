const express = require('express');
const Grade = require('../models/Grade');
const Student = require('../models/Student');
const Course = require('../models/Course');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

const gradePoints = {
  A: 4.0,
  B: 3.0,
  C: 2.0,
  D: 1.0,
  F: 0.0
};

router.get('/', async (req, res, next) => {
  try {
    const query = {};
    if (req.query.student) query.student = req.query.student;
    if (req.query.course) query.course = req.query.course;

    const grades = await Grade.find(query)
      .populate('student', 'studentId firstName lastName')
      .populate('course', 'courseCode courseName')
      .sort({ recordedAt: -1 });

    return res.json({
      success: true,
      data: grades,
      message: 'Grades fetched successfully'
    });
  } catch (error) {
    next(error);
  }
});

router.post('/', authMiddleware, async (req, res, next) => {
  try {
    const { student, course } = req.body;

    const [studentExists, courseExists] = await Promise.all([
      Student.findById(student),
      Course.findById(course)
    ]);

    if (!studentExists || !courseExists) {
      return res.status(404).json({
        success: false,
        data: {},
        message: 'Student or course not found'
      });
    }

    const grade = await Grade.create(req.body);
    const populatedGrade = await grade.populate('student', 'studentId firstName lastName').populate('course', 'courseCode courseName');

    return res.status(201).json({
      success: true,
      data: populatedGrade,
      message: 'Grade recorded successfully'
    });
  } catch (error) {
    next(error);
  }
});

router.put('/:id', authMiddleware, async (req, res, next) => {
  try {
    const grade = await Grade.findById(req.params.id);

    if (!grade) {
      return res.status(404).json({
        success: false,
        data: {},
        message: 'Grade not found'
      });
    }

    Object.assign(grade, req.body);
    await grade.save();
    await grade.populate('student', 'studentId firstName lastName');
    await grade.populate('course', 'courseCode courseName');

    return res.json({
      success: true,
      data: grade,
      message: 'Grade updated successfully'
    });
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', authMiddleware, async (req, res, next) => {
  try {
    const grade = await Grade.findByIdAndDelete(req.params.id);

    if (!grade) {
      return res.status(404).json({
        success: false,
        data: {},
        message: 'Grade not found'
      });
    }

    return res.json({
      success: true,
      data: {},
      message: 'Grade deleted successfully'
    });
  } catch (error) {
    next(error);
  }
});

router.get('/student/:id', async (req, res, next) => {
  try {
    const grades = await Grade.find({ student: req.params.id })
      .populate('student', 'studentId firstName lastName department semester')
      .populate('course', 'courseCode courseName credits');

    const points = grades.map((item) => gradePoints[item.grade] ?? 0);
    const gpa = points.length ? (points.reduce((sum, p) => sum + p, 0) / points.length).toFixed(2) : '0.00';

    return res.json({
      success: true,
      data: {
        grades,
        gpa: Number(gpa)
      },
      message: 'Student grade sheet fetched successfully'
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
