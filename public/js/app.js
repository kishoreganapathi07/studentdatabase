'use strict';

const API_URL = '/api/students';
let students = [];
let editingStudentId = null;
let isSavingStudent = false;
let toastTimer = null;

const elements = {
  totalStudents: document.getElementById('total-students'),
  departmentCount: document.getElementById('department-count'),
  firstYearCount: document.getElementById('first-year-count'),
  secondYearCount: document.getElementById('second-year-count'),
  resultCount: document.getElementById('student-result-count'),
  search: document.getElementById('student-search'),
  filterForm: document.getElementById('student-filters'),
  toastRegion: document.getElementById('toast-region'),
  departmentFilter: document.getElementById('department-filter'),
  yearFilter: document.getElementById('year-filter'),
  tableBody: document.getElementById('student-table-body'),
  tableSummary: document.getElementById('table-summary'),
  form: document.getElementById('student-form'),
  formHeading: document.getElementById('form-heading'),
  formMessage: document.getElementById('form-message'),
  registerNumber: document.getElementById('register-number'),
  fullName: document.getElementById('full-name'),
  email: document.getElementById('student-email'),
  phone: document.getElementById('student-phone'),
  gender: document.getElementById('student-gender'),
  department: document.getElementById('student-department'),
  year: document.getElementById('student-year'),
  address: document.getElementById('student-address'),
  detailsDialog: document.getElementById('student-details-dialog'),
  deleteDialog: document.getElementById('delete-confirm-dialog'),
  deleteMessage: document.getElementById('delete-confirm-message'),
  confirmDeleteButton: document.getElementById('confirm-delete-button'),
  detailsContent: document.getElementById('student-details-content')
};

const formSubmitButton = elements.form.querySelector('button[type="submit"]');

function getYearLabel(year) {
  const labels = {
    '1': 'First Year',
    '2': 'Second Year',
    '3': 'Third Year',
    '4': 'Fourth Year'
  };
  return labels[String(year)] || `Year ${year}`;
}

function normalizeStudent(record) {
  return {
    id: Number(record.id),
    registerNumber: record.student_id,
    fullName: record.full_name,
    email: record.email,
    phone: record.phone || '',
    gender: record.gender || '',
    department: record.department,
    year: String(record.year),
    address: record.address || '',
    createdAt: record.created_at
  };
}

function toApiStudent(student) {
  return {
    student_id: student.registerNumber,
    full_name: student.fullName,
    email: student.email,
    phone: student.phone || null,
    gender: student.gender || null,
    department: student.department,
    year: Number(student.year),
    address: student.address || null
  };
}

async function requestJson(url, options = {}) {
  let response;
  try {
    response = await fetch(url, {
      ...options,
      headers: {
        ...(options.body ? { 'Content-Type': 'application/json' } : {}),
        ...options.headers
      }
    });
  } catch (error) {
    throw new Error('Could not reach the server. Check your connection and try again.');
  }

  let result;
  try {
    result = await response.json();
  } catch (error) {
    throw new Error('The server returned an unreadable response. Please try again.');
  }

  if (!response.ok || result.success === false) {
    throw new Error(result?.error?.message || 'The request could not be completed.');
  }
  return result;
}

function updateDashboardStatistics() {
  elements.totalStudents.textContent = String(students.length);
  elements.departmentCount.textContent = String(
    new Set(students.map((student) => student.department)).size
  );
  elements.firstYearCount.textContent = String(
    students.filter((student) => student.year === '1').length
  );
  elements.secondYearCount.textContent = String(
    students.filter((student) => student.year === '2').length
  );
}

function getFilteredStudents() {
  const query = elements.search.value.trim().toLocaleLowerCase();
  const department = elements.departmentFilter.value;
  const year = elements.yearFilter.value;

  return students.filter((student) => {
    const matchesQuery = !query ||
      student.fullName.toLocaleLowerCase().includes(query) ||
      student.registerNumber.toLocaleLowerCase().includes(query);
    const matchesDepartment = !department || student.department === department;
    const matchesYear = !year || student.year === year;
    return matchesQuery && matchesDepartment && matchesYear;
  });
}

function createActionButton(label, action, studentId, className) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = `action-button ${className}`;
  button.dataset.action = action;
  button.dataset.studentId = String(studentId);
  button.textContent = label;
  return button;
}

