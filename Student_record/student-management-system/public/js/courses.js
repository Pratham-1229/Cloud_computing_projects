let editingCourseId = null;

function openModal(edit = false) {
  document.getElementById('course-modal').classList.add('open');
  document.getElementById('course-modal-title').textContent = edit ? 'Edit Course' : 'Add Course';
}

function closeModal() {
  document.getElementById('course-modal').classList.remove('open');
  document.getElementById('course-form').reset();
  editingCourseId = null;
}

function fillCourseForm(course) {
  document.getElementById('courseCode').value = course.courseCode || '';
  document.getElementById('courseName').value = course.courseName || '';
  document.getElementById('courseDepartment').value = course.department || '';
  document.getElementById('credits').value = course.credits || 3;
  document.getElementById('courseSemester').value = course.semester || '';
  document.getElementById('instructor').value = course.instructor || '';
  document.getElementById('description').value = course.description || '';
}

function getCoursePayload() {
  return {
    courseCode: document.getElementById('courseCode').value.trim(),
    courseName: document.getElementById('courseName').value.trim(),
    department: document.getElementById('courseDepartment').value.trim(),
    credits: Number(document.getElementById('credits').value || 3),
    semester: Number(document.getElementById('courseSemester').value || 1),
    instructor: document.getElementById('instructor').value.trim(),
    description: document.getElementById('description').value.trim()
  };
}

async function loadCourses() {
  App.showLoader();
  try {
    const departmentFilter = document.getElementById('course-department-filter').value.trim();
    const query = departmentFilter ? `?department=${encodeURIComponent(departmentFilter)}` : '';
    const response = await App.apiFetch(`/courses${query}`);

    const tbody = document.getElementById('courses-table');
    tbody.innerHTML = response.data
      .map(
        (course) => `
      <tr>
        <td>${course.courseCode}</td>
        <td>${course.courseName}</td>
        <td>${course.department}</td>
        <td>${course.credits}</td>
        <td>${course.semester || '-'}</td>
        <td>${course.instructor || '-'}</td>
        <td>
          <button class="btn btn-outline" onclick="editCourse('${course._id}')">Edit</button>
          <button class="btn btn-danger" onclick="deleteCourse('${course._id}')">Delete</button>
        </td>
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

async function editCourse(id) {
  App.showLoader();
  try {
    const response = await App.apiFetch(`/courses/${id}`);
    editingCourseId = id;
    fillCourseForm(response.data);
    openModal(true);
  } catch (error) {
    App.showToast(error.message, 'error');
  } finally {
    App.hideLoader();
  }
}

async function deleteCourse(id) {
  if (!confirm('Delete this course?')) return;

  App.showLoader();
  try {
    await App.apiFetch(`/courses/${id}`, { method: 'DELETE' });
    App.showToast('Course deleted successfully');
    loadCourses();
  } catch (error) {
    App.showToast(error.message, 'error');
  } finally {
    App.hideLoader();
  }
}

function setupCourseForm() {
  document.getElementById('course-form').addEventListener('submit', async (event) => {
    event.preventDefault();
    App.showLoader();

    try {
      const payload = getCoursePayload();

      if (editingCourseId) {
        await App.apiFetch(`/courses/${editingCourseId}`, {
          method: 'PUT',
          body: JSON.stringify(payload)
        });
        App.showToast('Course updated');
      } else {
        await App.apiFetch('/courses', {
          method: 'POST',
          body: JSON.stringify(payload)
        });
        App.showToast('Course created');
      }

      closeModal();
      loadCourses();
    } catch (error) {
      App.showToast(error.message, 'error');
    } finally {
      App.hideLoader();
    }
  });
}

document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('open-course-modal').addEventListener('click', () => openModal(false));
  document.getElementById('close-course-modal').addEventListener('click', closeModal);
  document.getElementById('course-department-filter').addEventListener('input', loadCourses);

  setupCourseForm();
  loadCourses();
});
