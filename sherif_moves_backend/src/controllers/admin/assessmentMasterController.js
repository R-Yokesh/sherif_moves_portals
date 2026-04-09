import Assessment from '../../models/AdminModels/assessmentMasterModel.js';
import { clientError, errorMessage } from '../../helper/ErrorMessage.js';
import response from '../../helper/Response.js';

import db from '../../config/db.js';
import fs from 'fs';
import path from 'path';

// Helper to save base64 data URI images to uploads folder and return filename
const saveBase64Image = (dataString) => {
  try {
    if (!dataString || typeof dataString !== 'string') return null;

    const matches = dataString.match(/^data:(image\/(png|jpeg|jpg));base64,(.+)$/);
    if (!matches) return null;

    const mime = matches[1];
    const ext = mime.split('/')[1] === 'jpeg' ? 'jpg' : mime.split('/')[1];
    const buffer = Buffer.from(matches[3], 'base64');

    const uploadPath = path.join(process.cwd(), 'uploads');
    if (!fs.existsSync(uploadPath)) fs.mkdirSync(uploadPath, { recursive: true });

    const fileName = `image_${Date.now()}.${ext}`;
    const filePath = path.join(uploadPath, fileName);

    fs.writeFileSync(filePath, buffer);
    return fileName;
  } catch (err) {
    console.error('Failed to save base64 image:', err);
    return null;
  }
};

/**
 * GET all assessments
 */
export const getAllAssessments = async (req, res) => {
  try {
    const rows = await Assessment.getAllAssessments();

    // Transform flat rows into nested structure:
    const assessmentsMap = new Map();

    for (const row of rows) {
      if (!assessmentsMap.has(row.assessment_id)) {
        assessmentsMap.set(row.assessment_id, {
          assessment_id: row.assessment_id,
          level: row.level || null,
          title: row.title,
          description: row.description,
          no_of_questions: row.no_of_questions,
          is_active: row.is_active,
          sections: []
        });
      }

      const assessment = assessmentsMap.get(row.assessment_id);

      if (row.section_id) {
        let section = assessment.sections.find(s => s.section_id === row.section_id);

        if (!section) {
          section = {
            section_id: row.section_id,
            section_name: row.section_name,
            section_image: row.section_image,
            section_active: row.section_active,
            questions: []
          };
          assessment.sections.push(section);
        }

        if (row.question_id) {
          section.questions.push({
            question_id: row.question_id,
            question_text: row.question_text,
            question_active: row.question_active
          });
        }
      }
    }

    const result = Array.from(assessmentsMap.values());

    response(req, res, 'Get-All-Assessments', true, 200, result, clientError.success.fetchSuccess);
  } catch (error) {
    console.error(error);
    response(req, res, 'Get-All-Assessments', false, 500, {}, errorMessage.internalServer, error.message);
  }
};



/**
 * GET all Title
 */
export const getAllTitle = async (req, res) => {
  try {
    const [rows] = await db.query(`SELECT DISTINCT id AS assessment_id, title FROM assessments`);

    response(req, res, 'Get-All-Assessment-Titles', true, 200, rows, clientError.success.fetchSuccess);
  } catch (error) {
    console.error(error);
    response(req, res, 'Get-All-Assessment-Titles', false, 500, {}, errorMessage.internalServer, error.message);
  }
};


/**
 * GET single assessment by id
 */
export const getSingleAssessment = async (req, res) => {
  try {
    const assessmentId = req.params.id;
    if (!assessmentId) {
      return response(req, res, 'Get-Single-Assessment', false, 400, {}, 'Assessment id is required');
    }

    const rows = await Assessment.getAssessmentById(assessmentId);
    if (!rows || rows.length === 0) {
      return response(req, res, 'Get-Single-Assessment', false, 404, {}, 'Assessment not found');
    }

    const assessment = {
      assessment_id: rows[0].assessment_id,
      level: rows[0].level || null,
      title: rows[0].title,
      description: rows[0].description,
      no_of_questions: rows[0].no_of_questions,
      is_active: rows[0].is_active,
      sections: []
    };

    const sectionsMap = new Map();

    for (const row of rows) {
      if (row.section_id) {
        if (!sectionsMap.has(row.section_id)) {
          sectionsMap.set(row.section_id, {
            section_id: row.section_id,
            section_name: row.section_name,
            section_image: row.section_image,
            section_active: row.section_active,
            questions: []
          });
        }
        if (row.question_id) {
          sectionsMap.get(row.section_id).questions.push({
            question_id: row.question_id,
            question_text: row.question_text,
            question_active: row.question_active
          });
        }
      }
    }

    assessment.sections = Array.from(sectionsMap.values());

    response(req, res, 'Get-Single-Assessment', true, 200, assessment, clientError.success.fetchSuccess);
  } catch (error) {
    console.error(error);
    response(req, res, 'Get-Single-Assessment', false, 500, {}, errorMessage.internalServer, error.message);
  }
};



/**
 * DELETE assessment
 */