function createStudentRow(student) {
  const row = document.createElement('tr');
  const values = [
    student.registerNumber,
    student.fullName,
    student.email,
    student.department,
    getYearLabel(student.year)
  ];

  values.forEach((value) => {
    const cell = document.createElement('td');
    cell.textContent = value;
    row.append(cell);
  });

  const actionsCell = document.createElement('td');
  actionsCell.append(
    createActionButton('View', 'view', student.id, 'action-button-edit'),
    createActionButton('Edit', 'edit', student.id, 'action-button-edit'),
    createActionButton('Delete', 'delete', student.id, 'action-button-delete')
  );
  row.append(actionsCell);
  return row;
}

function renderEmptyState(message, hint, isLoading = false) {
  const row = document.createElement('tr');
  row.className = 'empty-state-row';
  const cell = document.createElement('td');
  cell.colSpan = 6;

  const content = document.createElement('div');
  content.className = 'empty-state';
  const icon = document.createElement('span');
  icon.className = isLoading ? 'empty-state-icon loading-spinner' : 'empty-state-icon';
  icon.setAttribute('aria-hidden', 'true');
  if (!isLoading) icon.textContent = '▤';
  const title = document.createElement('strong');
  title.textContent = message;
  const description = document.createElement('span');
  description.textContent = hint;

  content.append(icon, title, description);
  cell.append(content);
  row.append(cell);
  elements.tableBody.replaceChildren(row);
}

function renderStudents() {
  const visibleStudents = getFilteredStudents();
  elements.resultCount.textContent = `${visibleStudents.length} ${visibleStudents.length === 1 ? 'student' : 'students'}`;
  elements.tableSummary.textContent = visibleStudents.length === students.length
    ? `Showing all ${students.length} ${students.length === 1 ? 'student' : 'students'}`
    : `Showing ${visibleStudents.length} of ${students.length} students`;

  if (visibleStudents.length === 0) {
    renderEmptyState(
      students.length ? 'No matching students found' : 'No student records to display',
      students.length ? 'Try changing your search or filters.' : 'Add a student to begin.'
    );
    return;
  }

  elements.tableBody.replaceChildren(...visibleStudents.map(createStudentRow));
}

function renderDashboard() {
  updateDashboardStatistics();
  renderStudents();
}

function showToast(message, state = 'success') {
  if (!elements.toastRegion) return;
  if (toastTimer) window.clearTimeout(toastTimer);

  const toast = document.createElement('div');
  toast.className = `toast toast-${state}`;
  toast.setAttribute('role', state === 'error' ? 'alert' : 'status');
  const text = document.createElement('span');
  text.textContent = message;
  const dismiss = document.createElement('button');
  dismiss.type = 'button';
  dismiss.className = 'toast-dismiss';
  dismiss.setAttribute('aria-label', 'Dismiss notification');
  dismiss.textContent = '×';
  dismiss.addEventListener('click', () => toast.remove());
  toast.append(text, dismiss);
  elements.toastRegion.replaceChildren(toast);
  toastTimer = window.setTimeout(() => toast.remove(), 6000);
}

function showFormMessage(message, state = 'success') {
  elements.formMessage.textContent = message;
  elements.formMessage.dataset.state = state;
  showToast(message, state);
}

function clearFormMessage() {
  elements.formMessage.textContent = '';
  elements.formMessage.removeAttribute('data-state');
  elements.form.querySelectorAll('[aria-invalid="true"]').forEach((field) => {
    field.removeAttribute('aria-invalid');
  });
}

function setFormSaving(isSaving) {
  isSavingStudent = isSaving;
  elements.form.querySelectorAll('input, select, textarea').forEach((field) => {
    field.disabled = isSaving;
  });
  formSubmitButton.disabled = isSaving;
  formSubmitButton.textContent = isSaving
    ? (editingStudentId === null ? 'Saving…' : 'Updating…')
    : (editingStudentId === null ? 'Save student' : 'Update student');
}

function resetStudentForm() {
  elements.form.reset();
  editingStudentId = null;
  elements.formHeading.textContent = 'Add a Student';
  setFormSaving(false);
}

function readFormValues() {
  return {
    registerNumber: elements.registerNumber.value.trim(),
    fullName: elements.fullName.value.trim(),
    email: elements.email.value.trim(),
    phone: elements.phone.value.trim(),
    gender: elements.gender.value,
    department: elements.department.value,
    year: elements.year.value,
    address: elements.address.value.trim()
  };
}

