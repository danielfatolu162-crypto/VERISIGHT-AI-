const pool = require("../config/db");

/**
 * Find a user by email
 */
const findUserByEmail = async (email) => {
    const query = `
        SELECT *
        FROM users
        WHERE email = $1
    `;

    const result = await pool.query(query, [email]);

    return result.rows[0];
};

/**
 * Find a user by ID
 */
const findUserById = async (id) => {
    const query = `
        SELECT id,
               fullname,
               email,
               created_at
        FROM users
        WHERE id = $1
    `;

    const result = await pool.query(query, [id]);

    return result.rows[0];
};

/**
 * Create a new user
 */
const createUser = async (fullname, email, password) => {
    const query = `
        INSERT INTO users
        (
            fullname,
            email,
            password
        )
        VALUES
        (
            $1,
            $2,
            $3
        )
        RETURNING
            id,
            fullname,
            email,
            created_at
    `;

    const values = [
        fullname,
        email,
        password
    ];

    const result = await pool.query(query, values);

    return result.rows[0];
};

module.exports = {
    findUserByEmail,
    findUserById,
    createUser,
};