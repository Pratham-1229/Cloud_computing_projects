const state = {
  page: 1,
  limit: 10,
  sortBy: 'createdAt',
  order: 'desc',
  filters: {
    search: '',
    department: '',
    status: '',
    semester: ''
  },
  rows: []
};

async function loadStudents() {
  App.showLoader();
  try {
    const params = new URLSearchParams({
      page: state.page,
      limit: state.limit,
      sortBy: state.sortBy,
      order: state.order
    });

    Object.entries(state.filters).forEach(([key, value]) => {
      if (value) params.set(key, value);
    });

    const response = await App.apiFetch(`/students?${params.toString()}`);
    const { students, pagination } = response.data;

    state.rows = students;
    renderStudents(students);

    document.getElementById('page-info').textContent = `Page ${pagination.page} of ${pagination.pages || 1}`;
    document.getElementById('prev-page').disabled = pagination.page <= 1;
    document.getElementById('next-page').disabled = pagination.page >= (pagination.pages || 1);

    populateFilterOptions(students);
  } catch (error) {
    App.showToast(error.message, 'error');
  } finally {
    App.hideLoader();
  }
}

function renderStudents(students) {
  const tbody = document.getElementById('students-table');
  tbody.innerHTML = students
    .map(
      (student) => `
      <tr>
        <td>${student.studentId || '-'}</td>
        <td>${student.firstName} ${student.lastName}</td>
        <td>${student.department}</td>
        <td>${student.semester}</td>
        <td><span class="status-badge status-${student.status}">${student.status}</span></td>
        <td>
          <a class="btn btn-outline" href="student-profile.html?id=${student._id}">View</a>
          <a class="btn btn-outline" href="add-student.html?id=${student._id}">Edit</a>
          <button class="btn btn-danger" onclick="deleteStudent('${student._id}')">Delete</button>
        </td>
      </tr>
    `
    )
    .join('');
}

function populateFilterOptions(students) {
  const departmentSelect = document.getElementById('department-filter');
  const semesterSelect = document.getElementById('semester-filter');

  const departments = [...new Set(students.map((s) => s.department))].filter(Boolean);
  const semesters = [...new Set(students.map((s) => s.semester))].filter(Boolean).sort((a, b) => a - b);

  if (departmentSelect.options.length <= 1) {
    departments.forEach((dept) => {
      const opt = document.createElement('option');
      opt.value = dept;
      opt.textContent = dept;
      departmentSelect.appendChild(opt);
    });
  }

  if (semesterSelect.options.length <= 1) {
    semesters.forEach((sem) => {
      const opt = document.createElement('option');
      opt.value = sem;
      opt.textContent = `Semester ${sem}`;
      semesterSelect.appendChild(opt);
    });
  }
}

async function deleteStudent(id) {
  if (!confirm('Delete this student and all related records?')) return;

  App.showLoader();
  try {
    await App.apiFetch(`/students/${id}`, { method: 'DELETE' });
    App.showToast('Student deleted successfully');
    loadStudents();
  } catch (error) {
    App.showToast(error.message, 'error');
  } finally {
    App.hideLoader();
  }
}

function setupEvents() {
  document.getElementById('search').addEventListener('input', (event) => {
    state.filters.search = event.target.value;
    state.page = 1;
    loadStudents();
  });

  document.getElementById('department-filter').addEventListener('change', (event) => {
    state.filters.department = event.target.value;
    state.page = 1;
    loadStudents();
  });

  document.getElementById('status-filter').addEventListener('change', (event) => {
    state.filters.status = event.target.value;
    state.page = 1;
    loadStudents();
  });

  document.getElementById('semester-filter').addEventListener('change', (event) => {
    state.filters.semester = event.target.value;
    state.page = 1;
    loadStudents();
  });

  document.getElementById('prev-page').addEventListener('click', () => {
    if (state.page > 1) {
      state.page -= 1;
      loadStudents();
    }
  });

  document.getElementById('next-page').addEventListener('click', () => {
    state.page += 1;
    loadStudents();
  });

  document.querySelectorAll('th.sortable').forEach((header) => {
    header.addEventListener('click', () => {
      const key = header.dataset.sort;

      if (state.sortBy === key) {
        state.order = state.order === 'asc' ? 'desc' : 'asc';
      } else {
        state.sortBy = key;
        state.order = 'asc';
      }

      loadStudents();
    });
  });

  document.getElementById('export-csv').addEventListener('click', () => {
    const rows = [
      ['Student ID', 'First Name', 'Last Name', 'Email', 'Department', 'Semester', 'Status'],
      ...state.rows.map((s) => [s.studentId, s.firstName, s.lastName, s.email, s.department, s.semester, s.status])
    ];

    App.downloadCsv('students.csv', rows);
  });
}

document.addEventListener('DOMContentLoaded', () => {
  setupEvents();
  loadStudents();
});
