require('dotenv').config();

const connectDB = require('./config/db');
const Student = require('./models/Student');
const Course = require('./models/Course');
const Enrollment = require('./models/Enrollment');
const Grade = require('./models/Grade');

const departments = ['Computer Science', 'Electrical', 'Mechanical', 'Civil'];
const firstNames = ['Aarav', 'Diya', 'Rohan', 'Ananya', 'Vivaan', 'Ishita', 'Arjun', 'Kiara', 'Kabir', 'Meera', 'Advait', 'Nisha', 'Reyansh', 'Saanvi', 'Yash'];
const lastNames = ['Sharma', 'Patel', 'Verma', 'Reddy', 'Khan', 'Singh', 'Mehta', 'Iyer', 'Gupta', 'Das', 'Nair', 'Joshi', 'Bose', 'Pillai', 'Kapoor'];

const courseData = [
  { courseCode: 'CS101', courseName: 'Programming Fundamentals', department: 'Computer Science', credits: 4, semester: 1, instructor: 'Dr. N. Rao' },
  { courseCode: 'CS201', courseName: 'Data Structures', department: 'Computer Science', credits: 4, semester: 2, instructor: 'Dr. P. Menon' },
  { courseCode: 'EE101', courseName: 'Circuit Theory', department: 'Electrical', credits: 3, semester: 1, instructor: 'Dr. A. Kumar' },
  { courseCode: 'EE202', courseName: 'Digital Electronics', department: 'Electrical', credits: 3, semester: 2, instructor: 'Dr. S. Bhat' },
  { courseCode: 'ME101', courseName: 'Engineering Mechanics', department: 'Mechanical', credits: 3, semester: 1, instructor: 'Dr. V. Rao' },
  { courseCode: 'ME203', courseName: 'Thermodynamics', department: 'Mechanical', credits: 4, semester: 2, instructor: 'Dr. M. Jain' },
  { courseCode: 'CE101', courseName: 'Surveying', department: 'Civil', credits: 3, semester: 1, instructor: 'Dr. R. Sen' },
  { courseCode: 'CE204', courseName: 'Structural Analysis', department: 'Civil', credits: 4, semester: 2, instructor: 'Dr. T. Roy' }
];

const randomInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

const buildStudents = () =>
  Array.from({ length: 15 }, (_, i) => {
    const firstName = firstNames[i];
    const lastName = lastNames[i];
    const department = departments[i % departments.length];
    const semester = randomInt(1, 8);
    let gender = 'Other';

    if (i % 3 === 0) gender = 'Male';
    else if (i % 3 === 1) gender = 'Female';

    return {
      firstName,
      lastName,
      email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}@student.edu`,
      phone: `98${randomInt(10000000, 99999999)}`,
      dateOfBirth: new Date(2000 + (i % 5), i % 12, (i % 28) + 1),
      gender,
      address: `House ${i + 10}, Campus Road`,
      department,
      semester,
      status: i % 7 === 0 ? 'inactive' : 'active'
    };
  });

const seedData = async () => {
  await connectDB();

  try {
    await Promise.all([
      Grade.deleteMany({}),
      Enrollment.deleteMany({}),
      Student.deleteMany({}),
      Course.deleteMany({})
    ]);

    const students = await Student.insertMany(buildStudents());
    const courses = await Course.insertMany(courseData);

    const enrollmentDocs = [];
    const gradeDocs = [];

    for (const student of students) {
      const shuffledCourses = [...courses].sort(() => 0.5 - Math.random());
      const pickedCourses = shuffledCourses.slice(0, 3);

      for (const course of pickedCourses) {
        enrollmentDocs.push({ student: student._id, course: course._id });

        gradeDocs.push({
          student: student._id,
          course: course._id,
          marksObtained: randomInt(35, 98),
          totalMarks: 100,
          semester: student.semester,
          remarks: 'Seeded grade record'
        });
      }
    }

    await Enrollment.insertMany(enrollmentDocs, { ordered: false });
    await Grade.insertMany(gradeDocs);

    console.log('Seed completed successfully');
    console.log(`Students: ${students.length}`);
    console.log(`Courses: ${courses.length}`);
    console.log(`Enrollments: ${enrollmentDocs.length}`);
    console.log(`Grades: ${gradeDocs.length}`);
  } catch (error) {
    console.error('Seed failed:', error.message);
  } finally {
    await require('mongoose').disconnect();
    console.log('Disconnected from MongoDB Atlas');
  }
};

seedData();
