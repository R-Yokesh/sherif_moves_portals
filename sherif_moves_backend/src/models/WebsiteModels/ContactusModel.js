import db from "../../config/db.js";

class ContactModel {

  static async createContact(data) {

  const query = `
    INSERT INTO contact_requests
    (name, mobile_number, email, location, reason)
    VALUES (?, ?, ?, ?, ?)
  `;

  const values = [
    data.name,
    data.mobile_number,
    data.email,
    data.location,
    data.reason
  ];

  const [result] = await db.execute(query, values);

  return result;
}

}

export default ContactModel;