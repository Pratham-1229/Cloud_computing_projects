const express = require('express');
const Grade = require('../models/Grade');
const Student = require('../models/Student');

const router = express.Router();

router.get('/top-students', async (req, res, next) => {
  try {
    const topStudents = await Grade.aggregate([
      {
        $group: {
          _id: '$student',
          averageMarks: { $avg: '$marksObtained' },
          coursesTaken: { $sum: 1 }
        }
      },
      { $sort: { averageMarks: -1 } },
      { $limit: 10 },
      {
        $lookup: {
          from: 'students',
          localField: '_id',
          foreignField: '_id',
          as: 'student'
        }
      },
      { $unwind: '$student' },
      {
        $project: {
          _id: 0,
          studentId: '$student.studentId',
          firstName: '$student.firstName',
          lastName: '$student.lastName',
          department: '$student.department',
          averageMarks: { $round: ['$averageMarks', 2] },
          coursesTaken: 1
        }
      }
    ]);

    return res.json({
      success: true,
      data: topStudents,
      message: 'Top students report generated successfully'
    });
  } catch (error) {
    next(error);
  }
});

router.get('/department-summary', async (req, res, next) => {
  try {
    const summary = await Student.aggregate([
      {
        $group: {
          _id: '$department',
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } }
    ]);

    return res.json({
      success: true,
      data: summary,
      message: 'Department summary report generated successfully'
    });
  } catch (error) {
    next(error);
  }
});

router.get('/pass-fail', async (req, res, next) => {
  try {
    const passFailRatio = await Grade.aggregate([
      {
        $lookup: {
          from: 'courses',
          localField: 'course',
          foreignField: '_id',
          as: 'course'
        }
      },
      { $unwind: '$course' },
      {
        $group: {
          _id: '$course.courseName',
          passCount: {
            $sum: {
              $cond: [{ $ne: ['$grade', 'F'] }, 1, 0]
            }
          },
          failCount: {
            $sum: {
              $cond: [{ $eq: ['$grade', 'F'] }, 1, 0]
            }
          }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    return res.json({
      success: true,
      data: passFailRatio,
      message: 'Pass/fail report generated successfully'
    });
  } catch (error) {
    next(error);
  }
});

router.get('/semester-performance', async (req, res, next) => {
  try {
    const performance = await Grade.aggregate([
      {
        $group: {
          _id: '$semester',
          averageMarks: { $avg: '$marksObtained' },
          totalGrades: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } },
      {
        $project: {
          _id: 1,
          averageMarks: { $round: ['$averageMarks', 2] },
          totalGrades: 1
        }
      }
    ]);

    return res.json({
      success: true,
      data: performance,
      message: 'Semester performance report generated successfully'
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
