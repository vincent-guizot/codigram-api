const db = require("../models");
const { Post, User, Category, Comment } = db;
const AppError = require("../utils/AppError");

// Subquery COUNT(*) ke tabel Likes, di-attach sebagai kolom virtual "likesCount"
const likesCountAttribute = [
  db.sequelize.literal(
    '(SELECT COUNT(*)::int FROM "Likes" WHERE "Likes"."postId" = "Post"."id")',
  ),
  "likesCount",
];

class PostService {
  async findAll() {
    return Post.findAll({
      attributes: { include: [likesCountAttribute] },
      include: [
        { model: User, attributes: ["id", "username"] },
        { model: Category, attributes: ["id", "name"] },
      ],
      order: [["createdAt", "DESC"]],
    });
  }

  async findById(id) {
    const post = await this._getPostOr404(id, {
      attributes: { include: [likesCountAttribute] },
      include: [
        { model: User, attributes: ["id", "username"] },
        { model: Category, attributes: ["id", "name"] },
        {
          model: Comment,
          include: [{ model: User, attributes: ["id", "username"] }],
        },
        {
          // Daftar user yang like post ini, lewat tabel junction Likes (Task 2, relasi M-N)
          model: User,
          as: "likedBy",
          attributes: ["id", "username"],
          through: { attributes: [] }, // sembunyikan kolom Likes.createdAt/updatedAt biar output bersih
        },
      ],
    });
    return post;
  }

  async create(currentUser, { caption, imageUrl, categoryId }) {
    const category = await Category.findByPk(categoryId);
    if (!category) {
      throw new AppError(
        "Category not found",
        404,
        "categoryId does not exist",
      );
    }

    return Post.create({
      caption,
      imageUrl,
      categoryId,
      userId: currentUser.id,
    });
  }

  // Update: hanya owner (Task 4)
  async update(postId, currentUser, payload) {
    const post = await this._getOwnedPost(postId, currentUser, {
      allowAdmin: false,
    });
    await post.update({
      ...(payload.caption !== undefined && { caption: payload.caption }),
      ...(payload.imageUrl !== undefined && { imageUrl: payload.imageUrl }),
      ...(payload.categoryId !== undefined && {
        categoryId: payload.categoryId,
      }),
    });
    return post;
  }

  // Delete: owner ATAU admin (Task 4 - bonus admin)
  async delete(postId, currentUser) {
    const post = await this._getOwnedPost(postId, currentUser, {
      allowAdmin: true,
    });
    await post.destroy();
    return true;
  }

  async _getPostOr404(id, options = {}) {
    const post = await Post.findByPk(id, options);
    if (!post) {
      throw new AppError("Post not found", 404);
    }
    return post;
  }

  async _getOwnedPost(postId, currentUser, { allowAdmin }) {
    const post = await this._getPostOr404(postId);
    const isOwner = post.userId === currentUser.id;
    const isAdmin = allowAdmin && currentUser.role === "admin";

    if (!isOwner && !isAdmin) {
      throw new AppError(
        "You are not allowed to modify this post",
        403,
        "Forbidden: not the owner",
      );
    }

    return post;
  }
}

module.exports = new PostService();
