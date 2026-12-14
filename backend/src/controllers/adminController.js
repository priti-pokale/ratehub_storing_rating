
import bcrypt from "bcryptjs";
import { prisma } from "../config/prisma.js";

// 1. ADMIN DASHBOARD STATISTICS
export const getDashboard = async (req, res) => {
  try {
    const [totalUsers, totalStores, totalRatings] =
      await Promise.all([
        prisma.user.count(),
        prisma.store.count(),
        prisma.rating.count(),
      ]);

    res.status(200).json({
      success: true,
      statistics: {
        totalUsers,
        totalStores,
        totalRatings,
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Unable to load dashboard",
    });
  }
};

// 2. CREATE USER / ADMIN / STORE OWNER
export const createUser = async (req, res) => {
  try {
    const { name, email, address, password, role } = req.body;

    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Email already exists",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await prisma.user.create({
      data: {
        name,
        email,
        address,
        password: hashedPassword,
        role,
      },
      select: {
        id: true,
        name: true,
        email: true,
        address: true,
        role: true,
        createdAt: true,
      },
    });

    res.status(201).json({
      success: true,
      message: "User created successfully",
      user,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Unable to create user",
    });
  }
};

// 3. GET USERS WITH SEARCH, FILTER AND SORT
export const getUsers = async (req, res) => {
  try {
    const {
      name,
      email,
      address,
      role,
      sortBy = "createdAt",
      order = "desc",
      page = "1",
      limit = "10",
    } = req.query;

    const allowedSortFields = [
      "name", "email", "address", "role", "createdAt",
    ];

    if (
      !allowedSortFields.includes(sortBy) ||
      !["asc", "desc"].includes(order)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid sorting parameters",
      });
    }

    if (role && !["ADMIN", "USER", "OWNER"].includes(role)) {
      return res.status(400).json({
        success: false,
        message: "Invalid role filter",
      });
    }

    const pageNumber = Math.max(1, Number(page) || 1);
    const pageSize = Math.min(100, Math.max(1, Number(limit) || 10));

    const where = {
      ...(name && {
        name: { contains: name, mode: "insensitive" },
      }),
      ...(email && {
        email: { contains: email, mode: "insensitive" },
      }),
      ...(address && {
        address: { contains: address, mode: "insensitive" },
      }),
      ...(role && { role }),
    };

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        select: {
          id: true,
          name: true,
          email: true,
          address: true,
          role: true,
          createdAt: true,
        },
        orderBy: { [sortBy]: order },
        skip: (pageNumber - 1) * pageSize,
        take: pageSize,
      }),
      prisma.user.count({ where }),
    ]);

    res.status(200).json({
      success: true,
      total,
      page: pageNumber,
      totalPages: Math.ceil(total / pageSize),
      users,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Unable to fetch users",
    });
  }
};

// 4. GET INDIVIDUAL USER DETAILS
export const getUserById = async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isSafeInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID",
      });
    }

    const user = await prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        email: true,
        address: true,
        role: true,
        createdAt: true,
      },
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    let stores = [];

    if (user.role === "OWNER") {
      stores = await prisma.store.findMany({
        where: { ownerId: id },
        include: {
          ratings: {
            select: { rating: true },
          },
        },
      });

      stores = stores.map(store => ({
        id: store.id,
        name: store.name,
        email: store.email,
        address: store.address,
        averageRating: store.ratings.length
          ? store.ratings.reduce((sum, item) =>
              sum + item.rating, 0) / store.ratings.length
          : 0,
      }));
    }

    res.status(200).json({
      success: true,
      user,
      ...(user.role === "OWNER" && { stores }),
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Unable to fetch user details",
    });
  }
};

// 5. CREATE STORE
export const createStore = async (req, res) => {
  try {
    const { name, email, address, ownerId } = req.body;

    const existingStore = await prisma.store.findUnique({
      where: { email },
    });

    if (existingStore) {
      return res.status(409).json({
        success: false,
        message: "Store email already exists",
      });
    }

    if (ownerId !== undefined) {
      const owner = await prisma.user.findUnique({
        where: { id: ownerId },
      });

      if (!owner || owner.role !== "OWNER") {
        return res.status(400).json({
          success: false,
          message: "A valid Store Owner account is required",
        });
      }
    }

    const store = await prisma.store.create({
      data: {
        name,
        email,
        address,
        ...(ownerId !== undefined && {
          owner: { connect: { id: ownerId } },
        }),
      },
    });

    res.status(201).json({
      success: true,
      message: "Store created successfully",
      store,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Unable to create store",
    });
  }
};

// 6. GET STORES WITH SEARCH, FILTER AND SORT
export const getStores = async (req, res) => {
  try {
    const {
      name,
      email,
      address,
      sortBy = "createdAt",
      order = "desc",
      page = "1",
      limit = "10",
    } = req.query;

    const allowedSortFields = [
      "name", "email", "address", "createdAt",
    ];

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
      ...(email && {
        email: { contains: email, mode: "insensitive" },
      }),
      ...(address && {
        address: { contains: address, mode: "insensitive" },
      }),
    };

    const [stores, total] = await Promise.all([
      prisma.store.findMany({
        where,
        include: {
          ratings: {
            select: { rating: true },
          },
        },
        orderBy: { [sortBy]: order },
        skip: (pageNumber - 1) * pageSize,
        take: pageSize,
      }),
      prisma.store.count({ where }),
    ]);

    const formattedStores = stores.map(store => ({
      id: store.id,
      name: store.name,
      email: store.email,
      address: store.address,
      ownerId: store.ownerId,
      averageRating: store.ratings.length
        ? Number((
            store.ratings.reduce(
              (sum, item) => sum + item.rating, 0
            ) / store.ratings.length
          ).toFixed(2))
        : 0,
    }));

    res.status(200).json({
      success: true,
      total,
      page: pageNumber,
      totalPages: Math.ceil(total / pageSize),
      stores: formattedStores,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Unable to fetch stores",
    });
  }
};
