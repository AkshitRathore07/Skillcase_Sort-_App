const pool = require("../config/db");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const AppError = require("../utils/AppError");

const SALT_ROUNDS = 12;

class AuthService {
  /**
   * Register a new user.
   */
  async register({ username, email, password }) {
    // Check if user already exists
    const existing = await pool.query(
      "SELECT id FROM users WHERE email = $1 OR username = $2",
      [email, username]
    );

    if (existing.rows.length > 0) {
      throw new AppError("User with this email or username already exists.", 409);
    }

    const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

    const result = await pool.query(
      `INSERT INTO users (username, email, password)
       VALUES ($1, $2, $3)
       RETURNING id, username, email, created_at`,
      [username, email, hashedPassword]
    );

    const user = result.rows[0];
    const token = this._generateToken(user);

    return { user, token };
  }

  /**
   * Login with email and password.
   */
  async login({ email, password }) {
    const result = await pool.query("SELECT * FROM users WHERE email = $1", [email]);

    if (result.rows.length === 0) {
      throw new AppError("Invalid email or password.", 401);
    }

    const user = result.rows[0];
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      throw new AppError("Invalid email or password.", 401);
    }

    const { password: _, ...userWithoutPassword } = user;
    const token = this._generateToken(user);

    return { user: userWithoutPassword, token };
  }

  /**
   * Get current user profile.
   */
  async getMe(userId) {
    const result = await pool.query(
      "SELECT id, username, email, created_at FROM users WHERE id = $1",
      [userId]
    );

    if (result.rows.length === 0) {
      throw new AppError("User not found.", 404);
    }

    return result.rows[0];
  }

  /**
   * Generate JWT token.
   */
  _generateToken(user) {
    return jwt.sign(
      { id: user.id, email: user.email, username: user.username },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
    );
  }
}

module.exports = new AuthService();
