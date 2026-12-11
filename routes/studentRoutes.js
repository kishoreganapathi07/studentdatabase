'use strict';

const express = require('express');
const database = require('../config/db');

const router = express.Router();
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const studentColumns = '`id`, `student_id`, `full_name`, `email`, `phone`, `gender`, `department`, `year`, `address`, `created_at`';

function sendSuccess(response, statusCode, data, message) {
  const result = { success: true, data };
  if (message) result.message = message;
  return response.status(statusCode).json(result);
}

function sendError(response, statusCode, message) {
  return response.status(statusCode).json({
    success: false,
    error: { message }
  });
}

function parseStudentId(value) {
  if (!/^\d+$/.test(value)) return null;
  const id = Number(value);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

function validateStudent(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { message: 'Request body must be a JSON object.' };
  }

  const requiredFields = ['student_id', 'full_name', 'email', 'department', 'year'];
  const missingFields = requiredFields.filter((field) => {
    return body[field] === undefined || body[field] === null || String(body[field]).trim() === '';
  });

  if (missingFields.length > 0) {
    return { message: `Required fields are missing: ${missingFields.join(', ')}.` };
  }

  if (typeof body.student_id !== 'string' || body.student_id.trim().length > 30) {
    return { message: 'student_id must be a string with at most 30 characters.' };
  }
  if (typeof body.full_name !== 'string' || body.full_name.trim().length > 120) {
    return { message: 'full_name must be a string with at most 120 characters.' };
  }
  if (typeof body.email !== 'string' || body.email.trim().length > 254 || !emailPattern.test(body.email.trim())) {
    return { message: 'Enter a valid email address of at most 254 characters.' };
  }
  if (typeof body.department !== 'string' || body.department.trim().length > 100) {
    return { message: 'department must be a string with at most 100 characters.' };
  }

  const year = Number(body.year);
  if (!Number.isInteger(year) || year < 1 || year > 4) {
    return { message: 'year must be an integer from 1 through 4.' };
  }

  const optionalFields = [
    ['phone', 25],
    ['gender', 30]
  ];
  for (const [field, maxLength] of optionalFields) {
    const value = body[field];
    if (value !== undefined && value !== null && typeof value !== 'string') {
      return { message: `${field} must be a string or null.` };
    }
    if (typeof value === 'string' && value.trim().length > maxLength) {
      return { message: `${field} must have at most ${maxLength} characters.` };
    }
  }

  if (body.address !== undefined && body.address !== null && typeof body.address !== 'string') {
    return { message: 'address must be a string or null.' };
  }

  return {
    value: {
      student_id: body.student_id.trim(),
      full_name: body.full_name.trim(),
      email: body.email.trim(),
      phone: typeof body.phone === 'string' ? (body.phone.trim() || null) : null,
      gender: typeof body.gender === 'string' ? (body.gender.trim() || null) : null,
      department: body.department.trim(),
      year,
      address: typeof body.address === 'string' ? (body.address.trim() || null) : null
    }
  };
}

function handleDatabaseError(response, error) {
  if (error && error.code === 'ER_DUP_ENTRY') {
    const duplicateStudentId = String(error.message || '').includes('uq_students_student_id');
    const message = duplicateStudentId
      ? 'A student with that register number already exists.'
      : 'A student with that email address already exists.';
    return sendError(response, 409, message);
  }

  // Keep technical database details in the server logs, never in the API response.
  console.error('Student API database operation failed.', error && error.code ? error.code : 'unknown error');
  return sendError(response, 500, 'The student record could not be processed due to a server error.');
}

// GET /api/students - return all students, newest records first.
router.get('/', async (request, response) => {
  try {
    const [students] = await database.query(
      `SELECT ${studentColumns} FROM students ORDER BY id DESC`
    );
    return sendSuccess(response, 200, students);
  } catch (error) {
    return handleDatabaseError(response, error);
  }
});

// GET /api/students/:id - return one student by its numeric database ID.
router.get('/:id', async (request, response) => {
  const id = parseStudentId(request.params.id);
  if (id === null) return sendError(response, 400, 'Student id must be a positive integer.');

  try {
    const [students] = await database.execute(
      `SELECT ${studentColumns} FROM students WHERE id = ?`,
      [id]
    );
    if (students.length === 0) return sendError(response, 404, 'Student not found.');
    return sendSuccess(response, 200, students[0]);
  } catch (error) {
    return handleDatabaseError(response, error);
  }
});

// POST /api/students - validate and insert a student record.
router.post('/', async (request, response) => {
  const validation = validateStudent(request.body);
  if (validation.message) return sendError(response, 400, validation.message);

  const student = validation.value;
  try {
    const [result] = await database.execute(
      `INSERT INTO students
        (student_id, full_name, email, phone, gender, department, \`year\`, address)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        student.student_id,
        student.full_name,
        student.email,
        student.phone,
        student.gender,
        student.department,
        student.year,
        student.address
      ]
    );
    const [createdRows] = await database.execute(
      `SELECT ${studentColumns} FROM students WHERE id = ?`,
      [result.insertId]
    );
    return sendSuccess(response, 201, createdRows[0], 'Student created successfully.');
  } catch (error) {
    return handleDatabaseError(response, error);
  }
});

// PUT /api/students/:id - validate and replace the editable student fields.
router.put('/:id', async (request, response) => {
  const id = parseStudentId(request.params.id);
  if (id === null) return sendError(response, 400, 'Student id must be a positive integer.');

  const validation = validateStudent(request.body);
  if (validation.message) return sendError(response, 400, validation.message);

  const student = validation.value;
  try {
    await database.execute(
      `UPDATE students
       SET student_id = ?, full_name = ?, email = ?, phone = ?, gender = ?,
           department = ?, \`year\` = ?, address = ?
       WHERE id = ?`,
      [
        student.student_id,
        student.full_name,
        student.email,
        student.phone,
        student.gender,
        student.department,
        student.year,
        student.address,
        id
      ]
    );
    const [updatedRows] = await database.execute(
      `SELECT ${studentColumns} FROM students WHERE id = ?`,
      [id]
    );
    if (updatedRows.length === 0) return sendError(response, 404, 'Student not found.');
    return sendSuccess(response, 200, updatedRows[0], 'Student updated successfully.');
  } catch (error) {
    return handleDatabaseError(response, error);
  }
});

// DELETE /api/students/:id - remove one record by its database ID.
router.delete('/:id', async (request, response) => {
  const id = parseStudentId(request.params.id);
  if (id === null) return sendError(response, 400, 'Student id must be a positive integer.');

  try {
    const [result] = await database.execute(
      'DELETE FROM students WHERE id = ?',
      [id]
    );
    if (result.affectedRows === 0) return sendError(response, 404, 'Student not found.');
    return sendSuccess(response, 200, { id }, 'Student deleted successfully.');
  } catch (error) {
    return handleDatabaseError(response, error);
  }
});

module.exports = router;
