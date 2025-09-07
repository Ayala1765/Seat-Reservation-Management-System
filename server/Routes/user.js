const { query } = require("../config/db");
module.exports = async function (fastify, opts) {
  fastify.get("/", async () => {
    const result = await query("SELECT * FROM users", []);
    return result.rows;
  });

  fastify.post("/", async (req, reply) => {
    const { name, email } = req.body;
    if (!name || !email) return reply.badRequest("Missing fields");

    const result = await query(
      "INSERT INTO users (name, email) VALUES ($1, $2) RETURNING *",
      [name, email]
    );
    return result.rows[0];
  });

  fastify.put("/:id", async (req, reply) => {
    const { id } = req.params;
    const { name, email } = req.body;
    const result = await query(
      "UPDATE users SET name=$1, email=$2 WHERE id=$3 RETURNING *",
      [name, email, id]
    );
    if (!result.rows.length) return reply.notFound("User not found");
    return result.rows[0];
  });

  fastify.delete("/:id", async (req, reply) => {
    const { id } = req.params;
    const result = await query("DELETE FROM users WHERE id=$1 RETURNING *", [id]);
    if (!result.rows.length) return reply.notFound("User not found");
    return { message: "User deleted" };
  });
};
