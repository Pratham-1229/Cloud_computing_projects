const params = new URLSearchParams(globalThis.location.search);
const studentId = params.get('id');

function getPayload() {
  return {
    firstName: document.getElementById('firstName').value.trim(),
    lastName: document.getElementById('lastName').value.trim(),
    email: document.getElementById('email').value.trim(),
    phone: document.getElementById('phone').value.trim(),
    dateOfBirth: document.getElementById('dateOfBirth').value || null,
    gender: document.getElementById('gender').value || null,
    address: document.getElementById('address').value.trim(),
    department: document.getElementById('department').value.trim(),
    semester: Number(document.getElementById('semester').value || 1),
    status: document.getElementById('status').value
  };
}

function fillForm(student) {
  document.getElementById('studentId').value = student.studentId || '';
  document.getElementById('firstName').value = student.firstName || '';
  document.getElementById('lastName').value = student.lastName || '';
  document.getElementById('email').value = student.email || '';
  document.getElementById('phone').value = student.phone || '';
  document.getElementById('dateOfBirth').value = student.dateOfBirth ? student.dateOfBirth.split('T')[0] : '';
  document.getElementById('gender').value = student.gender || '';
  document.getElementById('address').value = student.address || '';
  document.getElementById('department').value = student.department || '';
  document.getElementById('semester').value = student.semester || 1;
  document.getElementById('status').value = student.status || 'active';
}

async function loadStudentForEdit() {
  if (!studentId) return;

  App.showLoader();
  try {
    const response = await App.apiFetch(`/students/${studentId}`);
    fillForm(response.data.student);
    document.getElementById('form-title').textContent = 'Edit Student';
  } catch (error) {
    App.showToast(error.message, 'error');
  } finally {
    App.hideLoader();
  }
}

function setupSubmit() {
  document.getElementById('student-form').addEventListener('submit', async (event) => {
    event.preventDefault();
    App.showLoader();

    try {
      const payload = getPayload();
      if (studentId) {
        await App.apiFetch(`/students/${studentId}`, {
          method: 'PUT',
          body: JSON.stringify(payload)
        });
        App.showToast('Student updated successfully');
      } else {
        await App.apiFetch('/students', {
          method: 'POST',
          body: JSON.stringify(payload)
        });
        App.showToast('Student created successfully');
      }

      setTimeout(() => {
        globalThis.location.href = 'students.html';
      }, 500);
    } catch (error) {
      App.showToast(error.message, 'error');
    } finally {
      App.hideLoader();
    }
  });
}

document.addEventListener('DOMContentLoaded', () => {
  setupSubmit();
  loadStudentForEdit();
});