export const deleteAssessment = async (req, res) => {
  try {
    const assessmentId = req.params.id;
    if (!assessmentId) {
      return response(req, res, 'Delete-Assessment', false, 400, {}, 'assessment_id is required');
    }

    const result = await Assessment.deleteAssessment(assessmentId);
    if (result.affectedRows === 0) {
      return response(req, res, 'Delete-Assessment', false, 404, {}, 'Assessment not found');
    }

    response(req, res, 'Delete-Assessment', true, 200, {}, clientError.success.deleteSuccess);
  } catch (error) {
    console.error(error);
    response(req, res, 'Delete-Assessment', false, 500, {}, errorMessage.internalServer, error.message);
  }
};

/**
 * UPDATE section details
 */
export const updateSection = async (req, res) => {
  try {
    const sectionId = req.params.id;
    if (!sectionId) {
      return response(req, res, 'Update-Section', false, 400, {}, 'section_id is required');
    }

    const { section_name, is_active } = req.body;

    let section_image;
    if (req.file) {
      section_image = req.file.filename;
    }

    const updateData = {};
    if (section_name) updateData.section_name = section_name;
    if (section_image) updateData.section_image = section_image;
    if (is_active !== undefined) updateData.is_active = Number(is_active);
    updateData.updated_by = req.user_id || null;

    await Assessment.updateSection(sectionId, updateData);

    return response(req, res, 'Update-Section', true, 200, {}, clientError.success.updateSuccess);
  } catch (error) {
    console.error(error);
    response(req, res, 'Update-Section', false, 500, {}, errorMessage.internalServer, error.message);
  }
};

/**
 * DELETE section
 */
export const deleteSection = async (req, res) => {
  try {
    const sectionId = req.params.id;
    if (!sectionId) {
      return response(req, res, 'Delete-Section', false, 400, {}, 'section_id is required');
    }

    const result = await Assessment.deleteSection(sectionId);
    if (result.affectedRows === 0) {
      return response(req, res, 'Delete-Section', false, 404, {}, 'Section not found');
    }

    response(req, res, 'Delete-Section', true, 200, {}, clientError.success.deleteSuccess);
  } catch (error) {
    console.error(error);
    response(req, res, 'Delete-Section', false, 500, {}, errorMessage.internalServer, error.message);
  }
};

/**
 * UPDATE question
 */
export const updateQuestion = async (req, res) => {
  try {
    const questionId = req.params.id;
    if (!questionId) {
      return response(req, res, 'Update-Question', false, 400, {}, 'question_id is required');
    }

    const { question_text, is_active } = req.body;

    const updateData = {};
    if (question_text) updateData.question_text = question_text;
    if (is_active !== undefined) updateData.is_active = Number(is_active);
    updateData.updated_by = req.user_id || null;

    await Assessment.updateQuestion(questionId, updateData);

    return response(req, res, 'Update-Question', true, 200, {}, clientError.success.updateSuccess);
  } catch (error) {
    console.error(error);
    response(req, res, 'Update-Question', false, 500, {}, errorMessage.internalServer, error.message);
  }
};

/**
 * DELETE question
 */
export const deleteQuestion = async (req, res) => {
  try {
    const questionId = req.params.id;
    if (!questionId) {
      return response(req, res, 'Delete-Question', false, 400, {}, 'question_id is required');
    }

    const result = await Assessment.deleteQuestion(questionId);
    if (result.affectedRows === 0) {
      return response(req, res, 'Delete-Question', false, 404, {}, 'Question not found');
    }

    response(req, res, 'Delete-Question', true, 200, {}, clientError.success.deleteSuccess);
  } catch (error) {
    console.error(error);
    response(req, res, 'Delete-Question', false, 500, {}, errorMessage.internalServer, error.message);
  }
};




export const createAssessment = async (req, res) => {
    try {
        // req.body contains text fields (title, description, etc.)
        // req.files contains the file information from Multer
    let { title, description, no_of_questions, sections, role_id, level } = req.body;

        // 1. Parse sections if they are sent as a JSON string (standard for multipart/form-data)
        let parsedSections = [];
        try {
            parsedSections = typeof sections === 'string' ? JSON.parse(sections) : sections;
        } catch (e) {
            return res.status(400).json({ success: false, message: "Invalid sections format" });
        }

        if (req.files && req.files.length > 0) {
          const imageFiles = req.files.filter(f => f.fieldname.includes('section_image'));

          parsedSections = parsedSections.map((section, index) => {
            // Priority: if a multipart file was uploaded for this section, use it
            if (imageFiles[index]) {
              return {
                ...section,
                section_image: imageFiles[index].filename // This is the string stored in DB
              };
            }

            // If frontend provided a base64 data URI in section_image, save it to disk
            if (section.section_image && typeof section.section_image === 'string' && section.section_image.startsWith('data:')) {
              const saved = saveBase64Image(section.section_image);
              if (saved) {
                return { ...section, section_image: saved };
              }
            }

            return section;
          });
        } else {
          // No multipart files uploaded, but sections may contain base64 images
          parsedSections = parsedSections.map((section) => {
            if (section.section_image && typeof section.section_image === 'string' && section.section_image.startsWith('data:')) {
              const saved = saveBase64Image(section.section_image);
              if (saved) return { ...section, section_image: saved };
            }
            return section;
          });
        }

        // 3. Pass the updated data to the Model
        const data = {
            title,
            description,
            no_of_questions,
          sections: parsedSections,
          level: level || null,
            role_id: role_id || 1 // fallback if role_id isn't sent
        };

        const result = await Assessment.createAssessment(data);

        return res.status(201).json({
            success: true,
            message: "Assessment created successfully",
            data: result
        });

    } catch (error) {
        console.error("Error in createAssessment:", error);
        return res.status(500).json({
            success: false,
            message: error.message || "Internal Server Error"
        });
    }
};


