let deptChart;
let statusChart;

async function loadDashboard() {
  App.showLoader();
  try {
    const [statsResponse, studentsResponse, coursesResponse] = await Promise.all([
      App.apiFetch('/students/stats/summary'),
      App.apiFetch('/students?limit=5&page=1&sortBy=createdAt&order=desc'),
      App.apiFetch('/courses')
    ]);

    const stats = statsResponse.data;
    const students = studentsResponse.data.students;
    const courses = coursesResponse.data;

    document.getElementById('total-students').textContent = stats.totalStudents || 0;
    document.getElementById('active-students').textContent = stats.activeStudents || 0;
    document.getElementById('total-courses').textContent = courses.length;
    document.getElementById('total-departments').textContent = stats.departmentBreakdown.length;

    renderRecentStudents(students);
    renderCharts(stats);
  } catch (error) {
    App.showToast(error.message, 'error');
  } finally {
    App.hideLoader();
  }
}

function renderRecentStudents(students) {
  const tbody = document.getElementById('recent-students');
  tbody.innerHTML = students
    .map(
      (student) => `
      <tr>
        <td>${student.studentId || '-'}</td>
        <td>${student.firstName} ${student.lastName}</td>
        <td>${student.department}</td>
        <td><span class="status-badge status-${student.status}">${student.status}</span></td>
        <td>${App.formatDate(student.enrollmentDate)}</td>
      </tr>
    `
    )
    .join('');
}

function renderCharts(stats) {
  const deptLabels = stats.departmentBreakdown.map((item) => item._id);
  const deptValues = stats.departmentBreakdown.map((item) => item.count);

  const statusLabels = stats.statusBreakdown.map((item) => item._id);
  const statusValues = stats.statusBreakdown.map((item) => item.count);

  if (deptChart) deptChart.destroy();
  if (statusChart) statusChart.destroy();

  deptChart = new Chart(document.getElementById('dept-chart'), {
    type: 'bar',
    data: {
      labels: deptLabels,
      datasets: [{
        label: 'Students',
        data: deptValues,
        backgroundColor: '#3b82f6'
      }]
    },
    options: { responsive: true, maintainAspectRatio: false }
  });

  statusChart = new Chart(document.getElementById('status-chart'), {
    type: 'pie',
    data: {
      labels: statusLabels,
      datasets: [{
        data: statusValues,
        backgroundColor: ['#22c55e', '#ef4444', '#3b82f6', '#f59e0b']
      }]
    },
    options: { responsive: true, maintainAspectRatio: false }
  });
}

document.addEventListener('DOMContentLoaded', loadDashboard);
