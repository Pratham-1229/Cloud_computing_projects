const profileParams = new URLSearchParams(globalThis.location.search);
const profileStudentId = profileParams.get('id');

function activateTab(tabName) {
  document.querySelectorAll('.tab-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.tab === tabName);
  });

  document.querySelectorAll('.tab-panel').forEach((panel) => {
    panel.classList.toggle('active', panel.id === `tab-${tabName}`);
  });
}

function renderInfo(student) {
  document.getElementById('student-name').textContent = `${student.firstName} ${student.lastName}`;

  document.getElementById('student-info').innerHTML = `
    <div class="form-grid">
      <div><strong>Student ID:</strong> ${student.studentId || '-'}</div>
      <div><strong>Email:</strong> ${student.email || '-'}</div>
      <div><strong>Phone:</strong> ${student.phone || '-'}</div>
      <div><strong>Department:</strong> ${student.department || '-'}</div>
      <div><strong>Semester:</strong> ${student.semester || '-'}</div>
      <div><strong>Status:</strong> <span class="status-badge status-${student.status}">${student.status}</span></div>
      <div><strong>Date of Birth:</strong> ${App.formatDate(student.dateOfBirth)}</div>
      <div><strong>Enrolled:</strong> ${App.formatDate(student.enrollmentDate)}</div>
      <div style="grid-column:1/-1;"><strong>Address:</strong> ${student.address || '-'}</div>
    </div>
  `;
}

function renderGrades(grades) {
  const tbody = document.getElementById('grades-body');
  tbody.innerHTML = grades
    .map(
      (item) => `
      <tr>
        <td>${item.course?.courseName || '-'}</td>
        <td>${item.marksObtained}/${item.totalMarks}</td>
        <td><span class="grade-badge grade-${item.grade}">${item.grade}</span></td>
        <td>${item.semester || '-'}</td>
      </tr>
    `
    )
    .join('');
}

function renderCourses(courses) {
  const tbody = document.getElementById('courses-body');
  tbody.innerHTML = courses
    .map(
      (entry) => `
      <tr>
        <td>${entry.course?.courseCode || '-'}</td>
        <td>${entry.course?.courseName || '-'}</td>
        <td>${entry.course?.department || '-'}</td>
        <td>${entry.course?.credits || '-'}</td>
      </tr>
    `
    )
    .join('');
}

function calculateGpa(grades) {
  const pointMap = { A: 4, B: 3, C: 2, D: 1, F: 0 };
  if (!grades.length) return 0;

  const points = grades.reduce((sum, grade) => sum + (pointMap[grade.grade] ?? 0), 0);
  return Number((points / grades.length).toFixed(2));
}

async function loadProfile() {
  if (!profileStudentId) {
    App.showToast('Student id is missing', 'error');
    return;
  }

  App.showLoader();
  try {
    const response = await App.apiFetch(`/students/${profileStudentId}`);
    const { student, grades, courses } = response.data;

    renderInfo(student);
    renderGrades(grades);
    renderCourses(courses);
    document.getElementById('student-gpa').textContent = calculateGpa(grades);
  } catch (error) {
    App.showToast(error.message, 'error');
  } finally {
    App.hideLoader();
  }
}

document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => activateTab(btn.dataset.tab));
  });

  loadProfile();
});
