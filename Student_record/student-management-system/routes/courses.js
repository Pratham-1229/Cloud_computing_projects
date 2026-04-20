const express = require('express');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const Student = require('../models/Student');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', async (req, res, next) => {
  try {
    const query = {};
    if (req.query.department) query.department = req.query.department;

    const courses = await Course.find(query).sort({ createdAt: -1 });

    return res.json({
      success: true,
      data: courses,
      message: 'Courses fetched successfully'
    });
  } catch (error) {
    next(error);
  }
});

router.post('/enroll', authMiddleware, async (req, res, next) => {
  try {
    const { studentId, courseId } = req.body;

    if (!studentId || !courseId) {
      return res.status(400).json({
        success: false,
        data: {},
        message: 'studentId and courseId are required'
      });
    }

    const [student, course] = await Promise.all([
      Student.findById(studentId),
      Course.findById(courseId)
    ]);

    if (!student || !course) {
      return res.status(404).json({
        success: false,
        data: {},
        message: 'Student or course not found'
      });
    }

    const enrollment = await Enrollment.create({ student: student._id, course: course._id });
    const populatedEnrollment = await enrollment.populate('student').populate('course');

    return res.status(201).json({
      success: true,
      data: populatedEnrollment,
      message: 'Student enrolled successfully'
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        data: {},
        message: 'Student is already enrolled in this course'
      });
    }
    next(error);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.id);

    if (!course) {
      return res.status(404).json({
        success: false,
        data: {},
        message: 'Course not found'
      });
    }

    return res.json({
      success: true,
      data: course,
      message: 'Course fetched successfully'
    });
  } catch (error) {
    next(error);
  }
});

router.post('/', authMiddleware, async (req, res, next) => {
  try {
    const course = await Course.create(req.body);

    return res.status(201).json({
      success: true,
      data: course,
      message: 'Course created successfully'
    });
  } catch (error) {
    next(error);
  }
});

router.put('/:id', authMiddleware, async (req, res, next) => {
  try {
    const course = await Course.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    if (!course) {
      return res.status(404).json({
        success: false,
        data: {},
        message: 'Course not found'
      });
    }

    return res.json({
      success: true,
      data: course,
      message: 'Course updated successfully'
    });
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', authMiddleware, async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.id);

    if (!course) {
      return res.status(404).json({
        success: false,
        data: {},
        message: 'Course not found'
      });
    }

    await Promise.all([
      Enrollment.deleteMany({ course: req.params.id }),
      Course.findByIdAndDelete(req.params.id)
    ]);

    return res.json({
      success: true,
      data: {},
      message: 'Course deleted successfully'
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
