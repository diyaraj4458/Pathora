import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-secret-key-for-ai-career-compass-suite';
process.env.GEMINI_API_KEY = '';

import { createApp } from '../app.js';
import { seedDatabase } from '../seed/seedRunner.js';
import { User } from '../models/User.js';

describe('AI Career Compass API Integration Tests', () => {
  let mongod;
  let app;
  let studentToken;
  let adminToken;
  let assessmentId;
  let questions;
  let firstCareerId;

  before(async () => {
    mongod = await MongoMemoryServer.create();
    const uri = mongod.getUri();
    await mongoose.connect(uri);
    await seedDatabase({ seedAdmin: false });

    // Create test admin directly in DB
    const adminHash = await User.hashPassword('AdminPass123!');
    await User.create({
      name: 'Test Admin',
      email: 'admin@test.local',
      passwordHash: adminHash,
      classLevel: 12,
      role: 'admin',
      consentAccepted: true,
    });

    app = createApp();
  });

  after(async () => {
    await mongoose.disconnect();
    if (mongod) await mongod.stop();
  });

  it('registers a student, enforces validation & consent, and logs in', async () => {
    const badRes = await request(app).post('/api/auth/register').send({
      name: 'Aarav',
      email: 'aarav@student.in',
      password: 'Password123',
      classLevel: 10,
      consentAccepted: false,
    });
    assert.equal(badRes.status, 400);

    const regRes = await request(app).post('/api/auth/register').send({
      name: 'Aarav Sharma',
      email: 'aarav@student.in',
      password: 'Password123',
      classLevel: 10,
      interests: ['Mathematics', 'Science'],
      consentAccepted: true,
    });
    assert.equal(regRes.status, 201);
    assert.ok(regRes.body.token);
    assert.equal(regRes.body.user.role, 'student');
    assert.equal(regRes.body.user.passwordHash, undefined);
    studentToken = regRes.body.token;

    const meRes = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${studentToken}`);
    assert.equal(meRes.status, 200);
    assert.equal(meRes.body.user.email, 'aarav@student.in');
  });

  it('protects private routes from unauthenticated requests', async () => {
    const res = await request(app).get('/api/students/profile');
    assert.equal(res.status, 401);
  });

  it('explores, searches, and filters public careers catalog', async () => {
    const listRes = await request(app).get('/api/careers');
    assert.equal(listRes.status, 200);
    assert.ok(listRes.body.careers.length >= 30);
    firstCareerId = listRes.body.careers[0]._id;

    const searchRes = await request(app).get('/api/careers?search=Data');
    assert.equal(searchRes.status, 200);
    assert.ok(searchRes.body.careers.some((c) => c.slug === 'data-science'));

    const detailRes = await request(app).get('/api/careers/data-science');
    assert.equal(detailRes.status, 200);
    assert.equal(detailRes.body.career.slug, 'data-science');
  });

  it('starts, saves progress, resumes, and submits an assessment with graceful Gemini fallback', async () => {
    const qRes = await request(app)
      .get('/api/assessment/questions')
      .set('Authorization', `Bearer ${studentToken}`);
    assert.equal(qRes.status, 200);
    questions = qRes.body.questions;
    assert.ok(questions.length >= 25);

    const startRes = await request(app)
      .post('/api/assessment/start')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({});
    assert.equal(startRes.status, 201);
    assessmentId = startRes.body.assessment._id;

    // Save partial answers
    const partialAnswers = questions.slice(0, 5).map((q) => ({
      questionId: q._id,
      selectedValues: [q.options[0].value],
    }));

    const saveRes = await request(app)
      .put(`/api/assessment/${assessmentId}/answers`)
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ answers: partialAnswers, currentStep: 5 });
    assert.equal(saveRes.status, 200);
    assert.equal(saveRes.body.assessment.answers.length, 5);

    // Resume returns the same in_progress assessment
    const resumeRes = await request(app)
      .post('/api/assessment/start')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({});
    assert.equal(resumeRes.status, 200);
    assert.equal(resumeRes.body.resumed, true);
    assert.equal(resumeRes.body.assessment._id, assessmentId);

    // Submit with all answers
    const allAnswers = questions.map((q) => ({
      questionId: q._id,
      selectedValues: [q.options[0].value],
    }));

    const submitRes = await request(app)
      .post(`/api/assessment/${assessmentId}/submit`)
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ answers: allAnswers });

    assert.equal(submitRes.status, 200);
    assert.equal(submitRes.body.assessment.status, 'completed');
    assert.equal(submitRes.body.recommendation.matches.length, 5);
    assert.equal(submitRes.body.recommendation.aiStatus, 'not_configured');
  });

  it('supports bookmarking and removing saved careers', async () => {
    const saveRes = await request(app)
      .post(`/api/saved-careers/${firstCareerId}`)
      .set('Authorization', `Bearer ${studentToken}`);
    assert.equal(saveRes.status, 201);

    const getRes = await request(app)
      .get('/api/saved-careers')
      .set('Authorization', `Bearer ${studentToken}`);
    assert.equal(getRes.status, 200);
    assert.equal(getRes.body.count, 1);

    const delRes = await request(app)
      .delete(`/api/saved-careers/${firstCareerId}`)
      .set('Authorization', `Bearer ${studentToken}`);
    assert.equal(delRes.status, 200);
  });

  it('blocks student from admin routes and allows admin role', async () => {
    const forbiddenRes = await request(app)
      .get('/api/admin/stats')
      .set('Authorization', `Bearer ${studentToken}`);
    assert.equal(forbiddenRes.status, 403);

    const adminLogin = await request(app).post('/api/auth/login').send({
      email: 'admin@test.local',
      password: 'AdminPass123!',
    });
    assert.equal(adminLogin.status, 200);
    adminToken = adminLogin.body.token;

    const statsRes = await request(app)
      .get('/api/admin/stats')
      .set('Authorization', `Bearer ${adminToken}`);
    assert.equal(statsRes.status, 200);
    assert.equal(statsRes.body.stats.totalStudents, 1);
    assert.equal(statsRes.body.stats.completedAssessments, 1);

    // Also verify admin can fetch students list without passwordHash
    const studentsRes = await request(app)
      .get('/api/admin/students')
      .set('Authorization', `Bearer ${adminToken}`);
    assert.equal(studentsRes.status, 200);
    assert.equal(studentsRes.body.students[0].passwordHash, undefined);
  });
});
