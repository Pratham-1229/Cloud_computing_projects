let topStudentsChart;
let departmentChart;
let passFailChart;
let semesterChart;

function destroyCharts() {
  [topStudentsChart, departmentChart, passFailChart, semesterChart].forEach((chart) => {
    if (chart) chart.destroy();
  });
}

async function loadReports() {
  App.showLoader();
  try {
    const [topResponse, departmentResponse, passFailResponse, semesterResponse] = await Promise.all([
      App.apiFetch('/reports/top-students'),
      App.apiFetch('/reports/department-summary'),
      App.apiFetch('/reports/pass-fail'),
      App.apiFetch('/reports/semester-performance')
    ]);

    destroyCharts();

    topStudentsChart = new Chart(document.getElementById('topStudentsChart'), {
      type: 'bar',
      data: {
        labels: topResponse.data.map((item) => `${item.firstName} ${item.lastName}`),
        datasets: [{ label: 'Average Marks', data: topResponse.data.map((item) => item.averageMarks), backgroundColor: '#1e40af' }]
      },
      options: { responsive: true, maintainAspectRatio: false }
    });

    departmentChart = new Chart(document.getElementById('departmentChart'), {
      type: 'doughnut',
      data: {
        labels: departmentResponse.data.map((item) => item._id),
        datasets: [{ data: departmentResponse.data.map((item) => item.count), backgroundColor: ['#1e40af', '#3b82f6', '#22c55e', '#f59e0b', '#ef4444'] }]
      },
      options: { responsive: true, maintainAspectRatio: false }
    });

    passFailChart = new Chart(document.getElementById('passFailChart'), {
      type: 'bar',
      data: {
        labels: passFailResponse.data.map((item) => item._id),
        datasets: [
          { label: 'Pass', data: passFailResponse.data.map((item) => item.passCount), backgroundColor: '#22c55e' },
          { label: 'Fail', data: passFailResponse.data.map((item) => item.failCount), backgroundColor: '#ef4444' }
        ]
      },
      options: { responsive: true, maintainAspectRatio: false }
    });

    semesterChart = new Chart(document.getElementById('semesterChart'), {
      type: 'line',
      data: {
        labels: semesterResponse.data.map((item) => `Sem ${item._id}`),
        datasets: [{ label: 'Average Marks', data: semesterResponse.data.map((item) => item.averageMarks), borderColor: '#3b82f6', backgroundColor: 'rgba(59,130,246,0.2)', tension: 0.3 }]
      },
      options: { responsive: true, maintainAspectRatio: false }
    });
  } catch (error) {
    App.showToast(error.message, 'error');
  } finally {
    App.hideLoader();
  }
}

document.addEventListener('DOMContentLoaded', loadReports);
