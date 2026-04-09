import db from "../../config/db.js";

const User = {
    findByEmail: async (email) => {
        const [rows] = await db.execute(
            "SELECT * FROM users WHERE email = ? AND is_active = 1", 
            [email]
        );
        return rows[0]; 
    }
};

export default User;