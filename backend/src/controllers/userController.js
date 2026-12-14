
import { prisma } from "../config/prisma.js";

// 1. GET ALL STORES WITH SEARCH, SORTING AND USER RATINGS
export const getStores = async (req, res) => {
  try {
    const {
      name,
      address,
      sortBy = "name",
      order = "asc",
      page = "1",
      limit = "10",
    } = req.query;

    const allowedSortFields = ["name", "address", "createdAt"];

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
      ...(name && {
        name: { contains: name, mode: "insensitive" },
      }),
      ...(address && {
        address: { contains: address, mode: "insensitive" },
      }),
    };

    const [stores, total] = await Promise.all([
      prisma.store.findMany({
        where,
        select: {
          id: true,
          name: true,
          email: true,
          address: true,
          createdAt: true,
        },
        orderBy: { [sortBy]: order },
        skip: (pageNumber - 1) * pageSize,
        take: pageSize,
      }),
      prisma.store.count({ where }),
    ]);

    const storeIds = stores.map(store => store.id);

    const [overallRatings, userRatings] = storeIds.length
      ? await Promise.all([
          prisma.rating.groupBy({
            by: ["storeId"],
            where: { storeId: { in: storeIds } },
            _avg: { rating: true },
            _count: { rating: true },
          }),
          prisma.rating.findMany({
            where: {
              storeId: { in: storeIds },
              userId: req.user.id,
            },
            select: {
              storeId: true,
              rating: true,
            },
          }),
        ])
      : [[], []];

    const overallMap = new Map(
      overallRatings.map(item => [
        item.storeId,
        {
          averageRating: Number(
            (item._avg.rating ?? 0).toFixed(2)
          ),
          totalRatings: item._count.rating,
        },
      ])
    );

    const userMap = new Map(
      userRatings.map(item => [item.storeId, item.rating])
    );

    const formattedStores = stores.map(store => ({
      ...store,
      averageRating:
        overallMap.get(store.id)?.averageRating ?? 0,
      totalRatings:
        overallMap.get(store.id)?.totalRatings ?? 0,
      userRating: userMap.get(store.id) ?? null,
    }));

    res.status(200).json({
      success: true,
      total,
      page: pageNumber,
      totalPages: Math.ceil(total / pageSize),
      stores: formattedStores,
    });
  } catch (error) {
    console.error("Get stores error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to fetch stores",
    });
  }
};


// 2. SUBMIT A NEW RATING
export const submitRating = async (req, res) => {
  try {
    const storeId = Number(req.params.storeId);
    const userId = req.user.id;
    const { rating } = req.body;

    if (!Number.isSafeInteger(storeId) || storeId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid store ID",
      });
    }

    const store = await prisma.store.findUnique({
      where: { id: storeId },
      select: { id: true },
    });

    if (!store) {
      return res.status(404).json({
        success: false,
        message: "Store not found",
      });
    }

    const existingRating = await prisma.rating.findUnique({
      where: {
        userId_storeId: { userId, storeId },
      },
    });

    if (existingRating) {
      return res.status(409).json({
        success: false,
        message: "You have already rated this store. Use update instead.",
      });
    }

    const newRating = await prisma.rating.create({
      data: {
        rating,
        userId,
        storeId,
      },
    });

    res.status(201).json({
      success: true,
      message: "Rating submitted successfully",
      rating: newRating,
    });
  } catch (error) {
    console.error("Submit rating error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to submit rating",
    });
  }
};


// 3. UPDATE EXISTING RATING
export const updateRating = async (req, res) => {
  try {
    const storeId = Number(req.params.storeId);
    const userId = req.user.id;
    const { rating } = req.body;

    if (!Number.isSafeInteger(storeId) || storeId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid store ID",
      });
    }

    const existingRating = await prisma.rating.findUnique({
      where: {
        userId_storeId: { userId, storeId },
      },
    });

    if (!existingRating) {
      return res.status(404).json({
        success: false,
        message: "You have not rated this store yet",
      });
    }

    const updatedRating = await prisma.rating.update({
      where: {
        userId_storeId: { userId, storeId },
      },
      data: { rating },
    });

    res.status(200).json({
      success: true,
      message: "Rating updated successfully",
      rating: updatedRating,
    });
  } catch (error) {
    console.error("Update rating error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to update rating",
    });
  }
};