function validateBrowserForm() {
  const fields = Array.from(elements.form.querySelectorAll('input, select, textarea'));
  fields.forEach((field) => field.removeAttribute('aria-invalid'));
  const invalidField = fields.find((field) => !field.checkValidity());
  if (!invalidField) return true;

  invalidField.setAttribute('aria-invalid', 'true');
  const label = elements.form.querySelector(`label[for="${invalidField.id}"]`);
  const fieldName = label ? label.textContent.replace('*', '').trim() : 'this field';
  const message = invalidField.validity.valueMissing
    ? `Please complete ${fieldName}.`
    : `Please enter a valid value for ${fieldName}.`;
  showFormMessage(message, 'error');
  invalidField.reportValidity();
  return false;
}

function validateStudent(student) {
  if (!student.registerNumber || !student.fullName || !student.email || !student.department || !student.year) {
    return 'Complete all required fields.';
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailPattern.test(student.email)) return 'Enter a valid email address.';
  return '';
}

function populateStudentForm(student) {
  editingStudentId = student.id;
  elements.registerNumber.value = student.registerNumber;
  elements.fullName.value = student.fullName;
  elements.email.value = student.email;
  elements.phone.value = student.phone;
  elements.gender.value = student.gender;
  elements.department.value = student.department;
  elements.year.value = student.year;
  elements.address.value = student.address;
  elements.formHeading.textContent = 'Edit Student';
  setFormSaving(false);
  clearFormMessage();
  document.getElementById('add-student').scrollIntoView({ behavior: 'smooth', block: 'start' });
  elements.registerNumber.focus({ preventScroll: true });
}

function startEditingStudent(studentId) {
  const student = students.find((record) => record.id === studentId);
  if (!student) {
    showFormMessage('This student record is no longer available. Refreshing the list…', 'error');
    loadStudents();
    return;
  }
  populateStudentForm(student);
}

function createDetailsList(student) {
  const details = [
    ['Register Number', student.registerNumber],
    ['Full Name', student.fullName],
    ['Email', student.email],
    ['Phone', student.phone || 'Not provided'],
    ['Gender', student.gender || 'Not provided'],
    ['Department', student.department],
    ['Year', getYearLabel(student.year)],
    ['Address', student.address || 'Not provided']
  ];
  const list = document.createElement('dl');

  details.forEach(([label, value]) => {
    const term = document.createElement('dt');
    term.textContent = label;
    const description = document.createElement('dd');
    description.textContent = value;
    list.append(term, description);
  });
  return list;
}

function openDetailsDialog() {
  if (typeof elements.detailsDialog.showModal === 'function') {
    if (!elements.detailsDialog.open) elements.detailsDialog.showModal();
  } else {
    elements.detailsDialog.setAttribute('open', '');
  }
}

async function showStudentDetails(studentId) {
  elements.detailsContent.textContent = 'Loading student details…';
  openDetailsDialog();

  try {
    const result = await requestJson(`${API_URL}/${encodeURIComponent(studentId)}`);
    const student = normalizeStudent(result.data);
    elements.detailsContent.replaceChildren(createDetailsList(student));
  } catch (error) {
    const message = document.createElement('p');
    message.className = 'muted';
    message.textContent = error.message;
    elements.detailsContent.replaceChildren(message);
    showToast(error.message, 'error');
  }
}

function askForDeleteConfirmation(student) {
  const studentName = student ? student.fullName : 'this student';
  const registerNumber = student ? ` (${student.registerNumber})` : '';
  const message = `Delete ${studentName}${registerNumber}? This action cannot be undone.`;

  if (typeof elements.deleteDialog.showModal !== 'function') {
    return Promise.resolve(window.confirm(message));
  }

  elements.deleteMessage.textContent = message;
  elements.deleteDialog.returnValue = 'cancel';
  return new Promise((resolve) => {
    elements.deleteDialog.addEventListener('close', () => {
      resolve(elements.deleteDialog.returnValue === 'delete');
    }, { once: true });
    elements.deleteDialog.showModal();
    elements.deleteDialog.querySelector('[data-cancel-delete]').focus();
  });
}

async function deleteStudent(studentId, button) {
  const student = students.find((record) => record.id === studentId);
  const studentName = student ? student.fullName : 'Student';
  if (!await askForDeleteConfirmation(student)) return;

  button.disabled = true;
  button.textContent = 'Deleting…';
  try {
    const result = await requestJson(`${API_URL}/${encodeURIComponent(studentId)}`, {
      method: 'DELETE'
    });
    if (editingStudentId === studentId) resetStudentForm();
    const refreshed = await loadStudents({ showLoading: false });
    if (refreshed) {
      showFormMessage(result.message || `${studentName} was deleted.`, 'success');
    } else {
      button.disabled = false;
      button.textContent = 'Delete';
    }
  } catch (error) {
    showFormMessage(error.message, 'error');
    button.disabled = false;
    button.textContent = 'Delete';
  }
}

