export const findUserByEmailOrMobile = async (db, { email, mobile_no }) => {
  let userId = null;
  let userType = null;

  if (email) {
    const [student] = await db.execute(
      `SELECT id FROM master_students WHERE email = ?`,
      [email]
    );

    if (student.length) {
      return { userId: student[0].id, userType: "student" };
    }

    const [tutor] = await db.execute(
      `SELECT id FROM master_tutors WHERE email = ?`,
      [email]
    );

    if (tutor.length) {
      return { userId: tutor[0].id, userType: "tutor" };
    }
  }

  if (mobile_no) {
    const [student] = await db.execute(
      `SELECT id FROM master_students WHERE mobile_no = ?`,
      [mobile_no]
    );

    if (student.length) {
      return { userId: student[0].id, userType: "student" };
    }

    const [tutor] = await db.execute(
      `SELECT id FROM master_tutors WHERE contact_number = ?`,
      [mobile_no]
    );

    if (tutor.length) {
      return { userId: tutor[0].id, userType: "tutor" };
    }
  }

  return null;
};