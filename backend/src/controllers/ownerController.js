
import { prisma } from "../config/prisma.js";

// 1. OWNER DASHBOARD
export const getOwnerDashboard = async (req, res) => {
  try {
    const ownerId = req.user.id;

    const stores = await prisma.store.findMany({
      where: { ownerId },
      select: {
        id: true,
        name: true,
        email: true,
        address: true,
        ratings: {
          select: {
            rating: true,
          },
        },
      },
      orderBy: {
        name: "asc",
      },
    });

    const formattedStores = stores.map(store => {
      const totalRatings = store.ratings.length;

      const averageRating = totalRatings
        ? store.ratings.reduce(
            (sum, item) => sum + item.rating, 0
          ) / totalRatings
        : 0;

      return {
        id: store.id,
        name: store.name,
        email: store.email,
        address: store.address,
        totalRatings,
        averageRating: Number(averageRating.toFixed(2)),
      };
    });

    const totalRatings = formattedStores.reduce(
      (sum, store) => sum + store.totalRatings, 0
    );

    const totalRatingPoints = await prisma.rating.aggregate({
      where: {
        store: {
          is: { ownerId },
        },
      },
      _sum: {
        rating: true,
      },
    });

    const averageRating = totalRatings
      ? (totalRatingPoints._sum.rating ?? 0) / totalRatings
      : 0;

    res.status(200).json({
      success: true,
      message: "Owner dashboard loaded successfully",
      statistics: {
        totalStores: stores.length,
        totalRatings,
        averageRating: Number(averageRating.toFixed(2)),
      },
      stores: formattedStores,
    });

  } catch (error) {
    console.error("Owner dashboard error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to load owner dashboard",
    });
  }
};


// 2. GET USERS WHO RATED OWNER'S STORES
export const getOwnerRatings = async (req, res) => {
  try {
    const ownerId = req.user.id;

    const {
      storeId,
      sortBy = "createdAt",
      order = "desc",
      page = "1",
      limit = "10",
    } = req.query;

    const allowedSortFields = ["createdAt", "rating"];

    if (
      !allowedSortFields.includes(sortBy) ||
      !["asc", "desc"].includes(order)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid sorting parameters",
      });
    }

    const pageNumber = Math.max(1, Number(page) || 1);
    const pageSize = Math.min(100, Math.max(1, Number(limit) || 10));

    const where = {
      store: {
        is: { ownerId },
      },
      ...(storeId && {
        storeId: Number(storeId),
      }),
    };

    if (
      storeId &&
      (!Number.isSafeInteger(Number(storeId)) ||
        Number(storeId) <= 0)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid store ID",
      });
    }

    const [ratings, total] = await Promise.all([
      prisma.rating.findMany({
        where,
        select: {
          id: true,
          rating: true,
          createdAt: true,
          user: {
            select: {
              id: true,
              name: true,
              email: true,
              address: true,
            },
          },
          store: {
            select: {
              id: true,
              name: true,
            },
          },
        },
        orderBy: {
          [sortBy]: order,
        },
        skip: (pageNumber - 1) * pageSize,
        take: pageSize,
      }),
      prisma.rating.count({ where }),
    ]);

    res.status(200).json({
      success: true,
      total,
      page: pageNumber,
      totalPages: Math.ceil(total / pageSize),
      ratings,
    });

  } catch (error) {
    console.error("Owner ratings error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to fetch store ratings",
    });
  }
};