export const updateAssessment = async (req, res) => {
  try {
    const assessmentId = req.params.id;
    if (!assessmentId) {
      return response(req, res, 'Update-Assessment', false, 400, {}, 'assessment_id is required');
    }

    const currentData = await Assessment.getAssessmentById(assessmentId);
    if (!currentData || currentData.length === 0) {
      return response(req, res, 'Update-Assessment', false, 404, {}, 'Assessment not found');
    }

    const { title, description, no_of_questions, level } = req.body;

    const updateData = {};
    if (title) updateData.title = title;
    if (description) updateData.description = description;
    if (no_of_questions !== undefined) updateData.no_of_questions = Number(no_of_questions);
    if (level !== undefined) updateData.level = level;
    updateData.updated_by = req.role_id || null;

    if (Object.keys(updateData).length > 1) {
      await Assessment.updateAssessment(assessmentId, updateData);
    }

    let sections = [];
    if (req.body.sections) {
      sections =
        typeof req.body.sections === 'string'
          ? JSON.parse(req.body.sections)
          : req.body.sections;
    }

    const files = req.files || [];

    for (let i = 0; i < sections.length; i++) {
      const sec = sections[i];
      let sectionImageFilename = files[i]?.filename || null;

      // If the section contains a base64 image string, save it and use the filename
      if (!sectionImageFilename && sec.section_image && typeof sec.section_image === 'string' && sec.section_image.startsWith('data:')) {
        const saved = saveBase64Image(sec.section_image);
        if (saved) sectionImageFilename = saved;
      }

      const sectionUpdateData = {
        section_name: sec.section_name,
        updated_by: req.role_id || null
      };
      if (sectionImageFilename) sectionUpdateData.section_image = sectionImageFilename;

      if (sec.section_id) {
        // Update existing section
        await Assessment.updateSection(sec.section_id, sectionUpdateData);

        if (sec.questions && sec.questions.length > 0) {
          for (const q of sec.questions) {
            const questionUpdateData = {
              question_text: q.question_text,
              is_active: q.is_active !== undefined ? Number(q.is_active) : 1,
              updated_by: req.role_id || null
            };

            if (q.question_id) {
              await Assessment.updateQuestion(q.question_id, questionUpdateData);
            } else {
              await db.query(
                `INSERT INTO assessment_questions (section_id, question_text, is_active, created_by)
                 VALUES (?, ?, ?, ?)`,
                [sec.section_id, q.question_text, 1, req.role_id || null]
              );
            }
          }
        }
      } else {
        // Insert new section
        const [sectionResult] = await db.query(
          `INSERT INTO assessment_sections (assessment_id, section_name, section_image, is_active, created_by)
           VALUES (?, ?, ?, ?, ?)`,
          [assessmentId, sec.section_name, sectionImageFilename, 1, req.role_id || null]
        );

        const newSectionId = sectionResult.insertId;

        if (sec.questions && sec.questions.length > 0) {
          for (const q of sec.questions) {
            await db.query(
              `INSERT INTO assessment_questions (section_id, question_text, is_active, created_by)
               VALUES (?, ?, ?, ?)`,
              [newSectionId, q.question_text, 1, req.role_id || null]
            );
          }
        }
      }
    }

    return response(req, res, 'Update-Assessment', true, 200, {}, clientError.success.updateSuccess);
  } catch (error) {
    console.error(error);
    return response(req, res, 'Update-Assessment', false, 500, {}, errorMessage.internalServer, error.message);
  }
};

/**
 * GET distinct levels from assessments
 */
export const getAllLevels = async (req, res) => {
  try {
    const [rows] = await db.query(`
      SHOW COLUMNS FROM assessments LIKE 'level'
    `);

    const enumValues = rows[0].Type
      .replace(/^enum\(/, '')
      .replace(/\)$/, '')
      .split(',')
      .map(val => val.replace(/'/g, ''));

    response(
      req,
      res,
      'Get-All-Assessment-Levels',
      true,
      200,
      enumValues,
      clientError.success.fetchSuccess
    );
  } catch (error) {
    console.error(error);
    response(
      req,
      res,
      'Get-All-Assessment-Levels',
      false,
      500,
      {},
      errorMessage.internalServer,
      error.message
    );
  }
};
