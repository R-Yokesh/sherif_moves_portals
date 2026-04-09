import db from '../../config/db.js';

class AssessmentMaster {
  /**
   * Get all assessments with sections and questions
   */
  static async getAllAssessments() {
    const query = `
      SELECT 
        a.id AS assessment_id,
        a.level,
        a.title,
        a.description,
        a.no_of_questions,
        a.is_active,
        s.id AS section_id,
        s.section_name,
        s.section_image,
        s.is_active AS section_active,
        q.id AS question_id,
        q.question_text,
        q.is_active AS question_active
      FROM assessments a
      LEFT JOIN assessment_sections s ON a.id = s.assessment_id
      LEFT JOIN assessment_questions q ON s.id = q.section_id
      WHERE a.is_active = 1
      ORDER BY assessment_id DESC
    `;
    const [rows] = await db.query(query);
    return rows;
  }
  /**
   * Get single assessment by id
   */
  static async getAssessmentById(id) {
    const query = `
      SELECT 
        a.id AS assessment_id,
        a.level,
        a.title,
        a.description,
        a.no_of_questions,
        a.is_active,
        s.id AS section_id,
        s.section_name,
        s.section_image,
        s.is_active AS section_active,
        q.id AS question_id,
        q.question_text,
        q.is_active AS question_active
      FROM assessments a
      LEFT JOIN assessment_sections s ON a.id = s.assessment_id
      LEFT JOIN assessment_questions q ON s.id = q.section_id
      WHERE a.id = ? AND a.is_active = 1
    `;
    const [rows] = await db.query(query, [id]);
    return rows;
  }

  /**
   * Create assessment + sections + questions
   */
  static async createAssessment(data) {
    const conn = await db.getConnection();
    try {
      await conn.beginTransaction();

      // Insert into assessments
      const [assessmentResult] = await conn.query(
        `
        INSERT INTO assessments 
        (title, description, no_of_questions, level, is_active, created_by)
        VALUES (?, ?, ?, ?, ?, ?)
        `,
        [
          data.title,
          data.description,
          data.no_of_questions,
          data.level || null,
          1, // is_active
          data.role_id
        ]
      );

      const assessmentId = assessmentResult.insertId;

      // Insert sections and questions
      if (Array.isArray(data.sections)) {
        for (const section of data.sections) {
          const [sectionResult] = await conn.query(
            `
            INSERT INTO assessment_sections
            (assessment_id, section_name, section_image, is_active, created_by)
            VALUES (?, ?, ?, ?, ?)
            `,
            [
              assessmentId,
              section.section_name,
              section.section_image || null,
              1,
              data.role_id
            ]
          );

          const sectionId = sectionResult.insertId;

          if (Array.isArray(section.questions)) {
            for (const question of section.questions) {
              await conn.query(
                `
                INSERT INTO assessment_questions
                (section_id, question_text, is_active, created_by)
                VALUES (?, ?, ?, ?)
                `,
                [
                  sectionId,
                  question.question_text,
                  1,
                  data.role_id
                ]
              );
            }
          }
        }
      }

      await conn.commit();
      conn.release();

      return { assessmentId };
    } catch (error) {
      await conn.rollback();
      conn.release();
      throw error;
    }
  }

  /**
   * Update assessment
   */
  static async updateAssessment(id, data) {
    const keys = Object.keys(data).map(key => `${key} = ?`).join(', ');
    const values = Object.values(data);

    const [result] = await db.query(
      `UPDATE assessments SET ${keys} WHERE id = ?`,
      [...values, id]
    );
    return result;
  }

  /**
   * Delete assessment (will cascade delete sections & questions)
   */
  static async deleteAssessment(id) {
    const [result] = await db.query(
      `DELETE FROM assessments WHERE id = ?`,
      [id]
    );
    return result;
  }

  /**
   * Update section
   */
  static async updateSection(id, data) {
    const keys = Object.keys(data).map(key => `${key} = ?`).join(', ');
    const values = Object.values(data);

    const [result] = await db.query(
      `UPDATE assessment_sections SET ${keys} WHERE id = ?`,
      [...values, id]
    );
    return result;
  }

  /**
   * Delete section (will cascade delete questions)
   */
  static async deleteSection(id) {
    const [result] = await db.query(
      `DELETE FROM assessment_sections WHERE id = ?`,
      [id]
    );
    return result;
  }

  /**
   * Update a question in assessment_questions
   */
  static async updateQuestion(id, data) {
    const keys = Object.keys(data).map(key => `${key} = ?`).join(', ');
    const values = Object.values(data);

    const [result] = await db.query(
      `UPDATE assessment_questions SET ${keys} WHERE id = ?`,
      [...values, id]
    );
    return result;
  }

  /**
   * Delete a question from assessment_questions
   */
  static async deleteQuestion(id) {
    const [result] = await db.query(
      `DELETE FROM assessment_questions WHERE id = ?`,
      [id]
    );
    return result;
  }
}

export default AssessmentMaster;
