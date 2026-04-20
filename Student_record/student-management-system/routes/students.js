const express = require('express');
const Student = require('../models/Student');
const Grade = require('../models/Grade');
const Enrollment = require('../models/Enrollment');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/stats/summary', async (req, res, next) => {
  try {
    const [totals, departments, statuses] = await Promise.all([
      Student.aggregate([
        {
          $group: {
            _id: null,
            totalStudents: { $sum: 1 },
            activeStudents: {
              $sum: {
                $cond: [{ $eq: ['$status', 'active'] }, 1, 0]
              }
            }
          }
        }
      ]),
      Student.aggregate([
        {
          $group: {
            _id: '$department',
            count: { $sum: 1 }
          }
        },
        { $sort: { count: -1 } }
      ]),
      Student.aggregate([
        {
          $group: {
            _id: '$status',
            count: { $sum: 1 }
          }
        },
        { $sort: { count: -1 } }
      ])
    ]);

    const summary = totals[0] || { totalStudents: 0, activeStudents: 0 };

    return res.json({
      success: true,
      data: {
        totalStudents: summary.totalStudents,
        activeStudents: summary.activeStudents,
        departmentBreakdown: departments,
        statusBreakdown: statuses
      },
      message: 'Student summary fetched successfully'
    });
  } catch (error) {
    next(error);
  }
});

router.get('/', async (req, res, next) => {
  try {
    const {
      search = '',
      department,
      status,
      semester,
      page = 1,
      limit = 10,
      sortBy = 'createdAt',
      order = 'desc'
    } = req.query;

    const numericPage = Math.max(Number(page) || 1, 1);
    const numericLimit = Math.max(Number(limit) || 10, 1);

    const query = {};

    if (search.trim()) {
      query.$or = [
        { studentId: { $regex: search, $options: 'i' } },
        { firstName: { $regex: search, $options: 'i' } },
        { lastName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }

    if (department) query.department = department;
    if (status) query.status = status;
    if (semester) query.semester = Number(semester);

    const sortOrder = order === 'asc' ? 1 : -1;

    const [students, total] = await Promise.all([
      Student.find(query)
        .sort({ [sortBy]: sortOrder })
        .skip((numericPage - 1) * numericLimit)
        .limit(numericLimit),
      Student.countDocuments(query)
    ]);

    return res.json({
      success: true,
      data: {
        students,
        pagination: {
          total,
          page: numericPage,
          limit: numericLimit,
          pages: Math.ceil(total / numericLimit)
        }
      },
      message: 'Students fetched successfully'
    });
  } catch (error) {
    next(error);
  }
});

router.get('/:id/grades', async (req, res, next) => {
  try {
    const grades = await Grade.find({ student: req.params.id }).populate('course');

    return res.json({
      success: true,
      data: grades,
      message: 'Student grades fetched successfully'
    });
  } catch (error) {
    next(error);
  }
});

router.get('/:id/courses', async (req, res, next) => {
  try {
    const enrollments = await Enrollment.find({ student: req.params.id }).populate('course').populate('student');

    return res.json({
      success: true,
      data: enrollments,
      message: 'Student courses fetched successfully'
    });
  } catch (error) {
    next(error);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const student = await Student.findById(req.params.id);

    if (!student) {
      return res.status(404).json({
        success: false,
        data: {},
        message: 'Student not found'
      });
    }

    const [grades, courses] = await Promise.all([
      Grade.find({ student: student._id }).populate('course'),
      Enrollment.find({ student: student._id }).populate('course').populate('student')
    ]);

    return res.json({
      success: true,
      data: {
        student,
        grades,
        courses
      },
      message: 'Student details fetched successfully'
    });
  } catch (error) {
    next(error);
  }
});

router.post('/', authMiddleware, async (req, res, next) => {
  try {
    const student = await Student.create(req.body);

    return res.status(201).json({
      success: true,
      data: student,
      message: 'Student created successfully'
    });
  } catch (error) {
    next(error);
  }
});

router.put('/:id', authMiddleware, async (req, res, next) => {
  try {
    const student = await Student.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    if (!student) {
      return res.status(404).json({
        success: false,
        data: {},
        message: 'Student not found'
      });
    }

    return res.json({
      success: true,
      data: student,
      message: 'Student updated successfully'
    });
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', authMiddleware, async (req, res, next) => {
  try {
    const student = await Student.findById(req.params.id);

    if (!student) {
      return res.status(404).json({
        success: false,
        data: {},
        message: 'Student not found'
      });
    }

    await Promise.all([
      Grade.deleteMany({ student: req.params.id }),
      Enrollment.deleteMany({ student: req.params.id }),
      Student.findByIdAndDelete(req.params.id)
    ]);

    return res.json({
      success: true,
      data: {},
      message: 'Student and related records deleted successfully'
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
