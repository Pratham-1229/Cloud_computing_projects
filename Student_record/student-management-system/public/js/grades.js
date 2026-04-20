let currentStep = 1;

const gradeState = {
  students: [],
  courses: []
};

function showStep(step) {
  currentStep = Math.max(1, Math.min(3, step));

  document.querySelectorAll('.step').forEach((item) => {
    item.classList.toggle('active', Number(item.dataset.step) === currentStep);
  });

  for (let i = 1; i <= 3; i += 1) {
    document.getElementById(`step-${i}`).style.display = i === currentStep ? 'block' : 'none';
  }

  document.getElementById('prev-step').style.display = currentStep === 1 ? 'none' : 'inline-block';
  document.getElementById('next-step').style.display = currentStep === 3 ? 'none' : 'inline-block';
  document.getElementById('save-grade').style.display = currentStep === 3 ? 'inline-block' : 'none';
}

async function loadInitialOptions() {
  App.showLoader();
  try {
    const [studentsResponse, coursesResponse] = await Promise.all([
      App.apiFetch('/students?limit=200&page=1'),
      App.apiFetch('/courses')
    ]);

    gradeState.students = studentsResponse.data.students;
    gradeState.courses = coursesResponse.data;

    const studentSelect = document.getElementById('grade-student');
    const courseSelect = document.getElementById('grade-course');

    studentSelect.innerHTML = '<option value="">Select student</option>' +
      gradeState.students
        .map((s) => `<option value="${s._id}">${s.studentId || '-'} - ${s.firstName} ${s.lastName}</option>`)
        .join('');

    courseSelect.innerHTML = '<option value="">Select course</option>' +
      gradeState.courses
        .map((c) => `<option value="${c._id}">${c.courseCode} - ${c.courseName}</option>`)
        .join('');
  } catch (error) {
    App.showToast(error.message, 'error');
  } finally {
    App.hideLoader();
  }
}

async function loadGrades() {
  App.showLoader();
  try {
    const response = await App.apiFetch('/grades');

    const tbody = document.getElementById('grades-table');
    tbody.innerHTML = response.data
      .map(
        (grade) => `
      <tr>
        <td>${grade.student?.firstName || ''} ${grade.student?.lastName || ''}</td>
        <td>${grade.course?.courseName || '-'}</td>
        <td>${grade.marksObtained}/${grade.totalMarks}</td>
        <td><span class="grade-badge grade-${grade.grade}">${grade.grade}</span></td>
        <td>${grade.semester || '-'}</td>
        <td><button class="btn btn-danger" onclick="deleteGrade('${grade._id}')">Delete</button></td>
      </tr>
    `
      )
      .join('');
  } catch (error) {
    App.showToast(error.message, 'error');
  } finally {
    App.hideLoader();
  }
}

async function deleteGrade(id) {
  if (!confirm('Delete this grade?')) return;

  App.showLoader();
  try {
    await App.apiFetch(`/grades/${id}`, { method: 'DELETE' });
    App.showToast('Grade deleted');
    loadGrades();
  } catch (error) {
    App.showToast(error.message, 'error');
  } finally {
    App.hideLoader();
  }
}

function setupStepper() {
  document.getElementById('prev-step').addEventListener('click', () => showStep(currentStep - 1));
  document.getElementById('next-step').addEventListener('click', () => showStep(currentStep + 1));
}

function setupForm() {
  document.getElementById('grade-form').addEventListener('submit', async (event) => {
    event.preventDefault();

    const payload = {
      student: document.getElementById('grade-student').value,
      course: document.getElementById('grade-course').value,
      marksObtained: Number(document.getElementById('marksObtained').value),
      totalMarks: Number(document.getElementById('totalMarks').value || 100),
      semester: Number(document.getElementById('gradeSemester').value),
      remarks: document.getElementById('gradeRemarks').value.trim()
    };

    App.showLoader();
    try {
      await App.apiFetch('/grades', {
        method: 'POST',
        body: JSON.stringify(payload)
      });

      App.showToast('Grade saved successfully');
      document.getElementById('grade-form').reset();
      showStep(1);
      loadGrades();
    } catch (error) {
      App.showToast(error.message, 'error');
    } finally {
      App.hideLoader();
    }
  });
}

document.addEventListener('DOMContentLoaded', () => {
  showStep(1);
  setupStepper();
  setupForm();
  loadInitialOptions();
  loadGrades();
});