async function handleStudentFormSubmit(event) {
  event.preventDefault();
  if (isSavingStudent) return;
  clearFormMessage();

  if (!validateBrowserForm()) return;

  const studentValues = readFormValues();
  const validationMessage = validateStudent(studentValues);
  if (validationMessage) {
    showFormMessage(validationMessage, 'error');
    return;
  }

  const isEditing = editingStudentId !== null;
  const requestUrl = isEditing
    ? `${API_URL}/${encodeURIComponent(editingStudentId)}`
    : API_URL;
  const requestMethod = isEditing ? 'PUT' : 'POST';
  const action = isEditing ? 'updated' : 'added';
  const studentName = studentValues.fullName;

  setFormSaving(true);
  try {
    const result = await requestJson(requestUrl, {
      method: requestMethod,
      body: JSON.stringify(toApiStudent(studentValues))
    });
    resetStudentForm();
    const refreshed = await loadStudents({ showLoading: false });
    if (refreshed) showFormMessage(result.message || `${studentName} was ${action} successfully.`, 'success');
  } catch (error) {
    showFormMessage(error.message, 'error');
  } finally {
    setFormSaving(false);
  }
}

function setTableLoading(isLoading) {
  elements.tableBody.setAttribute('aria-busy', String(isLoading));
  if (isLoading) {
    elements.resultCount.textContent = 'Loading…';
    elements.tableSummary.textContent = 'Loading student records…';
    renderEmptyState('Loading student records…', 'Please wait while records are retrieved.', true);
  }
}

async function loadStudents({ showLoading = true } = {}) {
  if (showLoading) setTableLoading(true);

  try {
    const result = await requestJson(API_URL);
    if (!Array.isArray(result.data)) {
      throw new Error('The server returned an unexpected student list.');
    }
    students = result.data.map(normalizeStudent);
    renderDashboard();
    return true;
  } catch (error) {
    if (showLoading || students.length === 0) {
      elements.resultCount.textContent = 'Unavailable';
      elements.tableSummary.textContent = 'Could not load student records.';
      renderEmptyState('Unable to load students', error.message);
    }
    showFormMessage(error.message, 'error');
    return false;
  } finally {
    elements.tableBody.setAttribute('aria-busy', 'false');
  }
}

function handleTableAction(event) {
  const button = event.target.closest('button[data-action][data-student-id]');
  if (!button || !elements.tableBody.contains(button) || button.disabled) return;

  const studentId = Number(button.dataset.studentId);
  if (button.dataset.action === 'view') showStudentDetails(studentId);
  if (button.dataset.action === 'edit') startEditingStudent(studentId);
  if (button.dataset.action === 'delete') deleteStudent(studentId, button);
}

function closeStudentDetails(event) {
  const closeButton = event.target.closest('[data-close-details]');
  const clickedBackdrop = event.target === elements.detailsDialog;
  if ((closeButton || clickedBackdrop) && elements.detailsDialog.open) elements.detailsDialog.close();
}

function handleFilterSubmit(event) {
  event.preventDefault();
  renderStudents();
}

function handleFilterReset() {
  window.setTimeout(renderStudents, 0);
}

function updateActiveNavigation() {
  const currentHash = window.location.hash || '#dashboard';
  document.querySelectorAll('.nav-link').forEach((link) => {
    const isCurrent = link.getAttribute('href') === currentHash;
    link.classList.toggle('is-active', isCurrent);
    if (isCurrent) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
}

function initializeDashboard() {
  elements.form.addEventListener('submit', handleStudentFormSubmit);
  elements.tableBody.addEventListener('click', handleTableAction);
  elements.filterForm.addEventListener('submit', handleFilterSubmit);
  elements.filterForm.addEventListener('reset', handleFilterReset);
  elements.search.addEventListener('input', renderStudents);
  elements.departmentFilter.addEventListener('change', renderStudents);
  elements.yearFilter.addEventListener('change', renderStudents);
  elements.detailsDialog.addEventListener('click', closeStudentDetails);
  elements.confirmDeleteButton.addEventListener('click', () => elements.deleteDialog.close('delete'));
  elements.deleteDialog.querySelectorAll('[data-cancel-delete]').forEach((button) => {
    button.addEventListener('click', () => elements.deleteDialog.close('cancel'));
  });
  elements.deleteDialog.addEventListener('cancel', () => {
    elements.deleteDialog.returnValue = 'cancel';
  });
  window.addEventListener('hashchange', updateActiveNavigation);
  updateActiveNavigation();
  loadStudents();
}

initializeDashboard();






